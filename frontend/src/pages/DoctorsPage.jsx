import React, { useEffect, useState } from "react";
import { Stethoscope, Plus, UserPlus, Pencil } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "../lib/api";
import { useAuthStore } from "../store/authStore";
import { SPECIALIZATIONS, extractList } from "../lib/helpers";
import { hasRole } from "../lib/roles";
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

export default function DoctorsPage() {
  const { user } = useAuthStore();
  const isAdmin = hasRole(user, ["admin"]);

  const [doctors, setDoctors] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [patients, setPatients] = useState([]);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    staffId: "",
    qualification: "",
    experience: 0,
    specialization: ["general_practitioner"],
  });
  const [saving, setSaving] = useState(false);

  const [assignModal, setAssignModal] = useState(null);
  const [patientId, setPatientId] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const endpoint = onlyAvailable ? "/api/doctor/available" : "/api/doctor/";
      const reqs = [apiRequest(endpoint), apiRequest("/api/patient/")];
      if (isAdmin) reqs.push(apiRequest("/api/staff/"));
      const [dRes, pRes, sRes] = await Promise.allSettled(reqs);
      if (dRes.status === "fulfilled") setDoctors(extractList(dRes.value, "doctors"));
      if (pRes.status === "fulfilled") setPatients(extractList(pRes.value, "patients"));
      if (sRes?.status === "fulfilled")
        setStaffList(
          extractList(sRes.value, "staffs", "staff", "staffList").filter(
            (s) => s.role === "doctor"
          )
        );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [onlyAvailable]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      staffId: staffList[0]?._id || "",
      qualification: "",
      experience: 1,
      specialization: ["general_practitioner"],
    });
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditingId(d._id);
    setForm({
      staffId: d.staffId?._id || d.staffId || "",
      qualification: d.qualification || "",
      experience: d.experience ?? 0,
      specialization: d.specialization?.length ? d.specialization : ["general_practitioner"],
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, experience: Number(form.experience) };
    try {
      if (editingId) {
        await apiRequest(`/api/doctor/${editingId}`, { method: "PUT", body: payload });
        toast.success("Doctor profile updated");
      } else {
        await apiRequest("/api/doctor/", { method: "POST", body: payload });
        toast.success("Doctor profile created");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAssignPatient = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/doctor/${assignModal._id}/assignPatient/${patientId}`, {
        method: "PUT",
      });
      toast.success("Patient assigned to doctor");
      setAssignModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleSpec = (spec) => {
    setForm((prev) => {
      const exists = prev.specialization.includes(spec);
      const next = exists
        ? prev.specialization.filter((s) => s !== spec)
        : [...prev.specialization, spec];
      return { ...prev, specialization: next.length ? next : [spec] };
    });
  };

  return (
    <div>
      <PageHeader
        title="Doctors"
        description="Browse doctor profiles, specializations, and patient assignments"
        actions={
          <>
            <Button
              variant={onlyAvailable ? "coral" : "softSky"}
              onClick={() => setOnlyAvailable((v) => !v)}
            >
              {onlyAvailable ? "Showing Available Only" : "Filter: Available Doctors"}
            </Button>
            {isAdmin && (
              <Button onClick={openCreate}>
                <Plus className="w-4 h-4" /> Create Doctor Profile
              </Button>
            )}
          </>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No doctors found"
          description="Create a doctor profile linked to a doctor staff member."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map((d) => (
            <Card key={d._id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#60C1E5] to-[#A0E0EF] text-white flex items-center justify-center font-bold">
                    {(d.staffId?.name || "D").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">
                      {d.staffId?.name || "Doctor"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {d.qualification} • {d.experience} yrs exp
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(d.specialization || []).map((s) => (
                    <Badge key={s} tone="sky">
                      {s.replace(/_/g, " ")}
                    </Badge>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Assigned Patients: <strong>{d.patientsAssigned?.length || 0}</strong>
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  size="sm"
                  variant="softCoral"
                  onClick={() => {
                    setAssignModal(d);
                    setPatientId(patients[0]?._id || "");
                  }}
                >
                  <UserPlus className="w-3.5 h-3.5" /> Assign Patient
                </Button>
                {isAdmin && (
                  <Button size="sm" variant="outline" onClick={() => openEdit(d)}>
                    <Pencil className="w-3.5 h-3.5" />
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
        title={editingId ? "Edit Doctor Profile" : "Create Doctor Profile"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Doctor Staff Member"
            required
            value={form.staffId}
            onChange={(e) => setForm({ ...form, staffId: e.target.value })}
          >
            <option value="">Select Staff (role: doctor)</option>
            {staffList.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.email})
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Qualification"
              required
              placeholder="MBBS, MD"
              value={form.qualification}
              onChange={(e) => setForm({ ...form, qualification: e.target.value })}
            />
            <Input
              label="Experience (Years)"
              type="number"
              min={0}
              max={60}
              required
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Specializations
            </label>
            <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-3 flex flex-wrap gap-1.5">
              {SPECIALIZATIONS.slice(0, 38).map((spec) => (
                <button
                  type="button"
                  key={spec}
                  onClick={() => toggleSpec(spec)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    form.specialization.includes(spec)
                      ? "bg-[#60C1E5] text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {spec.replace(/_/g, " ")}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingId ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(assignModal)}
        onClose={() => setAssignModal(null)}
        title={`Assign Patient to ${assignModal?.staffId?.name || "Doctor"}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssignPatient} className="space-y-4">
          <Select
            label="Select Patient"
            required
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
          >
            <option value="">Choose patient...</option>
            {patients.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} ({p.phone})
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setAssignModal(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="coral">
              Assign
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
