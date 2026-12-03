import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Auth from "../models/auth.model.js";
import Staff from "../models/staff.model.js";
import Hospital from "../models/hospital.model.js";
import Department from "../models/department.model.js";

dotenv.config();

const parseArgs = () => {
  const args = {};
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--")) {
      const [key, ...rest] = arg.slice(2).split("=");
      args[key] = rest.join("=");
    }
  }
  return args;
};

const seedAdmin = async () => {
  const args = parseArgs();
  const name = args.name || process.env.ADMIN_NAME || "System Admin";
  const email = (args.email || process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = args.password || process.env.ADMIN_PASSWORD || "";
  const gender = args.gender || process.env.ADMIN_GENDER || "others";

  if (!email || !password) {
    console.error(
      "Missing credentials. Provide ADMIN_EMAIL & ADMIN_PASSWORD in .env, or pass --email=... --password=..."
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error("ADMIN_PASSWORD must be at least 8 characters long.");
    process.exit(1);
  }

  await connectDB();

  try {
    const existingAdmin = await Staff.findOne({ role: "admin" });
    if (existingAdmin) {
      console.log(`Admin already exists (${existingAdmin.email}). Skipping seed.`);
      return;
    }

    const existingAuth = await Auth.findOne({ email });
    if (existingAuth) {
      console.log(`Auth account already exists for ${email}. Skipping seed.`);
      return;
    }

    let hospital = await Hospital.findOne();
    if (!hospital) {
      hospital = await Hospital.create({
        name: process.env.DEFAULT_HOSPITAL_NAME || "HealVerse General Hospital",
        location: process.env.DEFAULT_HOSPITAL_LOCATION || "Main Campus",
        contactDetails: {
          phone: process.env.DEFAULT_HOSPITAL_PHONE || "9000000000",
          email: process.env.DEFAULT_HOSPITAL_EMAIL || "contact@healverse.com",
        },
      });
      console.log(`Created default hospital: ${hospital.name}`);
    }

    let department = await Department.findOne({ hospitalId: hospital._id });
    if (!department) {
      department = await Department.create({
        name: "Administration",
        description: "Hospital administration and management",
        hospitalId: hospital._id,
      });
      console.log(`Created default department: ${department.name}`);
    }

    const staff = await Staff.create({
      name,
      email,
      gender,
      role: "admin",
      hospitalId: hospital._id,
      departmentId: department._id,
      workingHours: {
        start: "09:00",
        end: "17:00",
        days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      },
    });

    await Auth.create({
      email,
      password,
      role: "Staff",
      linkedProfileId: staff._id,
      isPasswordSet: true,
    });

    await Department.findByIdAndUpdate(department._id, {
      $addToSet: { staffList: staff._id },
      ...(department.headOfDepartment ? {} : { headOfDepartment: staff._id }),
    });

    if (!hospital.directorId) {
      hospital.directorId = staff._id;
      await hospital.save();
    }

    console.log(`Bootstrap admin created successfully: ${email}`);
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin().catch((err) => {
  console.error("Admin seed failed:", err.message);
  process.exit(1);
});
