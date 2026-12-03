import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HeartPulse, UserPlus } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authStore";
import { Button, Input, Select } from "../components/ui";

export default function RegisterPage() {
  const { registerPatient, loading } = useAuthStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    dateOfBirth: "",
    gender: "male",
    phone: "",
    address: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelation: "",
  });

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      dateOfBirth: form.dateOfBirth,
      gender: form.gender,
      phone: form.phone,
      address: form.address,
      emergencyContact: {
        name: form.emergencyContactName,
        phone: form.emergencyContactPhone,
        relation: form.emergencyContactRelation,
      },
    };
    const res = await registerPatient(payload);
    if (res.success) {
      toast.success(res.message || "Patient account created!");
      navigate("/dashboard");
    } else {
      toast.error(res.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-10 bg-gradient-to-br from-[#A0E0EF]/35 via-[#F6FAFC] to-[#FFC2B4]/35">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl border border-[#A0E0EF]/50 overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-[#60C1E5]/15 via-white to-[#FF8882]/15 border-b border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF8882] to-[#60C1E5] flex items-center justify-center text-white shadow-md">
            <HeartPulse className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              Patient Self-Registration
            </h1>
            <p className="text-xs text-slate-500">
              Create your HealVerse patient portal account
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="John Doe"
            />
            <Input
              label="Email Address"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="john@example.com"
            />
            <Input
              label="Password (min 8 chars)"
              name="password"
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
            <Input
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              required
              value={form.dateOfBirth}
              onChange={handleChange}
            />
            <Select
              label="Gender"
              name="gender"
              value={form.gender}
              onChange={handleChange}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="others">Others</option>
            </Select>
            <Input
              label="Phone (10 digits, starts 6-9)"
              name="phone"
              required
              pattern="^[6-9]\d{9}$"
              value={form.phone}
              onChange={handleChange}
              placeholder="9876543210"
            />
          </div>

          <Input
            label="Address"
            name="address"
            required
            value={form.address}
            onChange={handleChange}
            placeholder="123 Main Street, City"
          />

          <div className="pt-2 border-t border-slate-100">
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF8882] mb-3">
              Emergency Contact
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Contact Name"
                name="emergencyContactName"
                required
                value={form.emergencyContactName}
                onChange={handleChange}
                placeholder="Jane Doe"
              />
              <Input
                label="Contact Phone"
                name="emergencyContactPhone"
                required
                pattern="^[6-9]\d{9}$"
                value={form.emergencyContactPhone}
                onChange={handleChange}
                placeholder="9876543211"
              />
              <Input
                label="Relation"
                name="emergencyContactRelation"
                required
                value={form.emergencyContactRelation}
                onChange={handleChange}
                placeholder="Spouse / Parent"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="coral"
            size="lg"
            loading={loading}
            className="w-full"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register & Continue</span>
          </Button>

          <p className="text-center text-xs text-slate-500">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-[#3EA6CE] hover:underline">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
