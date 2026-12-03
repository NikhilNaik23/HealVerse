import React, { useEffect, useState } from "react";
import { FileHeart, Plus, Trash2, Search } from "lucide-react";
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

export default function MedicalRecordsPage() {
  const { user } = useAuthStore();
  const role = user?.role;
  const isAdmin = role === "admin";
  const canCreate = hasRole(user, ["admin", "doctor", "receptionist"]);

  const [records, setRecords] = useState([]);
  const [lookupId, setLookupId] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    patientId: "",
    doctorId: "",
    departmentId: "",
    visitType: "outpatient",
    symptoms: "",
    diagnosis: "",
    notes: "",
    status: "open",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      if (role === "patient") {
        const res = await apiRequest("/api/medical-records/patient");
        setRecords(extractList(res, "medicalRecords", "records"));
      } else if (isAdmin) {
        const res = await apiRequest("/api/medical-records/");
        setRecords(extractList(res, "medicalRecords", "records"));
      } else {
        setRecords([]);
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
      const res = await apiRequest(`/api/medical-records/${lookupId.trim()}`);
      const rec = res.medicalRecord || res.record || res;
      setRecords(rec ? [rec] : []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      patientId: form.patientId,
      doctorId: form.doctorId,
      departmentId: form.departmentId,
      visitType: form.visitType,
      symptoms: form.symptoms
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      diagnosis: form.diagnosis,
      notes: form.notes,
      status: form.status,
    };
    try {
      await apiRequest("/api/medical-records/", { method: "POST", body: payload });
      toast.success("Medical record created");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Soft delete this medical record?")) return;
    try {
      await apiRequest(`/api/medical-records/${id}/delete`, { method: "PATCH" });
      toast.success("Record deleted");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Medical Records"
        description="Clinical visit records, diagnoses, and symptoms"
        actions={
          <>
            {hasRole(user, ["admin", "doctor"]) && (
              <form onSubmit={handleLookup} className="flex items-center gap-2">
                <Input
                  placeholder="Lookup Record ID..."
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
                <Plus className="w-4 h-4" /> New Record
              </Button>
            )}
          </>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : records.length === 0 ? (
        <EmptyState
          icon={FileHeart}
          title="No medical records loaded"
          description={
            role === "doctor"
              ? "Search a specific Medical Record ID above or create a new record."
              : "No medical records available."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {records.map((r) => (
            <Card key={r._id} className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">{r.diagnosis}</h3>
                  <p className="text-xs text-slate-400">
                    {formatDate(r.visitDate)} • {r.visitType || "outpatient"}
                  </p>
                </div>
                <Badge tone={r.status === "closed" ? "slate" : "sky"}>
                  {r.status || "open"}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(r.symptoms || []).map((s, idx) => (
                  <Badge key={idx} tone="coral">
                    {s}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-slate-600">{r.notes}</p>
              {isAdmin && (
                <div className="flex justify-end pt-2 border-t border-slate-100">
                  <Button size="sm" variant="softCoral" onClick={() => handleDelete(r._id)}>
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
        title="Create Medical Record"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Patient ID"
              required
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
            />
            <Input
              label="Doctor ID"
              required
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
            />
            <Input
              label="Department ID"
              required
              value={form.departmentId}
              onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Visit Type"
              value={form.visitType}
              onChange={(e) => setForm({ ...form, visitType: e.target.value })}
            >
              <option value="outpatient">Outpatient</option>
              <option value="inpatient">Inpatient</option>
              <option value="emergency">Emergency</option>
              <option value="teleconsultation">Teleconsultation</option>
            </Select>
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="open">Open</option>
              <option value="follow-up required">Follow-up Required</option>
              <option value="closed">Closed</option>
            </Select>
          </div>
          <Input
            label="Symptoms (comma-separated)"
            required
            placeholder="Fever, Cough, Fatigue"
            value={form.symptoms}
            onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
          />
          <Input
            label="Diagnosis"
            required
            value={form.diagnosis}
            onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
          />
          <Textarea
            label="Clinical Notes"
            required
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Create Record
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
