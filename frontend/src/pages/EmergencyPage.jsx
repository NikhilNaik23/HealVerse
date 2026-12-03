import React, { useEffect, useState } from "react";
import { Siren, Plus, Stethoscope, ArrowUpRight } from "lucide-react";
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
  Textarea,
} from "../components/ui";

export default function EmergencyPage() {
  const { user } = useAuthStore();
  const canIntake = hasRole(user, ["admin", "emergencyStaff", "receptionist"]);

  const [cases, setCases] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [assignModal, setAssignModal] = useState(null);
  const [doctorId, setDoctorId] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "unknown",
    phoneNumber: "",
    triageLevel: "urgent",
    initialDiagnosis: "",
    notes: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [eRes, dRes] = await Promise.allSettled([
        apiRequest("/api/emergency-patients/"),
        hasRole(user, ["admin", "receptionist"])
          ? apiRequest("/api/doctor/")
          : Promise.resolve({ doctors: [] }),
      ]);
      if (eRes.status === "fulfilled")
        setCases(extractList(eRes.value, "emergencyPatients", "patients"));
      if (dRes.status === "fulfilled") setDoctors(extractList(dRes.value, "doctors"));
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
      ...(form.name ? { name: form.name } : {}),
      ...(form.age ? { age: Number(form.age) } : {}),
      gender: form.gender,
      ...(form.phoneNumber ? { phoneNumber: form.phoneNumber } : {}),
      triageLevel: form.triageLevel,
      ...(form.initialDiagnosis ? { initialDiagnosis: form.initialDiagnosis } : {}),
      ...(form.notes ? { notes: form.notes } : {}),
    };
    try {
      await apiRequest("/api/emergency-patients/", { method: "POST", body: payload });
      toast.success("Emergency case logged");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAssignDoctor = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/emergency-patients/${assignModal._id}/assignDoctor`, {
        method: "PATCH",
        body: { doctorId },
      });
      toast.success("Doctor assigned to emergency case");
      setAssignModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleEscalate = async (c) => {
    if (!window.confirm(`Escalate ${c.name || "this case"} to regular patient?`)) return;
    try {
      await apiRequest(`/api/emergency-patients/${c._id}/escalate`, {
        method: "POST",
        body: {
          name: c.name || "Emergency Patient",
          dateOfBirth: "1990-01-01",
          gender: c.gender === "unknown" ? "others" : c.gender || "others",
          phone: c.phoneNumber || "9999999999",
          email: `emergency_${c._id.slice(-6)}@healverse.local`,
          address: "Emergency Intake",
          emergencyContact: c.emergencyContact || {
            name: "Hospital Desk",
            phone: "9999999999",
            relation: "Intake",
          },
        },
      });
      toast.success("Escalated to regular patient");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const triageTone = (lvl) =>
    lvl === "critical" ? "red" : lvl === "urgent" ? "coral" : "sky";

  return (
    <div>
      <PageHeader
        title="Emergency Triage"
        description="Log incoming emergency patients, assign doctors, and escalate cases"
        actions={
          canIntake && (
            <Button variant="coral" onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4" /> Log Emergency Case
            </Button>
          )
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : cases.length === 0 ? (
        <EmptyState
          icon={Siren}
          title="No active emergency cases"
          description="Incoming emergency triage cases will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cases.map((c) => (
            <Card key={c._id} className="p-5 flex flex-col justify-between gap-4 border-l-4 border-l-[#FF8882]">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800">
                      {c.name || "Unknown Patient"}
                    </h3>
                    <p className="text-xs text-slate-500 capitalize">
                      {c.gender} • {c.age ? `${c.age} yrs` : "Age N/A"} •{" "}
                      {c.phoneNumber || "No phone"}
                    </p>
                  </div>
                  <Badge tone={triageTone(c.triageLevel)}>{c.triageLevel}</Badge>
                </div>
                <p className="mt-3 text-xs text-slate-700">
                  <strong>Diagnosis:</strong> {c.initialDiagnosis || "Pending assessment"}
                </p>
                {c.notes && (
                  <p className="mt-1 text-xs text-slate-500">{c.notes}</p>
                )}
              </div>

              {canIntake && (
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <Button
                    size="sm"
                    variant="softSky"
                    onClick={() => {
                      setAssignModal(c);
                      setDoctorId(doctors[0]?._id || "");
                    }}
                  >
                    <Stethoscope className="w-3.5 h-3.5" /> Assign Doctor
                  </Button>
                  <Button size="sm" variant="softCoral" onClick={() => handleEscalate(c)}>
                    <ArrowUpRight className="w-3.5 h-3.5" /> Escalate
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
        title="Log Emergency Patient"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Patient Name (optional)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Age"
              type="number"
              min={0}
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
            />
            <Select
              label="Gender"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option value="unknown">Unknown</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="others">Others</option>
            </Select>
            <Input
              label="Phone Number"
              pattern="^[6-9]\d{9}$"
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            />
          </div>
          <Select
            label="Triage Level"
            required
            value={form.triageLevel}
            onChange={(e) => setForm({ ...form, triageLevel: e.target.value })}
          >
            <option value="critical">Critical</option>
            <option value="urgent">Urgent</option>
            <option value="non-urgent">Non-Urgent</option>
          </Select>
          <Input
            label="Initial Diagnosis"
            value={form.initialDiagnosis}
            onChange={(e) => setForm({ ...form, initialDiagnosis: e.target.value })}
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
            <Button type="submit" variant="coral" loading={saving}>
              Log Case
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(assignModal)}
        onClose={() => setAssignModal(null)}
        title="Assign Doctor to Emergency Case"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssignDoctor} className="space-y-4">
          {doctors.length > 0 ? (
            <Select
              label="Select Doctor"
              required
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
            >
              <option value="">Choose doctor...</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.staffId?.name || d._id}
                </option>
              ))}
            </Select>
          ) : (
            <Input
              label="Doctor ID"
              required
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              placeholder="Enter Doctor ObjectId"
            />
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setAssignModal(null)}>
              Cancel
            </Button>
            <Button type="submit">Assign Doctor</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
