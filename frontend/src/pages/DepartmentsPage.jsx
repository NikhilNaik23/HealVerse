import React, { useEffect, useState } from "react";
import { Network, Plus, Pencil, Trash2, CheckCircle2, UserCog } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "../lib/api";
import { SPECIALIZATIONS, extractList } from "../lib/helpers";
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

const emptyForm = {
  name: "",
  description: "",
  hospitalId: "",
  floor: 0,
  numberOfBeds: 0,
  specializations: ["general_practitioner"],
};

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [hodModal, setHodModal] = useState(null);
  const [hodStaffId, setHodStaffId] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dRes, hRes, sRes] = await Promise.allSettled([
        apiRequest("/api/department/"),
        apiRequest("/api/hospital/"),
        apiRequest("/api/staff/"),
      ]);
      if (dRes.status === "fulfilled")
        setDepartments(extractList(dRes.value, "departments"));
      if (hRes.status === "fulfilled")
        setHospitals(extractList(hRes.value, "hospitals"));
      if (sRes.status === "fulfilled")
        setStaffList(extractList(sRes.value, "staffs", "staff", "staffList"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, hospitalId: hospitals[0]?._id || "" });
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditingId(d._id);
    setForm({
      name: d.name || "",
      description: d.description || "",
      hospitalId: d.hospitalId?._id || d.hospitalId || "",
      floor: d.floor ?? 0,
      numberOfBeds: d.numberOfBeds ?? 0,
      specializations: d.specializations?.length ? d.specializations : ["general_practitioner"],
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      floor: Number(form.floor),
      numberOfBeds: Number(form.numberOfBeds),
    };
    try {
      if (editingId) {
        await apiRequest(`/api/department/${editingId}`, { method: "PUT", body: payload });
        toast.success("Department updated");
      } else {
        await apiRequest("/api/department/", { method: "POST", body: payload });
        toast.success("Department created");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Deactivate/delete this department?")) return;
    try {
      await apiRequest(`/api/department/${id}`, { method: "DELETE" });
      toast.success("Department deleted");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleActivate = async (id) => {
    try {
      await apiRequest(`/api/department/${id}/activate`, { method: "PATCH" });
      toast.success("Department activated");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAssignHod = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/department/${hodModal._id}/head`, {
        method: "PATCH",
        body: { headOfDepartment: hodStaffId },
      });
      toast.success("Head of Department assigned");
      setHodModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleSpec = (spec) => {
    setForm((prev) => {
      const exists = prev.specializations.includes(spec);
      const next = exists
        ? prev.specializations.filter((s) => s !== spec)
        : [...prev.specializations, spec];
      return { ...prev, specializations: next.length ? next : [spec] };
    });
  };

  return (
    <div>
      <PageHeader
        title="Departments"
        description="Manage clinical departments, specializations, and department heads"
        actions={
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" /> Add Department
          </Button>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : departments.length === 0 ? (
        <EmptyState
          icon={Network}
          title="No departments yet"
          description="Create departments under your hospitals to organize staff and beds."
          action={<Button onClick={openCreate}>Add Department</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {departments.map((d) => (
            <Card key={d._id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg">{d.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{d.description}</p>
                  </div>
                  <Badge tone={d.isActive !== false ? "green" : "red"}>
                    {d.isActive !== false ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(d.specializations || []).slice(0, 4).map((s) => (
                    <Badge key={s} tone="sky">
                      {s.replace(/_/g, " ")}
                    </Badge>
                  ))}
                  {(d.specializations || []).length > 4 && (
                    <Badge tone="slate">+{d.specializations.length - 4} more</Badge>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
                  <div>
                    <span className="text-slate-400 block">Floor</span>
                    <span className="font-semibold">{d.floor ?? 0}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Beds</span>
                    <span className="font-semibold">{d.numberOfBeds ?? 0}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">HOD</span>
                    <span className="font-semibold truncate block">
                      {d.headOfDepartment?.name || "Unassigned"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setHodModal(d);
                    setHodStaffId(d.headOfDepartment?._id || staffList[0]?._id || "");
                  }}
                >
                  <UserCog className="w-3.5 h-3.5" /> Assign HOD
                </Button>
                <Button size="sm" variant="softSky" onClick={() => openEdit(d)}>
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </Button>
                {d.isActive === false ? (
                  <Button size="sm" variant="primary" onClick={() => handleActivate(d._id)}>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Activate
                  </Button>
                ) : (
                  <Button size="sm" variant="softCoral" onClick={() => handleDelete(d._id)}>
                    <Trash2 className="w-3.5 h-3.5" /> Delete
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
        title={editingId ? "Edit Department" : "Add Department"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Department Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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
          </div>
          <Textarea
            label="Description"
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Floor"
              type="number"
              min={0}
              value={form.floor}
              onChange={(e) => setForm({ ...form, floor: e.target.value })}
            />
            <Input
              label="Number of Beds"
              type="number"
              min={0}
              value={form.numberOfBeds}
              onChange={(e) => setForm({ ...form, numberOfBeds: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              Specializations (select at least one)
            </label>
            <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-3 flex flex-wrap gap-1.5">
              {SPECIALIZATIONS.map((spec) => {
                const selected = form.specializations.includes(spec);
                return (
                  <button
                    type="button"
                    key={spec}
                    onClick={() => toggleSpec(spec)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? "bg-[#60C1E5] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-[#A0E0EF]/30"
                    }`}
                  >
                    {spec.replace(/_/g, " ")}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingId ? "Save Changes" : "Create Department"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(hodModal)}
        onClose={() => setHodModal(null)}
        title={`Assign HOD — ${hodModal?.name}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssignHod} className="space-y-4">
          <Select
            label="Select Staff Member"
            required
            value={hodStaffId}
            onChange={(e) => setHodStaffId(e.target.value)}
          >
            <option value="">Choose staff...</option>
            {staffList.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.role})
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setHodModal(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="coral">
              Assign Head
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
