import React, { useEffect, useState } from "react";
import { UserCheck, Plus, Trash2, Stethoscope, Activity } from "lucide-react";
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
} from "../components/ui";

export default function PatientsPage() {
  const { user } = useAuthStore();
  const isAdmin = hasRole(user, ["admin"]);
  const canManageStatus = hasRole(user, ["admin", "receptionist"]);

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    dateOfBirth: "",
    gender: "male",
    phone: "",
    address: "",
    ecName: "",
    ecPhone: "",
    ecRelation: "",
  });
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const [actionModal, setActionModal] = useState(null); // { type: 'status'|'doctor', patient }
  const [actionVal, setActionVal] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, dRes] = await Promise.allSettled([
        apiRequest("/api/patient/"),
        canManageStatus ? apiRequest("/api/doctor/") : Promise.resolve({ doctors: [] }),
      ]);
      if (pRes.status === "fulfilled") setPatients(extractList(pRes.value, "patients"));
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
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("email", form.email);
      fd.append("dateOfBirth", form.dateOfBirth);
      fd.append("gender", form.gender);
      fd.append("phone", form.phone);
      fd.append("address", form.address);
      fd.append("emergencyContact[name]", form.ecName);
      fd.append("emergencyContact[phone]", form.ecPhone);
      fd.append("emergencyContact[relation]", form.ecRelation);
      for (const f of files) {
        fd.append("medicalDocuments", f);
      }
      await apiRequest("/api/patient/", { method: "POST", body: fd });
      toast.success("Patient registered");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this patient?")) return;
    try {
      await apiRequest(`/api/patient/${id}`, { method: "DELETE" });
      toast.success("Patient deleted");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleActionSubmit = async (e) => {
    e.preventDefault();
    const { type, patient } = actionModal;
    try {
      if (type === "status") {
        await apiRequest(`/api/patient/${patient._id}/status`, {
          method: "PATCH",
          body: { status: actionVal },
        });
        toast.success("Patient status updated");
      } else if (type === "doctor") {
        await apiRequest(`/api/patient/${patient._id}/assign-doctor`, {
          method: "PATCH",
          body: { doctorId: actionVal },
        });
        toast.success("Doctor assigned");
      }
      setActionModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = patients.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.email?.toLowerCase().includes(search.toLowerCase()) ||
      p.phone?.includes(search)
  );

  return (
    <div>
      <PageHeader
        title="Patients"
        description="Search patient records, statuses, and doctor assignments"
        actions={
          <>
            <Input
              placeholder="Search name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-64"
            />
            {isAdmin && (
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="w-4 h-4" /> Register Patient
              </Button>
            )}
          </>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="No patients found"
          description="No patient records match your criteria."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#A0E0EF]/20 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">DOB / Gender</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800">{p.name}</p>
                      <p className="text-xs text-slate-400 font-mono">{p._id}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <p>{p.email}</p>
                      <p className="text-slate-400">{p.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 capitalize">
                      {formatDate(p.dateOfBirth)} • {p.gender}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone="sky">{p.status || "active"}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {canManageStatus && (
                          <>
                            <Button
                              size="sm"
                              variant="softSky"
                              title="Update Status"
                              onClick={() => {
                                setActionModal({ type: "status", patient: p });
                                setActionVal(p.status || "admitted");
                              }}
                            >
                              <Activity className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              title="Assign Doctor"
                              onClick={() => {
                                setActionModal({ type: "doctor", patient: p });
                                setActionVal(doctors[0]?._id || "");
                              }}
                            >
                              <Stethoscope className="w-3.5 h-3.5" />
                            </Button>
                          </>
                        )}
                        {isAdmin && (
                          <Button
                            size="sm"
                            variant="softCoral"
                            onClick={() => handleDelete(p._id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Register New Patient"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Date of Birth"
              type="date"
              required
              value={form.dateOfBirth}
              onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
            />
            <Select
              label="Gender"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="others">Others</option>
            </Select>
            <Input
              label="Phone (10 digits)"
              required
              pattern="^[6-9]\d{9}$"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Address"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            <Input
              label="Emergency Name"
              required
              value={form.ecName}
              onChange={(e) => setForm({ ...form, ecName: e.target.value })}
            />
            <Input
              label="Emergency Phone"
              required
              pattern="^[6-9]\d{9}$"
              value={form.ecPhone}
              onChange={(e) => setForm({ ...form, ecPhone: e.target.value })}
            />
            <Input
              label="Relation"
              required
              value={form.ecRelation}
              onChange={(e) => setForm({ ...form, ecRelation: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Medical Documents (optional)
            </label>
            <input
              type="file"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
              className="text-xs text-slate-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Register Patient
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={
          actionModal?.type === "status"
            ? `Update Status — ${actionModal?.patient?.name}`
            : `Assign Doctor — ${actionModal?.patient?.name}`
        }
        maxWidth="max-w-md"
      >
        <form onSubmit={handleActionSubmit} className="space-y-4">
          {actionModal?.type === "status" ? (
            <Select
              label="Patient Status"
              value={actionVal}
              onChange={(e) => setActionVal(e.target.value)}
            >
              <option value="admitted">Admitted</option>
              <option value="discharged">Discharged</option>
              <option value="outpatient">Outpatient</option>
              <option value="critical">Critical</option>
            </Select>
          ) : (
            <Select
              label="Select Doctor"
              required
              value={actionVal}
              onChange={(e) => setActionVal(e.target.value)}
            >
              <option value="">Select Doctor...</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.staffId?.name || d._id}
                </option>
              ))}
            </Select>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setActionModal(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="coral">
              Save
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
