export const ALL_STAFF_ROLES = [
  "admin",
  "doctor",
  "nurse",
  "receptionist",
  "emergencyStaff",
  "lab_technician",
  "pharmacist",
  "janitor",
];

export const ROLE_LABELS = {
  admin: "Administrator",
  doctor: "Doctor",
  nurse: "Nurse",
  receptionist: "Receptionist",
  emergencyStaff: "Emergency Staff",
  lab_technician: "Lab Technician",
  pharmacist: "Pharmacist",
  janitor: "Janitor",
  patient: "Patient",
};

export const ROLE_BADGE_COLORS = {
  admin: "bg-[#FF8882]/15 text-[#D9534F] border-[#FF8882]/40",
  doctor: "bg-[#60C1E5]/15 text-[#228BB2] border-[#60C1E5]/40",
  nurse: "bg-[#A0E0EF]/30 text-[#1E6F88] border-[#60C1E5]/40",
  receptionist: "bg-[#FFC2B4]/35 text-[#B4533C] border-[#FF8882]/40",
  emergencyStaff: "bg-[#FF8882]/25 text-[#B91C1C] border-[#FF8882]/60",
  patient: "bg-[#A0E0EF]/25 text-[#0E7490] border-[#60C1E5]/30",
};

export function hasRole(user, allowedRoles) {
  if (!user) return false;
  if (!allowedRoles || allowedRoles.length === 0) return true;
  return allowedRoles.map((r) => r.toLowerCase()).includes(user.role?.toLowerCase());
}

export const NAV_SECTIONS = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "LayoutDashboard", roles: [] },
      { label: "My Profile", path: "/profile", icon: "UserCircle", roles: [] },
    ],
  },
  {
    title: "Administration",
    items: [
      { label: "Hospitals", path: "/hospitals", icon: "Building2", roles: ["admin"] },
      { label: "Departments", path: "/departments", icon: "Network", roles: ["admin"] },
      { label: "Staff", path: "/staff", icon: "Users", roles: ["admin"] },
      { label: "Doctors", path: "/doctors", icon: "Stethoscope", roles: ["admin", "receptionist"] },
    ],
  },
  {
    title: "Patient Care",
    items: [
      { label: "Patients", path: "/patients", icon: "UserCheck", roles: ["admin", "receptionist", "doctor"] },
      { label: "Emergency", path: "/emergency", icon: "Siren", roles: ["admin", "receptionist", "doctor", "emergencyStaff"] },
      { label: "Appointments", path: "/appointments", icon: "CalendarClock", roles: ["admin", "receptionist", "doctor", "emergencyStaff", "patient"] },
      { label: "Admissions", path: "/admissions", icon: "BedDouble", roles: ["admin", "receptionist", "doctor", "patient"] },
    ],
  },
  {
    title: "Clinical",
    items: [
      { label: "Medical Records", path: "/medical-records", icon: "FileHeart", roles: ["admin", "doctor", "receptionist", "nurse", "patient"] },
      { label: "Prescriptions", path: "/prescriptions", icon: "Pill", roles: ["admin", "doctor", "nurse", "receptionist", "patient"] },
      { label: "Reports", path: "/reports", icon: "FileText", roles: ["admin", "doctor", "nurse", "patient"] },
      { label: "Treatments", path: "/treatments", icon: "Activity", roles: ["admin", "doctor", "patient"] },
      { label: "Surgeries", path: "/surgeries", icon: "Scissors", roles: ["admin", "receptionist", "doctor", "nurse"] },
    ],
  },
  {
    title: "Facility & Billing",
    items: [
      { label: "Rooms", path: "/rooms", icon: "DoorOpen", roles: ["admin", "receptionist"] },
      { label: "Beds", path: "/beds", icon: "Bed", roles: ["admin", "receptionist", "doctor"] },
      { label: "Equipment", path: "/equipments", icon: "Wrench", roles: ["admin", "receptionist", "doctor"] },
      { label: "Billing", path: "/billing", icon: "Receipt", roles: ["admin", "receptionist", "patient"] },
    ],
  },
];
