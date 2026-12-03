import React, { useEffect, useState } from "react";
import { Wrench, Plus, Trash2, Play, CheckCircle2 } from "lucide-react";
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
} from "../components/ui";

const EQUIPMENT_NAMES = [
  "defibrillator",
  "oxygen_cylinder",
  "ventilator",
  "suction_pump",
  "infusion_pump",
  "monitor",
  "wheelchair",
  "bedside_lamp",
  "ecg_machine",
  "nebulizer",
];

export default function EquipmentsPage() {
  const { user } = useAuthStore();
  const isAdmin = hasRole(user, ["admin"]);
  const canToggleUse = hasRole(user, ["admin", "doctor"]);

  const [equipments, setEquipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "ventilator",
    description: "",
    status: "working",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/api/equipments/");
      setEquipments(extractList(res, "equipments"));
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
    try {
      await apiRequest("/api/equipments/", { method: "POST", body: form });
      toast.success("Equipment added");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleUse = async (eq) => {
    const action = eq.status === "in_use" ? "mark-as-available" : "mark-inuse";
    try {
      await apiRequest(`/api/equipments/${eq._id}/${action}`, { method: "PATCH" });
      toast.success("Equipment status updated");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this equipment?")) return;
    try {
      await apiRequest(`/api/equipments/${id}`, { method: "DELETE" });
      toast.success("Equipment deleted");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Medical Equipment"
        description="Track hospital devices, availability, and maintenance status"
        actions={
          isAdmin && (
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4" /> Add Equipment
            </Button>
          )
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : equipments.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No equipment found"
          description="Add medical equipment to track usage across rooms."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {equipments.map((eq) => (
            <Card key={eq._id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between">
                  <h3 className="font-bold text-slate-800 capitalize">
                    {eq.name?.replace(/_/g, " ")}
                  </h3>
                  <Badge
                    tone={
                      eq.status === "working"
                        ? "green"
                        : eq.status === "in_use"
                        ? "sky"
                        : "coral"
                    }
                  >
                    {eq.status}
                  </Badge>
                </div>
                {eq.description && (
                  <p className="mt-2 text-xs text-slate-500">{eq.description}</p>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                {canToggleUse && (
                  <Button
                    size="sm"
                    variant="softSky"
                    onClick={() => toggleUse(eq)}
                  >
                    {eq.status === "in_use" ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Available
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> Mark In-Use
                      </>
                    )}
                  </Button>
                )}
                {isAdmin && (
                  <Button
                    size="sm"
                    variant="softCoral"
                    onClick={() => handleDelete(eq._id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
        title="Add Equipment"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Select
            label="Equipment Type"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          >
            {EQUIPMENT_NAMES.map((n) => (
              <option key={n} value={n}>
                {n.replace(/_/g, " ")}
              </option>
            ))}
          </Select>
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Select
            label="Initial Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="working">Working</option>
            <option value="maintenance">Maintenance</option>
            <option value="damaged">Damaged</option>
            <option value="in_use">In Use</option>
          </Select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Add Equipment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
