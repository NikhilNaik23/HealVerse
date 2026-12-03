import React, { useEffect, useState } from "react";
import { FileText, Plus, Search, ExternalLink } from "lucide-react";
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
  Textarea,
} from "../components/ui";

const REPORT_TYPES = [
  "blood_test",
  "x_ray",
  "mri_scan",
  "ct_scan",
  "ultrasound",
  "pathology",
  "ecg",
  "biopsy",
  "discharge_summary",
  "prescription_report",
];

export default function ReportsPage() {
  const { user } = useAuthStore();
  const role = user?.role;
  const canUpload = hasRole(user, ["admin", "doctor", "nurse"]);

  const [reports, setReports] = useState([]);
  const [patientLookup, setPatientLookup] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    type: "blood_test",
    patientId: "",
    doctorId: "",
    notes: "",
  });
  const [files, setFiles] = useState([]);

  const loadData = async () => {
    setLoading(true);
    try {
      let endpoint = null;
      if (role === "admin") endpoint = "/api/reports/";
      else if (role === "patient") endpoint = "/api/reports/patient";
      else if (role === "doctor") endpoint = "/api/reports/doctor";

      if (endpoint) {
        const res = await apiRequest(endpoint);
        setReports(extractList(res, "reports"));
      } else {
        setReports([]);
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
      const res = await apiRequest(`/api/reports/${patientLookup.trim()}`);
      setReports(extractList(res, "reports"));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("type", form.type);
      fd.append("patientId", form.patientId);
      fd.append("doctorId", form.doctorId);
      fd.append("notes", form.notes);
      for (const f of files) {
        fd.append("fileURLs", f);
      }
      await apiRequest("/api/reports/", { method: "POST", body: fd });
      toast.success("Report uploaded");
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Diagnostic Reports"
        description="Upload and review lab tests, scans, and clinical reports"
        actions={
          <>
            {canUpload && (
              <form onSubmit={handleLookup} className="flex items-center gap-2">
                <Input
                  placeholder="Search by Patient ID..."
                  value={patientLookup}
                  onChange={(e) => setPatientLookup(e.target.value)}
                  className="w-52"
                />
                <Button type="submit" variant="softSky">
                  <Search className="w-4 h-4" />
                </Button>
              </form>
            )}
            {canUpload && (
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="w-4 h-4" /> Upload Report
              </Button>
            )}
          </>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : reports.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No reports found"
          description="Diagnostic reports and scan files will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reports.map((r) => (
            <Card key={r._id} className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <Badge tone="sky">{r.type?.replace(/_/g, " ")}</Badge>
                <span className="text-xs text-slate-400">
                  {formatDate(r.reportDate || r.createdAt)}
                </span>
              </div>
              {r.notes && <p className="text-xs text-slate-600">{r.notes}</p>}
              <div className="space-y-1">
                {(r.fileURLs || []).map((url, idx) => (
                  <a
                    key={idx}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs font-medium text-[#3EA6CE] hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Attachment {idx + 1}
                  </a>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Upload Diagnostic Report"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <Select
            label="Report Type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            {REPORT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t.replace(/_/g, " ")}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Patient ID"
              required
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
            />
            <Input
              label="Doctor ID"
              required
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
            />
          </div>
          <Textarea
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Report Files (up to 5)
            </label>
            <input
              type="file"
              multiple
              required
              onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
              className="text-xs text-slate-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Upload
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
