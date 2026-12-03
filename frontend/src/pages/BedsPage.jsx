import React, { useEffect, useState } from "react";
import { Bed, Plus, UserPlus } from "lucide-react";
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

export default function BedsPage() {
  const { user } = useAuthStore();
  const isAdmin = hasRole(user, ["admin"]);
  const canAssign = hasRole(user, ["admin", "receptionist"]);
  const isDoctorOnly = user?.role === "doctor";

  const [beds, setBeds] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [patients, setPatients] = useState([]);
  const [onlyAvailable, setOnlyAvailable] = useState(isDoctorOnly);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ bedNumber: "", roomId: "" });
  const [saving, setSaving] = useState(false);

  const [assignModal, setAssignModal] = useState(null);
  const [patientId, setPatientId] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const endpoint =
        onlyAvailable || isDoctorOnly
          ? "/api/beds/get-all-available-beds"
          : "/api/beds/";
      const reqs = [apiRequest(endpoint)];
      if (canAssign) {
        reqs.push(apiRequest("/api/rooms/"));
        reqs.push(apiRequest("/api/patient/"));
      }
      const [bRes, rRes, pRes] = await Promise.allSettled(reqs);
      if (bRes.status === "fulfilled")
        setBeds(extractList(bRes.value, "beds", "availableBeds"));
      if (rRes?.status === "fulfilled") setRooms(extractList(rRes.value, "rooms"));
      if (pRes?.status === "fulfilled")
        setPatients(extractList(pRes.value, "patients"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [onlyAvailable]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/beds/", { method: "POST", body: form });
      toast.success("Bed created");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/beds/${assignModal._id}/assign-patient`, {
        method: "PATCH",
        body: { patientId },
      });
      toast.success("Bed assigned to patient");
      setAssignModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Beds"
        description="Monitor bed occupancy and assign patients to available beds"
        actions={
          <>
            {!isDoctorOnly && (
              <Button
                variant={onlyAvailable ? "coral" : "softSky"}
                onClick={() => setOnlyAvailable((v) => !v)}
              >
                {onlyAvailable ? "Showing Available Only" : "Filter: Available Beds"}
              </Button>
            )}
            {isAdmin && (
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="w-4 h-4" /> Add Bed
              </Button>
            )}
          </>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : beds.length === 0 ? (
        <EmptyState
          icon={Bed}
          title="No beds found"
          description="Beds in your hospital rooms will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {beds.map((b) => (
            <Card key={b._id} className="p-4 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">Bed {b.bedNumber}</h3>
                  <p className="text-xs text-slate-500">
                    Room: {b.roomId?.roomNumber || b.roomId || "—"}
                  </p>
                </div>
                <Badge tone={b.isOccupied ? "coral" : "green"}>
                  {b.isOccupied ? "Occupied" : "Available"}
                </Badge>
              </div>
              {canAssign && !b.isOccupied && (
                <Button
                  size="sm"
                  variant="softSky"
                  onClick={() => {
                    setAssignModal(b);
                    setPatientId(patients[0]?._id || "");
                  }}
                >
                  <UserPlus className="w-3.5 h-3.5" /> Assign Patient
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Bed" maxWidth="max-w-md">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Bed Number"
            required
            placeholder="B-101"
            value={form.bedNumber}
            onChange={(e) => setForm({ ...form, bedNumber: e.target.value })}
          />
          <Select
            label="Room"
            required
            value={form.roomId}
            onChange={(e) => setForm({ ...form, roomId: e.target.value })}
          >
            <option value="">Select Room</option>
            {rooms.map((r) => (
              <option key={r._id} value={r._id}>
                {r.roomNumber} ({r.type})
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Create Bed
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(assignModal)}
        onClose={() => setAssignModal(null)}
        title={`Assign Bed ${assignModal?.bedNumber}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssign} className="space-y-4">
          <Select
            label="Select Patient"
            required
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
          >
            <option value="">Choose patient...</option>
            {patients.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setAssignModal(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="coral">
              Assign Bed
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
