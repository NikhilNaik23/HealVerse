import React, { useEffect, useState } from "react";
import { Scissors, Plus, XCircle, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "../lib/api";
import { useAuthStore } from "../store/authStore";
import { hasRole } from "../lib/roles";
import { extractList, formatDateTime } from "../lib/helpers";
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

export default function SurgeriesPage() {
  const { user } = useAuthStore();
  const canSchedule = hasRole(user, ["admin", "receptionist"]);
  const isAdmin = user?.role === "admin";

  const [surgeries, setSurgeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    operationRoomId: "",
    patientId: "",
    leadSurgeonId: "",
    assistantSurgeons: "",
    anesthetistId: "",
    scrubNurseId: "",
    operationStartTime: "",
    notes: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/api/surgery/");
      setSurgeries(extractList(res, "surgeries"));
    } catch (err) {
      toast.error(err.message);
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
      operationRoomId: form.operationRoomId,
      patientId: form.patientId,
      leadSurgeonId: form.leadSurgeonId,
      assistantSurgeons: form.assistantSurgeons
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      anesthetistId: form.anesthetistId,
      scrubNurseId: form.scrubNurseId,
      operationStartTime: form.operationStartTime,
      ...(form.notes ? { notes: form.notes } : {}),
    };
    try {
      await apiRequest("/api/surgery/", { method: "POST", body: payload });
      toast.success("Surgery scheduled");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id) => {
    try {
      await apiRequest(`/api/surgery/${id}/cancel`, { method: "PATCH" });
      toast.success("Surgery cancelled");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete surgery record?")) return;
    try {
      await apiRequest(`/api/surgery/${id}/delete`, { method: "DELETE" });
      toast.success("Surgery deleted");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Surgeries"
        description="Operation theatre schedules, surgical teams, and statuses"
        actions={
          canSchedule && (
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4" /> Schedule Surgery
            </Button>
          )
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : surgeries.length === 0 ? (
        <EmptyState
          icon={Scissors}
          title="No surgeries scheduled"
          description="Scheduled operations will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {surgeries.map((s) => (
            <Card key={s._id} className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">
                    Surgery #{s._id.slice(-6)}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Start: {formatDateTime(s.operationStartTime)}
                  </p>
                </div>
                <Badge
                  tone={
                    s.status === "completed"
                      ? "green"
                      : s.status === "cancelled"
                      ? "red"
                      : "coral"
                  }
                >
                  {s.status || "scheduled"}
                </Badge>
              </div>
              {s.notes && <p className="text-xs text-slate-600">{s.notes}</p>}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                {canSchedule && s.status !== "cancelled" && (
                  <Button
                    size="sm"
                    variant="softCoral"
                    onClick={() => handleCancel(s._id)}
                  >
                    <XCircle className="w-3.5 h-3.5" /> Cancel
                  </Button>
                )}
                {isAdmin && (
                  <Button size="sm" variant="outline" onClick={() => handleDelete(s._id)}>
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Surgery"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Operation Room ID"
              required
              value={form.operationRoomId}
              onChange={(e) => setForm({ ...form, operationRoomId: e.target.value })}
            />
            <Input
              label="Patient ID"
              required
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
            />
            <Input
              label="Lead Surgeon ID"
              required
              value={form.leadSurgeonId}
              onChange={(e) => setForm({ ...form, leadSurgeonId: e.target.value })}
            />
            <Input
              label="Assistant Surgeon IDs (comma-sep)"
              required
              value={form.assistantSurgeons}
              onChange={(e) => setForm({ ...form, assistantSurgeons: e.target.value })}
            />
            <Input
              label="Anesthetist ID"
              required
              value={form.anesthetistId}
              onChange={(e) => setForm({ ...form, anesthetistId: e.target.value })}
            />
            <Input
              label="Scrub Nurse ID"
              required
              value={form.scrubNurseId}
              onChange={(e) => setForm({ ...form, scrubNurseId: e.target.value })}
            />
          </div>
          <Input
            label="Operation Start Time"
            type="datetime-local"
            required
            value={form.operationStartTime}
            onChange={(e) => setForm({ ...form, operationStartTime: e.target.value })}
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
              Schedule Surgery
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
