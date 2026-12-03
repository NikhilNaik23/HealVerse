import React, { useEffect, useState } from "react";
import { DoorOpen, Plus, Trash2, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "../lib/api";
import { useAuthStore } from "../store/authStore";
import { hasRole } from "../lib/roles";
import { extractList } from "../lib/helpers";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingSpinner,
  Modal,
  PageHeader,
  Select,
} from "../components/ui";

const ROOM_TYPES = [
  "ward",
  "private",
  "semi_private",
  "icu",
  "emergency",
  "operation",
  "labor_delivery",
  "post_op",
  "isolation",
];

export default function RoomsPage() {
  const { user } = useAuthStore();
  const isAdmin = hasRole(user, ["admin"]);

  const [rooms, setRooms] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    roomNumber: "",
    type: "ward",
    floor: 1,
    departmentId: "",
    inChargeStaffId: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const reqs = [apiRequest("/api/rooms/")];
      if (isAdmin) {
        reqs.push(apiRequest("/api/department/"));
        reqs.push(apiRequest("/api/staff/"));
      }
      const [rRes, dRes, sRes] = await Promise.allSettled(reqs);
      if (rRes.status === "fulfilled") setRooms(extractList(rRes.value, "rooms"));
      if (dRes?.status === "fulfilled")
        setDepartments(extractList(dRes.value, "departments"));
      if (sRes?.status === "fulfilled")
        setStaffList(extractList(sRes.value, "staffs", "staff", "staffList"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      roomNumber: form.roomNumber,
      type: form.type,
      floor: Number(form.floor),
      ...(form.departmentId ? { departmentId: form.departmentId } : {}),
      ...(form.inChargeStaffId ? { inChargeStaffId: form.inChargeStaffId } : {}),
    };
    try {
      await apiRequest("/api/rooms/", { method: "POST", body: payload });
      toast.success("Room created");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Soft delete this room?")) return;
    try {
      await apiRequest(`/api/rooms/${id}`, { method: "DELETE" });
      toast.success("Room deactivated");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleActivate = async (id) => {
    try {
      await apiRequest(`/api/rooms/${id}/activate`, { method: "PATCH" });
      toast.success("Room activated");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Rooms"
        description="Manage hospital wards, ICUs, operation theatres, and room assignments"
        actions={
          isAdmin && (
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4" /> Add Room
            </Button>
          )
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : rooms.length === 0 ? (
        <EmptyState
          icon={DoorOpen}
          title="No rooms found"
          description="Create rooms to assign beds and equipment."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rooms.map((r) => (
            <Card key={r._id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg">
                      Room {r.roomNumber}
                    </h3>
                    <p className="text-xs text-slate-500 capitalize">
                      {r.type?.replace(/_/g, " ")} • Floor {r.floor}
                    </p>
                  </div>
                  <Badge tone={r.isActive !== false ? "green" : "red"}>
                    {r.isActive !== false ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Beds: <strong>{r.bedList?.length || 0}</strong> • Equipment:{" "}
                  <strong>{r.equipmentList?.length || 0}</strong>
                </p>
              </div>
              {isAdmin && (
                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  {r.isActive === false ? (
                    <Button size="sm" onClick={() => handleActivate(r._id)}>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Activate
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="softCoral"
                      onClick={() => handleDelete(r._id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Deactivate
                    </Button>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Room">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Room Number"
              required
              placeholder="ICU-101"
              value={form.roomNumber}
              onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
            />
            <Select
              label="Room Type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              {ROOM_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.replace(/_/g, " ")}
                </option>
              ))}
            </Select>
            <Input
              label="Floor"
              type="number"
              min={0}
              required
              value={form.floor}
              onChange={(e) => setForm({ ...form, floor: e.target.value })}
            />
            <Select
              label="Department"
              value={form.departmentId}
              onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
            >
              <option value="">Select Department (optional for emergency)</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </div>
          <Select
            label="In-Charge Staff (required for ICU/Emergency/OT)"
            value={form.inChargeStaffId}
            onChange={(e) => setForm({ ...form, inChargeStaffId: e.target.value })}
          >
            <option value="">Optional / Select Staff</option>
            {staffList.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.role})
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Create Room
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
