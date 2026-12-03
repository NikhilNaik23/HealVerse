import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  CalendarClock,
  Users,
  BedDouble,
  Siren,
  Stethoscope,
  FileHeart,
  Pill,
  FileText,
  Receipt,
  ArrowRight,
} from "lucide-react";
import { useAuthStore } from "../store/authStore";
import { apiRequest } from "../lib/api";
import { extractList, formatDate } from "../lib/helpers";
import { ROLE_LABELS, hasRole } from "../lib/roles";
import { Badge, Card, LoadingSpinner, PageHeader, StatCard } from "../components/ui";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [recentAppointments, setRecentAppointments] = useState([]);

  const role = user?.role || "patient";

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      const nextStats = {};
      try {
        if (role === "admin") {
          const [h, s, p, a, b, e] = await Promise.allSettled([
            apiRequest("/api/hospital/"),
            apiRequest("/api/staff/"),
            apiRequest("/api/patient/"),
            apiRequest("/api/appointment/upcoming"),
            apiRequest("/api/beds/get-all-available-beds"),
            apiRequest("/api/emergency-patients/"),
          ]);
          nextStats.hospitals = h.status === "fulfilled" ? extractList(h.value, "hospitals").length : 0;
          nextStats.staff = s.status === "fulfilled" ? extractList(s.value, "staffs", "staff", "staffList").length : 0;
          nextStats.patients = p.status === "fulfilled" ? extractList(p.value, "patients").length : 0;
          const appts = a.status === "fulfilled" ? extractList(a.value, "appointments") : [];
          nextStats.appointments = appts.length;
          if (active) setRecentAppointments(appts.slice(0, 5));
          nextStats.availableBeds = b.status === "fulfilled" ? extractList(b.value, "beds", "availableBeds").length : 0;
          nextStats.emergency = e.status === "fulfilled" ? extractList(e.value, "emergencyPatients", "patients").length : 0;
        } else if (role === "receptionist") {
          const [p, a, d, b, e] = await Promise.allSettled([
            apiRequest("/api/patient/"),
            apiRequest("/api/appointment/upcoming"),
            apiRequest("/api/doctor/available"),
            apiRequest("/api/beds/get-all-available-beds"),
            apiRequest("/api/emergency-patients/"),
          ]);
          nextStats.patients = p.status === "fulfilled" ? extractList(p.value, "patients").length : 0;
          const appts = a.status === "fulfilled" ? extractList(a.value, "appointments") : [];
          nextStats.appointments = appts.length;
          if (active) setRecentAppointments(appts.slice(0, 5));
          nextStats.doctors = d.status === "fulfilled" ? extractList(d.value, "doctors").length : 0;
          nextStats.availableBeds = b.status === "fulfilled" ? extractList(b.value, "beds", "availableBeds").length : 0;
          nextStats.emergency = e.status === "fulfilled" ? extractList(e.value, "emergencyPatients", "patients").length : 0;
        } else if (role === "doctor") {
          const [a, p, b, r] = await Promise.allSettled([
            apiRequest("/api/appointment/doctor/daily-summary"),
            apiRequest("/api/patient/"),
            apiRequest("/api/beds/get-all-available-beds"),
            apiRequest("/api/reports/doctor"),
          ]);
          const appts = a.status === "fulfilled" ? extractList(a.value, "appointments") : [];
          nextStats.appointments = appts.length;
          if (active) setRecentAppointments(appts.slice(0, 5));
          nextStats.patients = p.status === "fulfilled" ? extractList(p.value, "patients").length : 0;
          nextStats.availableBeds = b.status === "fulfilled" ? extractList(b.value, "beds", "availableBeds").length : 0;
          nextStats.reports = r.status === "fulfilled" ? extractList(r.value, "reports").length : 0;
        } else if (role === "patient") {
          const [a, pr, mr, rp] = await Promise.allSettled([
            apiRequest("/api/appointment/my/upcoming"),
            apiRequest("/api/prescriptions/patient"),
            apiRequest("/api/medical-records/patient"),
            apiRequest("/api/reports/patient"),
          ]);
          const appts = a.status === "fulfilled" ? extractList(a.value, "appointments") : [];
          nextStats.appointments = appts.length;
          if (active) setRecentAppointments(appts.slice(0, 5));
          nextStats.prescriptions = pr.status === "fulfilled" ? extractList(pr.value, "prescriptions").length : 0;
          nextStats.records = mr.status === "fulfilled" ? extractList(mr.value, "medicalRecords", "records").length : 0;
          nextStats.reports = rp.status === "fulfilled" ? extractList(rp.value, "reports").length : 0;
        } else if (role === "emergencyStaff") {
          const [e] = await Promise.allSettled([apiRequest("/api/emergency-patients/")]);
          nextStats.emergency = e.status === "fulfilled" ? extractList(e.value, "emergencyPatients", "patients").length : 0;
        }
      } finally {
        if (active) {
          setStats(nextStats);
          setLoading(false);
        }
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, [role]);

  if (loading) return <LoadingSpinner text="Loading your workspace..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.profile?.name || "User"}`}
        description={`Signed in as ${ROLE_LABELS[role] || role} — here is your live HealVerse overview.`}
      />

      {/* Role-based Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {role === "admin" && (
          <>
            <StatCard title="Hospitals" value={stats.hospitals ?? 0} icon={Building2} tone="sky" />
            <StatCard title="Total Staff" value={stats.staff ?? 0} icon={Users} tone="coral" />
            <StatCard title="Patients" value={stats.patients ?? 0} icon={Stethoscope} tone="sky" />
            <StatCard title="Upcoming Appts" value={stats.appointments ?? 0} icon={CalendarClock} tone="coral" />
            <StatCard title="Available Beds" value={stats.availableBeds ?? 0} icon={BedDouble} tone="sky" />
            <StatCard title="Emergency Cases" value={stats.emergency ?? 0} icon={Siren} tone="coral" />
          </>
        )}

        {role === "receptionist" && (
          <>
            <StatCard title="Patients" value={stats.patients ?? 0} icon={Users} tone="sky" />
            <StatCard title="Upcoming Appts" value={stats.appointments ?? 0} icon={CalendarClock} tone="coral" />
            <StatCard title="Available Doctors" value={stats.doctors ?? 0} icon={Stethoscope} tone="sky" />
            <StatCard title="Available Beds" value={stats.availableBeds ?? 0} icon={BedDouble} tone="coral" />
          </>
        )}

        {role === "doctor" && (
          <>
            <StatCard title="Today's Appointments" value={stats.appointments ?? 0} icon={CalendarClock} tone="coral" />
            <StatCard title="Patients" value={stats.patients ?? 0} icon={Users} tone="sky" />
            <StatCard title="Available Beds" value={stats.availableBeds ?? 0} icon={BedDouble} tone="sky" />
            <StatCard title="My Reports" value={stats.reports ?? 0} icon={FileText} tone="coral" />
          </>
        )}

        {role === "patient" && (
          <>
            <StatCard title="Upcoming Appts" value={stats.appointments ?? 0} icon={CalendarClock} tone="sky" />
            <StatCard title="Prescriptions" value={stats.prescriptions ?? 0} icon={Pill} tone="coral" />
            <StatCard title="Medical Records" value={stats.records ?? 0} icon={FileHeart} tone="sky" />
            <StatCard title="Lab Reports" value={stats.reports ?? 0} icon={FileText} tone="coral" />
          </>
        )}

        {(role === "nurse" || role === "emergencyStaff" || role === "lab_technician" || role === "pharmacist") && (
          <StatCard
            title="Active Workspace"
            value={ROLE_LABELS[role] || role}
            subtitle="Use the sidebar to access your clinical modules"
            icon={Stethoscope}
            tone="sky"
          />
        )}
      </div>

      {/* Quick Actions & Upcoming Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800">
              {role === "doctor" ? "Today's Schedule" : "Upcoming Appointments"}
            </h2>
            <Link
              to="/appointments"
              className="text-xs font-semibold text-[#3EA6CE] hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentAppointments.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No upcoming appointments found.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentAppointments.map((appt) => (
                <div
                  key={appt._id}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {appt.patientId?.name || appt.reason || "Appointment"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(appt.date)} • {appt.time || "—"} • {appt.reason}
                    </p>
                  </div>
                  <Badge tone={appt.status === "cancelled" ? "red" : "sky"}>
                    {appt.status || "scheduled"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-bold text-slate-800 mb-4">Quick Links</h2>
          <div className="space-y-2.5">
            {hasRole(user, ["admin", "receptionist", "emergencyStaff"]) && (
              <Link
                to="/emergency"
                className="flex items-center justify-between p-3 rounded-xl bg-[#FFC2B4]/25 hover:bg-[#FFC2B4]/45 text-slate-800 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium">
                  <Siren className="w-4 h-4 text-[#FF8882]" /> Emergency Triage
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            )}
            {hasRole(user, ["admin", "receptionist", "doctor"]) && (
              <Link
                to="/patients"
                className="flex items-center justify-between p-3 rounded-xl bg-[#A0E0EF]/25 hover:bg-[#A0E0EF]/45 text-slate-800 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium">
                  <Users className="w-4 h-4 text-[#3EA6CE]" /> Patient Directory
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            )}
            {hasRole(user, ["admin", "receptionist", "patient"]) && (
              <Link
                to="/billing"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium">
                  <Receipt className="w-4 h-4 text-[#60C1E5]" /> Billing & Invoices
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
