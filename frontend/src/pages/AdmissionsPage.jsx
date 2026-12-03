import React, { useEffect, useState } from "react";
import { BedDouble, Plus, LogOut, ArrowRightLeft } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "../lib/api";
import { useAuthStore } from "../store/authStore";
import { hasRole } from "../lib/roles";
import { extractList, formatDate } from "../lib/helpers";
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
  Textarea,
} from "../components/ui";

export default function AdmissionsPage() {
  const { user } = useAuthStore();
  const role = user?.role;
  const canManage = hasRole(user, ["admin", "receptionist"]);

  const [admissions, setAdmissions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [beds, setBeds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    patientId: "",
    admitDate: new Date().toISOString().slice(0, 10),
    roomId: "",
    bedId: "",
    reason: "",
    notes: "",
  });

  const [transferModal, setTransferModal] = useState(null);
  const [transferForm, setTransferForm] = useState({ roomId: "", bedId: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      if (role === "patient" && user?.profile?._id) {
        const res = await apiRequest(`/api/admissions/${user.profile._id}/patient`);
        setAdmissions(extractList(res, "admissions"));
      } else if (canManage) {
        const [aRes, pRes, rRes, bRes] = await Promise.allSettled([
          apiRequest("/api/admissions/"),
          apiRequest("/api/patient/"),
          apiRequest("/api/rooms/"),
          apiRequest("/api/beds/get-all-available-beds"),
        ]);
        if (aRes.status === "fulfilled")
          setAdmissions(extractList(aRes.value, "admissions"));
        if (pRes.status === "fulfilled")
          setPatients(extractList(pRes.value, "patients"));
        if (rRes.status === "fulfilled") setRooms(extractList(rRes.value, "rooms"));
        if (bRes.status === "fulfilled")
          setBeds(extractList(bRes.value, "beds", "availableBeds"));
      } else {
        setAdmissions([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [role]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/admissions/", { method: "POST", body: form });
      toast.success("Patient admitted");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDischarge = async (id) => {
    if (!window.confirm("Discharge this patient?")) return;
    try {
      await apiRequest(`/api/admissions/${id}/discharge`, { method: "PATCH" });
      toast.success("Patient discharged");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/admissions/${transferModal._id}/transfer`, {
        method: "PATCH",
        body: transferForm,
      });
      toast.success("Patient transferred");
      setTransferModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Admissions"
        description="Inpatient admissions, ward transfers, and discharges"
        actions={
          canManage && (
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4" /> Admit Patient
            </Button>
          )
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : admissions.length === 0 ? (
        <EmptyState
          icon={BedDouble}
          title="No admissions found"
          description="Inpatient admission records will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {admissions.map((a) => (
            <Card key={a._id} className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">
                    {a.patientId?.name || `Admission #${a._id.slice(-6)}`}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Admitted: {formatDate(a.admitDate)}
                    {a.dischargeDate && ` • Discharged: ${formatDate(a.dischargeDate)}`}
                  </p>
                </div>
                <Badge
                  tone={
                    a.status === "discharged"
                      ? "green"
                      : a.status === "transferred"
                      ? "amber"
                      : "sky"
                  }
                >
                  {a.status || "admitted"}
                </Badge>
              </div>
              <p className="text-xs text-slate-600">
                <strong>Reason:</strong> {a.reason}
              </p>
              {canManage && a.status === "admitted" && (
                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <Button
                    size="sm"
                    variant="softSky"
                    onClick={() => {
                      setTransferModal(a);
                      setTransferForm({
                        roomId: rooms[0]?._id || "",
                        bedId: beds[0]?._id || "",
                      });
                    }}
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" /> Transfer
                  </Button>
                  <Button
                    size="sm"
                    variant="softCoral"
                    onClick={() => handleDischarge(a._id)}
                  >
                    <LogOut className="w-3.5 h-3.5" /> Discharge
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Admit Patient">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Patient"
              required
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
            >
              <option value="">Select Patient</option>
              {patients.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </Select>
            <Input
              label="Admit Date"
              type="date"
              required
              value={form.admitDate}
              onChange={(e) => setForm({ ...form, admitDate: e.target.value })}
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
            <Select
              label="Available Bed"
              required
              value={form.bedId}
              onChange={(e) => setForm({ ...form, bedId: e.target.value })}
            >
              <option value="">Select Bed</option>
              {beds.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.bedNumber}
                </option>
              ))}
            </Select>
          </div>
          <Input
            label="Reason for Admission"
            required
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />
          <Textarea
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Admit Patient
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(transferModal)}
        onClose={() => setTransferModal(null)}
        title="Transfer Patient"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleTransfer} className="space-y-4">
          <Select
            label="New Room"
            required
            value={transferForm.roomId}
            onChange={(e) => setTransferForm({ ...transferForm, roomId: e.target.value })}
          >
            <option value="">Select Room</option>
            {rooms.map((r) => (
              <option key={r._id} value={r._id}>
                {r.roomNumber}
              </option>
            ))}
          </Select>
          <Select
            label="New Bed"
            required
            value={transferForm.bedId}
            onChange={(e) => setTransferForm({ ...transferForm, bedId: e.target.value })}
          >
            <option value="">Select Bed</option>
            {beds.map((b) => (
              <option key={b._id} value={b._id}>
                {b.bedNumber}
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setTransferModal(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="coral">
              Confirm Transfer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
