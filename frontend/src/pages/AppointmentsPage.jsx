import React, { useEffect, useState } from "react";
import { CalendarClock, Plus, XCircle, Calendar, Trash2 } from "lucide-react";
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

export default function AppointmentsPage() {
  const { user } = useAuthStore();
  const role = user?.role;
  const canCreate = hasRole(user, ["admin", "receptionist", "emergencyStaff"]);
  const canManage = hasRole(user, ["admin", "receptionist"]);
  const isAdmin = role === "admin";

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [viewMode, setViewMode] = useState("default");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    patientId: "",
    doctorId: "",
    departmentId: "",
    date: "",
    time: "10:00",
    reason: "",
  });
  const [saving, setSaving] = useState(false);

  const [rescheduleModal, setRescheduleModal] = useState(null);
  const [reschedForm, setReschedForm] = useState({ date: "", time: "10:00" });

  const loadData = async () => {
    setLoading(true);
    try {
      let endpoint = "/api/appointment/";
      if (role === "patient") endpoint = "/api/appointment/my/upcoming";
      else if (role === "doctor") endpoint = "/api/appointment/doctor/daily-summary";
      else if (viewMode === "upcoming") endpoint = "/api/appointment/upcoming";

      const reqs = [apiRequest(endpoint)];
      if (canCreate) {
        reqs.push(apiRequest("/api/patient/"));
        reqs.push(apiRequest("/api/doctor/"));
        if (isAdmin) reqs.push(apiRequest("/api/department/"));
      }
      const [aRes, pRes, dRes, deptRes] = await Promise.allSettled(reqs);
      if (aRes.status === "fulfilled")
        setAppointments(extractList(aRes.value, "appointments"));
      if (pRes?.status === "fulfilled")
        setPatients(extractList(pRes.value, "patients"));
      if (dRes?.status === "fulfilled")
        setDoctors(extractList(dRes.value, "doctors"));
      if (deptRes?.status === "fulfilled")
        setDepartments(extractList(deptRes.value, "departments"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [viewMode, role]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/api/appointment/", { method: "POST", body: form });
      toast.success("Appointment scheduled");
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
      await apiRequest(`/api/appointment/${id}/cancel`, { method: "PATCH" });
      toast.success("Appointment cancelled");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await apiRequest(`/api/appointment/${id}/update-status`, {
        method: "PATCH",
        body: { status },
      });
      toast.success("Status updated");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/appointment/${rescheduleModal._id}/reschedule`, {
        method: "PUT",
        body: reschedForm,
      });
      toast.success("Appointment rescheduled");
      setRescheduleModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete appointment?")) return;
    try {
      await apiRequest(`/api/appointment/${id}`, { method: "DELETE" });
      toast.success("Appointment deleted");
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Appointments"
        description={
          role === "doctor"
            ? "Your daily appointment summary"
            : role === "patient"
            ? "Your upcoming scheduled appointments"
            : "Schedule, reschedule, and manage clinic appointments"
        }
        actions={
          <>
            {canManage && (
              <Button
                variant={viewMode === "upcoming" ? "coral" : "softSky"}
                onClick={() =>
                  setViewMode((m) => (m === "upcoming" ? "default" : "upcoming"))
                }
              >
                {viewMode === "upcoming" ? "Showing Upcoming" : "Filter: Upcoming"}
              </Button>
            )}
            {canCreate && (
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="w-4 h-4" /> New Appointment
              </Button>
            )}
          </>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No appointments found"
          description="Scheduled appointments will appear here."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#A0E0EF]/20 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3.5">Date & Time</th>
                  <th className="px-5 py-3.5">Patient / Doctor</th>
                  <th className="px-5 py-3.5">Reason</th>
                  <th className="px-5 py-3.5">Status</th>
                  {(canManage || isAdmin) && (
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => (
                  <tr key={a._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800">
                        {formatDate(a.date)}
                      </p>
                      <p className="text-xs text-slate-500">{a.time}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <p className="font-semibold text-slate-700">
                        Patient: {a.patientId?.name || a.patientId || "—"}
                      </p>
                      <p className="text-slate-500">
                        Doctor: {a.doctorId?.staffId?.name || a.doctorId?.name || a.doctorId || "—"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {a.reason}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        tone={
                          a.status === "completed"
                            ? "green"
                            : a.status === "cancelled"
                            ? "red"
                            : "sky"
                        }
                      >
                        {a.status || "scheduled"}
                      </Badge>
                    </td>
                    {(canManage || isAdmin) && (
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          {canManage && a.status !== "completed" && (
                            <Button
                              size="sm"
                              variant="softSky"
                              onClick={() => handleStatusChange(a._id, "completed")}
                            >
                              Complete
                            </Button>
                          )}
                          {canManage && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                title="Reschedule"
                                onClick={() => {
                                  setRescheduleModal(a);
                                  setReschedForm({
                                    date: a.date ? a.date.slice(0, 10) : "",
                                    time: a.time || "10:00",
                                  });
                                }}
                              >
                                <Calendar className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                size="sm"
                                variant="softCoral"
                                title="Cancel"
                                onClick={() => handleCancel(a._id)}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </Button>
                            </>
                          )}
                          {isAdmin && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(a._id)}
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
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
        title="Schedule Appointment"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Patient"
              required
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
            >
              <option value="">Select Patient</option>
              {patients.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </Select>
            <Select
              label="Doctor"
              required
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
            >
              <option value="">Select Doctor</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.staffId?.name || d._id}
                </option>
              ))}
            </Select>
            {departments.length > 0 ? (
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
            ) : (
              <Input
                label="Department ID"
                required
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                placeholder="Department ObjectId"
              />
            )}
            <Input
              label="Date"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <Input
              label="Time (HH:mm 24h)"
              required
              pattern="^([01]\d|2[0-3]):([0-5]\d)$"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            />
            <Input
              label="Reason"
              required
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Create Appointment
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(rescheduleModal)}
        onClose={() => setRescheduleModal(null)}
        title="Reschedule Appointment"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleReschedule} className="space-y-4">
          <Input
            label="New Date"
            type="date"
            required
            value={reschedForm.date}
            onChange={(e) => setReschedForm({ ...reschedForm, date: e.target.value })}
          />
          <Input
            label="New Time (HH:mm)"
            required
            pattern="^([01]\d|2[0-3]):([0-5]\d)$"
            value={reschedForm.time}
            onChange={(e) => setReschedForm({ ...reschedForm, time: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRescheduleModal(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="coral">
              Reschedule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
