export function extractList(res, ...keys) {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  for (const key of keys) {
    if (Array.isArray(res[key])) return res[key];
  }
  if (Array.isArray(res.data)) return res.data;
  return [];
}

export function formatDate(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const SPECIALIZATIONS = [
  "general_practitioner",
  "internist",
  "pediatrician",
  "cardiologist",
  "cardiothoracic_surgeon",
  "neurologist",
  "neurosurgeon",
  "orthopedic_surgeon",
  "plastic_surgeon",
  "general_surgeon",
  "vascular_surgeon",
  "urologist",
  "dermatologist",
  "psychiatrist",
  "radiologist",
  "anesthesiologist",
  "emergency_medicine",
  "endocrinologist",
  "gastroenterologist",
  "hematologist",
  "immunologist",
  "nephrologist",
  "obstetrician_gynecologist",
  "oncologist",
  "ophthalmologist",
  "otolaryngologist",
  "pathologist",
  "pulmonologist",
  "rheumatologist",
  "sports_medicine",
  "family_medicine",
  "physical_medicine_rehabilitation",
  "preventive_medicine",
  "critical_care_medicine",
  "addiction_medicine",
  "palliative_care",
  "sleep_medicine",
  "clinical_geneticist",
  "occupational_medicine",
  "hr_manager",
  "recruiter",
  "payroll_officer",
];
