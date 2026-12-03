import React, { useEffect, useState } from "react";
import { Activity, Plus, CheckCircle2, Search } from "lucide-react";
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

export default function TreatmentsPage() {
  const { user } = useAuthStore();
  const role = user?.role;
  const canCreate = hasRole(user, ["admin", "doctor"]);

  const [treatments, setTreatments] = useState([]);
  const [patientLookup, setPatientLookup] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    patientId: "",
    treatmentDate: "",
    description: "",
    medName: "",
    medDosage: "",
    medFrequency: "",
    followUpRequired: false,
    followDate: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      if (role === "admin") {
        const res = await apiRequest("/api/treatment/");
        setTreatments(extractList(res, "treatments"));
      } else if (role === "patient" && user?.profile?._id) {
        const res = await apiRequest(`/api/treatment/${user.profile._id}/patient`);
        setTreatments(extractList(res, "treatments"));
      } else {
        setTreatments([]);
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
    if (!patientLookup.trim()) return;
    setLoading(true);
    try {
      const res = await apiRequest(`/api/treatment/${patientLookup.trim()}/patient`);
      setTreatments(extractList(res, "treatments"));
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
      treatmentDate: form.treatmentDate,
      description: form.description,
      prescribedMedications: [
        {
          name: form.medName,
          dosage: form.medDosage,
          frequency: form.medFrequency,
        },
      ],
      followUpRequired: form.followUpRequired,
      ...(form.followUpRequired && form.followDate
        ? { followDate: form.followDate }
        : {}),
    };
    try {
      await apiRequest("/api/treatment/", { method: "POST", body: payload });
      toast.success("Treatment recorded");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleFollowUp = async (id) => {
    try {
      await apiRequest(`/api/treatment/${id}/mark-followup`, { method: "PATCH" });
      toast.success("Follow-up marked complete");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Treatments"
        description="Track patient treatment plans and follow-ups"
        actions={
          <>
            {canCreate && (
              <form onSubmit={handleLookup} className="flex items-center gap-2">
                <Input
                  placeholder="Lookup Patient ID..."
                  value={patientLookup}
                  onChange={(e) => setPatientLookup(e.target.value)}
                  className="w-52"
                />
                <Button type="submit" variant="softSky">
                  <Search className="w-4 h-4" />
                </Button>
              </form>
            )}
            {canCreate && (
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="w-4 h-4" /> Add Treatment
              </Button>
            )}
          </>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : treatments.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No treatments found"
          description="Treatment records will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {treatments.map((t) => (
            <Card key={t._id} className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">{t.description}</h3>
                  <p className="text-xs text-slate-400">
                    {formatDate(t.treatmentDate)}
                  </p>
                </div>
                <Badge tone={t.followUpRequired ? "coral" : "green"}>
                  {t.followUpRequired ? "Follow-up Pending" : "Completed"}
                </Badge>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl space-y-1">
                {(t.prescribedMedications || []).map((m, i) => (
                  <p key={i} className="text-xs text-slate-700">
                    <strong>{m.name}</strong> — {m.dosage} ({m.frequency})
                  </p>
                ))}
              </div>
              {canCreate && t.followUpRequired && (
                <div className="flex justify-end pt-2 border-t border-slate-100">
                  <Button size="sm" variant="softSky" onClick={() => handleFollowUp(t._id)}>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark Follow-up Done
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
        title="Record Treatment"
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
              label="Treatment Date"
              type="date"
              required
              value={form.treatmentDate}
              onChange={(e) => setForm({ ...form, treatmentDate: e.target.value })}
            />
          </div>
          <Textarea
            label="Description"
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="grid grid-cols-3 gap-2">
            <Input
              label="Medication"
              required
              value={form.medName}
              onChange={(e) => setForm({ ...form, medName: e.target.value })}
            />
            <Input
              label="Dosage"
              required
              value={form.medDosage}
              onChange={(e) => setForm({ ...form, medDosage: e.target.value })}
            />
            <Input
              label="Frequency"
              required
              value={form.medFrequency}
              onChange={(e) => setForm({ ...form, medFrequency: e.target.value })}
            />
          </div>
          <div className="flex items-center gap-3">
            <input
              id="followup"
              type="checkbox"
              checked={form.followUpRequired}
              onChange={(e) =>
                setForm({ ...form, followUpRequired: e.target.checked })
              }
            />
            <label htmlFor="followup" className="text-sm text-slate-700">
              Follow-up Required
            </label>
          </div>
          {form.followUpRequired && (
            <Input
              label="Follow-up Date"
              type="date"
              required
              value={form.followDate}
              onChange={(e) => setForm({ ...form, followDate: e.target.value })}
            />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Treatment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
