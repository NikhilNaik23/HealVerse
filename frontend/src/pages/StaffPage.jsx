import React, { useEffect, useState } from "react";
import { Users, Plus, Pencil, Power, MailPlus, Building } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "../lib/api";
import { ALL_STAFF_ROLES, ROLE_LABELS } from "../lib/roles";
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

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  gender: "male",
  role: "doctor",
  hospitalId: "",
  departmentId: "",
  salary: "",
  address: "",
};

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deptModal, setDeptModal] = useState(null);
  const [newDeptId, setNewDeptId] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [sRes, hRes, dRes] = await Promise.allSettled([
        apiRequest("/api/staff/"),
        apiRequest("/api/hospital/"),
        apiRequest("/api/department/"),
      ]);
      if (sRes.status === "fulfilled")
        setStaff(extractList(sRes.value, "staffs", "staff", "staffList"));
      if (hRes.status === "fulfilled")
        setHospitals(extractList(hRes.value, "hospitals"));
      if (dRes.status === "fulfilled")
        setDepartments(extractList(dRes.value, "departments"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      hospitalId: hospitals[0]?._id || "",
      departmentId: departments[0]?._id || "",
    });
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditingId(s._id);
    setForm({
      name: s.name || "",
      email: s.email || "",
      phone: s.phone || "",
      gender: s.gender || "male",
      role: s.role || "doctor",
      hospitalId: s.hospitalId?._id || s.hospitalId || "",
      departmentId: s.departmentId?._id || s.departmentId || "",
      salary: s.salary || "",
      address: s.address || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      email: form.email,
      gender: form.gender,
      role: form.role,
      hospitalId: form.hospitalId,
      departmentId: form.departmentId,
      ...(form.phone ? { phone: form.phone } : {}),
      ...(form.salary ? { salary: Number(form.salary) } : {}),
      ...(form.address ? { address: form.address } : {}),
    };
    try {
      if (editingId) {
        await apiRequest(`/api/staff/${editingId}`, { method: "PUT", body: payload });
        toast.success("Staff updated");
      } else {
        const res = await apiRequest("/api/staff/", { method: "POST", body: payload });
        toast.success(res.message || "Staff created and setup email sent");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (s) => {
    const action = s.isActive === false ? "activate" : "deactivate";
    try {
      await apiRequest(`/api/staff/${s._id}/${action}`, { method: "PATCH" });
      toast.success(`Staff ${action}d`);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const sendSetupEmail = async (s) => {
    try {
      const res = await apiRequest("/api/register-staff", {
        method: "POST",
        body: { email: s.email, role: "Staff", linkedProfileId: s._id },
      });
      toast.success(res.message || "Password setup email sent");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleUpdateDept = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/staff/${deptModal._id}/update-department`, {
        method: "PATCH",
        body: { departmentId: newDeptId },
      });
      toast.success("Department updated");
      setDeptModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Staff Directory"
        description="Create staff profiles, assign departments, and send login activation emails"
        actions={
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" /> Add Staff
          </Button>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : staff.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No staff members"
          description="Add staff members to your hospital departments."
          action={<Button onClick={openCreate}>Add Staff</Button>}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#A0E0EF]/20 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staff.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800">{s.name}</p>
                      <p className="text-xs text-slate-400 font-mono">{s._id}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone="sky">{ROLE_LABELS[s.role] || s.role}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <p>{s.email}</p>
                      <p className="text-slate-400">{s.phone || "—"}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={s.isActive !== false ? "green" : "red"}>
                        {s.isActive !== false ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="softSky"
                          title="Send login setup email"
                          onClick={() => sendSetupEmail(s)}
                        >
                          <MailPlus className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          title="Change Department"
                          onClick={() => {
                            setDeptModal(s);
                            setNewDeptId(s.departmentId?._id || s.departmentId || "");
                          }}
                        >
                          <Building className="w-3.5 h-3.5" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => openEdit(s)}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant={s.isActive === false ? "primary" : "softCoral"}
                          onClick={() => toggleActive(s)}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </Button>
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
        title={editingId ? "Edit Staff Member" : "Add Staff Member"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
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
              label="Phone (10 digits, starts 6-9)"
              pattern="^[6-9]\d{9}$"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
            <Select
              label="Role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              {ALL_STAFF_ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r] || r}
                </option>
              ))}
            </Select>
            <Input
              label="Salary"
              type="number"
              min={1}
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
            />
            <Select
              label="Hospital"
              required
              value={form.hospitalId}
              onChange={(e) => setForm({ ...form, hospitalId: e.target.value })}
            >
              <option value="">Select Hospital</option>
              {hospitals.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.name}
                </option>
              ))}
            </Select>
            <Select
              label="Department"
              required
              value={form.departmentId}
              onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </div>
          <Input
            label="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingId ? "Save Changes" : "Create Staff"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deptModal)}
        onClose={() => setDeptModal(null)}
        title={`Update Department — ${deptModal?.name}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleUpdateDept} className="space-y-4">
          <Select
            label="New Department"
            required
            value={newDeptId}
            onChange={(e) => setNewDeptId(e.target.value)}
          >
            <option value="">Select Department</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setDeptModal(null)}>
              Cancel
            </Button>
            <Button type="submit">Update Department</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
