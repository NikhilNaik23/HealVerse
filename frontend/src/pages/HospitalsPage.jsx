import React, { useEffect, useState } from "react";
import { Building2, Plus, Pencil, Trash2, Phone, Mail, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "../lib/api";
import { extractList, formatDate } from "../lib/helpers";
import {
  Button,
  Card,
  EmptyState,
  Input,
  LoadingSpinner,
  Modal,
  PageHeader,
} from "../components/ui";

const emptyForm = {
  name: "",
  location: "",
  phone: "",
  email: "",
  establishedDate: "",
};

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchHospitals = async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/api/hospital/");
      setHospitals(extractList(res, "hospitals"));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (h) => {
    setEditingId(h._id);
    setForm({
      name: h.name || "",
      location: h.location || "",
      phone: h.contactDetails?.phone || "",
      email: h.contactDetails?.email || "",
      establishedDate: h.establishedDate ? h.establishedDate.slice(0, 10) : "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      location: form.location,
      contactDetails: { phone: form.phone, email: form.email },
      ...(form.establishedDate ? { establishedDate: form.establishedDate } : {}),
    };
    try {
      if (editingId) {
        await apiRequest(`/api/hospital/${editingId}`, { method: "PUT", body: payload });
        toast.success("Hospital updated");
      } else {
        await apiRequest("/api/hospital/", { method: "POST", body: payload });
        toast.success("Hospital created");
      }
      setModalOpen(false);
      fetchHospitals();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this hospital?")) return;
    try {
      await apiRequest(`/api/hospital/${id}`, { method: "DELETE" });
      toast.success("Hospital deleted");
      fetchHospitals();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Hospitals"
        description="Manage hospital branches and contact details"
        actions={
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" /> Add Hospital
          </Button>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : hospitals.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No hospitals found"
          description="Create your first hospital branch to start adding departments and staff."
          action={<Button onClick={openCreate}>Add Hospital</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {hospitals.map((h) => (
            <Card key={h._id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#A0E0EF]/30 text-[#3EA6CE] flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">{h.name}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#FF8882]" /> {h.location}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#60C1E5]" />
                    {h.contactDetails?.phone || "—"}
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#FF8882]" />
                    {h.contactDetails?.email || "—"}
                  </p>
                  {h.establishedDate && (
                    <p className="text-slate-400">
                      Est. {formatDate(h.establishedDate)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button size="sm" variant="softSky" onClick={() => openEdit(h)}>
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </Button>
                <Button size="sm" variant="softCoral" onClick={() => handleDelete(h._id)}>
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Hospital" : "Add Hospital"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Hospital Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="Location / Branch"
            required
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone (10 digits, starts 6-9)"
              required
              pattern="^[6-9]\d{9}$"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <Input
            label="Established Date"
            type="date"
            value={form.establishedDate}
            onChange={(e) => setForm({ ...form, establishedDate: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingId ? "Save Changes" : "Create Hospital"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
