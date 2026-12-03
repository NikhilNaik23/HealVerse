import React, { useEffect, useState } from "react";
import { Pill, Plus, Trash2, Search } from "lucide-react";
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
  Textarea,
} from "../components/ui";

export default function PrescriptionsPage() {
  const { user } = useAuthStore();
  const role = user?.role;
  const canCreate = hasRole(user, ["doctor", "nurse"]);
  const isDoctor = role === "doctor";

  const [prescriptions, setPrescriptions] = useState([]);
  const [lookupId, setLookupId] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    patientId: "",
    appointmentId: "",
    diagnosis: "",
    advice: "",
    medicines: [{ name: "", dosage: "", frequency: "", duration: "" }],
  });

  const loadData = async () => {
    setLoading(true);
    try {
      if (role === "patient") {
        const res = await apiRequest("/api/prescriptions/patient");
        setPrescriptions(extractList(res, "prescriptions"));
      } else if (hasRole(user, ["admin", "nurse"])) {
        const res = await apiRequest("/api/prescriptions/");
        setPrescriptions(extractList(res, "prescriptions"));
      } else {
        setPrescriptions([]);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [role]);

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupId.trim()) return;
    setLoading(true);
    try {
      const res = await apiRequest(`/api/prescriptions/${lookupId.trim()}`);
      const item = res.prescription || res;
      setPrescriptions(item ? [item] : []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addMedicineRow = () =>
    setForm((p) => ({
      ...p,
      medicines: [...p.medicines, { name: "", dosage: "", frequency: "", duration: "" }],
    }));

  const updateMed = (idx, field, val) => {
    setForm((p) => {
      const next = [...p.medicines];
      next[idx] = { ...next[idx], [field]: val };
      return { ...p, medicines: next };
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/prescriptions/", { method: "POST", body: form });
      toast.success("Prescription issued");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Soft delete this prescription?")) return;
    try {
      await apiRequest(`/api/prescriptions/${id}/delete`, { method: "PATCH" });
      toast.success("Prescription deleted");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Prescriptions"
        description="View and issue patient medication prescriptions"
        actions={
          <>
            {hasRole(user, ["admin", "doctor", "receptionist"]) && (
              <form onSubmit={handleLookup} className="flex items-center gap-2">
                <Input
                  placeholder="Lookup Prescription ID..."
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  className="w-52"
                />
                <Button type="submit" variant="softSky">
                  <Search className="w-4 h-4" />
                </Button>
              </form>
            )}
            {canCreate && (
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="w-4 h-4" /> Issue Prescription
              </Button>
            )}
          </>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : prescriptions.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No prescriptions found"
          description={
            isDoctor
              ? "Issue a new prescription or search by Prescription ID."
              : "Prescriptions will appear here."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {prescriptions.map((p) => (
            <Card key={p._id} className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">{p.diagnosis}</h3>
                  <p className="text-xs text-slate-400">
                    Issued {formatDate(p.issuedDate || p.createdAt)}
                  </p>
                </div>
                <Badge tone="sky">{p.medicines?.length || 0} meds</Badge>
              </div>
              <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl">
                {(p.medicines || []).map((m, idx) => (
                  <div key={idx} className="text-xs flex justify-between text-slate-700">
                    <span className="font-semibold">{m.name}</span>
                    <span className="text-slate-500">
                      {m.dosage} • {m.frequency} • {m.duration}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-600">
                <strong>Advice:</strong> {p.advice}
              </p>
              {isDoctor && (
                <div className="flex justify-end pt-2 border-t border-slate-100">
                  <Button size="sm" variant="softCoral" onClick={() => handleDelete(p._id)}>
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Issue Prescription"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Patient ID"
              required
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
            />
            <Input
              label="Appointment ID"
              required
              value={form.appointmentId}
              onChange={(e) => setForm({ ...form, appointmentId: e.target.value })}
            />
          </div>
          <Input
            label="Diagnosis"
            required
            value={form.diagnosis}
            onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-600">Medicines</label>
              <Button type="button" size="sm" variant="softSky" onClick={addMedicineRow}>
                + Add Medicine
              </Button>
            </div>
            {form.medicines.map((m, idx) => (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <Input
                  placeholder="Name"
                  required
                  value={m.name}
                  onChange={(e) => updateMed(idx, "name", e.target.value)}
                />
                <Input
                  placeholder="Dosage"
                  required
                  value={m.dosage}
                  onChange={(e) => updateMed(idx, "dosage", e.target.value)}
                />
                <Input
                  placeholder="Frequency"
                  required
                  value={m.frequency}
                  onChange={(e) => updateMed(idx, "frequency", e.target.value)}
                />
                <Input
                  placeholder="Duration"
                  required
                  value={m.duration}
                  onChange={(e) => updateMed(idx, "duration", e.target.value)}
                />
              </div>
            ))}
          </div>
          <Textarea
            label="Advice"
            required
            value={form.advice}
            onChange={(e) => setForm({ ...form, advice: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Issue Prescription
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
