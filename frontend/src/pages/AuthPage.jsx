import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  HeartPulse,
  Lock,
  Mail,
  MailCheck,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authStore";
import { apiRequest } from "../lib/api";
import { Button, Input, Select } from "../components/ui";

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, registerPatient, loading: authLoading } = useAuthStore();

  const isRegister = location.pathname === "/register";
  const isForgot = location.pathname === "/forgot-password";

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  // Registration state
  const [regForm, setRegForm] = useState({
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

  const handleRegChange = (e) =>
    setRegForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const res = await login(loginEmail, loginPassword);
    if (res.success) {
      toast.success(res.message || "Welcome back to HealVerse!");
      navigate("/dashboard");
    } else {
      toast.error(res.message || "Login failed");
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      const res = await apiRequest("/api/forgot-password", {
        method: "PUT",
        body: { email: forgotEmail },
      });
      toast.success(res.message || "Reset link sent to your email!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setForgotLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: regForm.name,
      email: regForm.email,
      password: regForm.password,
      dateOfBirth: regForm.dateOfBirth,
      gender: regForm.gender,
      phone: regForm.phone,
      address: regForm.address,
      emergencyContact: {
        name: regForm.emergencyContactName,
        phone: regForm.emergencyContactPhone,
        relation: regForm.emergencyContactRelation,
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
    <div className="min-h-screen flex items-center justify-center p-4 py-8 bg-gradient-to-br from-[#A0E0EF]/35 via-[#F6FAFC] to-[#FFC2B4]/35">
      <div
        className={`relative w-full bg-white rounded-3xl shadow-xl border border-[#A0E0EF]/50 overflow-hidden transition-all duration-500 ease-in-out ${
          isRegister ? "max-w-5xl" : "max-w-4xl"
        }`}
      >
        <div className="relative flex flex-col md:flex-row items-stretch">
          {/* LEFT PANEL: Login & Forgot Password */}
          <div
            className={`w-full md:w-1/2 shrink-0 transition-all duration-500 ease-in-out ${
              isRegister
                ? "hidden md:block md:absolute md:inset-y-0 md:left-0 opacity-0 -translate-x-8 pointer-events-none"
                : "relative opacity-100 translate-x-0 pointer-events-auto"
            }`}
          >
            <div className="p-7 sm:p-9 h-full flex flex-col justify-center">
              {/* Mobile brand header */}
              <div className="md:hidden flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF8882] to-[#60C1E5] flex items-center justify-center text-white shadow-md">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Heal<span className="text-[#FF8882]">Verse</span> HMS
                  </h2>
                  <p className="text-xs text-slate-500">Hospital Management System</p>
                </div>
              </div>

              {/* Smooth switch between Login and Forgot Password on the left */}
              <div className="relative overflow-hidden">
                {/* Login Form */}
                <div
                  className={`transition-all duration-300 ease-in-out ${
                    isForgot
                      ? "opacity-0 -translate-x-6 pointer-events-none absolute inset-0"
                      : "opacity-100 translate-x-0 relative"
                  }`}
                >
                  <div className="mb-6">
                    <h1 className="text-2xl font-bold text-slate-800">Sign In</h1>
                    <p className="text-sm text-slate-500 mt-1">
                      Sign in with your Patient or Staff credentials
                    </p>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div className="relative">
                      <Input
                        label="Email Address"
                        type="email"
                        required
                        placeholder="you@hospital.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                      />
                      <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-9 pointer-events-none" />
                    </div>

                    <div className="relative">
                      <Input
                        label="Password"
                        type="password"
                        required
                        minLength={8}
                        placeholder="Minimum 8 characters"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-9 pointer-events-none" />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => navigate("/forgot-password")}
                        className="font-medium text-[#3EA6CE] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      loading={authLoading}
                      className="w-full"
                    >
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>

                    <p className="md:hidden text-center text-xs text-slate-500 pt-2">
                      New patient?{" "}
                      <button
                        type="button"
                        onClick={() => navigate("/register")}
                        className="font-semibold text-[#FF8882] hover:underline cursor-pointer"
                      >
                        Create a Patient Account
                      </button>
                    </p>
                  </form>
                </div>

                {/* Forgot Password Form (Left) */}
                <div
                  className={`transition-all duration-300 ease-in-out ${
                    isForgot
                      ? "opacity-100 translate-x-0 relative"
                      : "opacity-0 translate-x-6 pointer-events-none absolute inset-0"
                  }`}
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#A0E0EF]/30 text-[#3EA6CE] flex items-center justify-center mb-4">
                    <MailCheck className="w-6 h-6" />
                  </div>
                  <h1 className="text-2xl font-bold text-slate-800">
                    Forgot Password
                  </h1>
                  <p className="text-sm text-slate-500 mt-1 mb-6">
                    Enter your registered email to receive a password reset link.
                  </p>

                  <form onSubmit={handleForgotSubmit} className="space-y-4">
                    <div className="relative">
                      <Input
                        label="Email Address"
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="you@hospital.com"
                      />
                      <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-9 pointer-events-none" />
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      loading={forgotLoading}
                      className="w-full"
                    >
                      Send Reset Link
                    </Button>
                  </form>

                  <div className="mt-5 text-center">
                    <button
                      type="button"
                      onClick={() => navigate("/login")}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3EA6CE] hover:underline cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Sign In</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Patient Self-Registration */}
          <div
            className={`w-full md:w-[62%] md:ml-auto shrink-0 transition-all duration-500 ease-in-out ${
              isRegister
                ? "relative opacity-100 translate-x-0 pointer-events-auto"
                : "hidden md:block md:absolute md:inset-y-0 md:right-0 opacity-0 translate-x-8 pointer-events-none"
            }`}
          >
            <div className="p-6 sm:p-8">
              <div className="mb-5">
                <h1 className="text-2xl font-bold text-slate-800">
                  Patient Self-Registration
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Create your HealVerse patient portal account
                </p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <Input
                    label="Full Name"
                    name="name"
                    required
                    value={regForm.name}
                    onChange={handleRegChange}
                    placeholder="John Doe"
                  />
                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    required
                    value={regForm.email}
                    onChange={handleRegChange}
                    placeholder="john@example.com"
                  />
                  <Input
                    label="Password (min 8 chars)"
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    value={regForm.password}
                    onChange={handleRegChange}
                    placeholder="••••••••"
                  />
                  <Input
                    label="Date of Birth"
                    name="dateOfBirth"
                    type="date"
                    required
                    value={regForm.dateOfBirth}
                    onChange={handleRegChange}
                  />
                  <Select
                    label="Gender"
                    name="gender"
                    value={regForm.gender}
                    onChange={handleRegChange}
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
                    value={regForm.phone}
                    onChange={handleRegChange}
                    placeholder="9876543210"
                  />
                </div>

                <Input
                  label="Address"
                  name="address"
                  required
                  value={regForm.address}
                  onChange={handleRegChange}
                  placeholder="123 Main Street, City"
                />

                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF8882] mb-2.5">
                    Emergency Contact
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <Input
                      label="Contact Name"
                      name="emergencyContactName"
                      required
                      value={regForm.emergencyContactName}
                      onChange={handleRegChange}
                      placeholder="Jane Doe"
                    />
                    <Input
                      label="Contact Phone"
                      name="emergencyContactPhone"
                      required
                      pattern="^[6-9]\d{9}$"
                      value={regForm.emergencyContactPhone}
                      onChange={handleRegChange}
                      placeholder="9876543211"
                    />
                    <Input
                      label="Relation"
                      name="emergencyContactRelation"
                      required
                      value={regForm.emergencyContactRelation}
                      onChange={handleRegChange}
                      placeholder="Spouse / Parent"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="coral"
                  size="lg"
                  loading={authLoading}
                  className="w-full"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register & Continue</span>
                </Button>

                <p className="md:hidden text-center text-xs text-slate-500">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="font-semibold text-[#3EA6CE] hover:underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </p>
              </form>
            </div>
          </div>

          {/* SLIDING BRANDING OVERLAY PANEL (Desktop) */}
          <div
            className={`hidden md:flex flex-col justify-between p-8 text-white absolute top-0 bottom-0 z-20 transition-all duration-500 ease-in-out bg-gradient-to-br from-[#60C1E5] via-[#4BB2D9] to-[#FF8882] ${
              isRegister ? "left-0 w-[38%]" : "left-1/2 w-1/2"
            }`}
          >
            <div>
              <div className="w-13 h-13 rounded-2xl bg-white/20 backdrop-blur-xs border border-white/30 flex items-center justify-center shadow-md mb-5">
                <HeartPulse className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                HealVerse HMS
              </h2>
              <p className="text-sm text-white/85 mt-1">
                Unified Patient & Hospital Care Portal
              </p>
            </div>

            <div className="my-6 space-y-3">
              <div className="flex items-start gap-2.5 text-xs text-white/90 bg-white/10 rounded-xl p-3 border border-white/15">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {isRegister
                    ? "Register once to book appointments, view medical records, prescriptions, and billing."
                    : "Access your appointments, lab reports, prescriptions, and clinical workflows in one place."}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-white/20">
              <p className="text-xs text-white/85 mb-3">
                {isRegister
                  ? "Already have a HealVerse account?"
                  : "New patient at HealVerse?"}
              </p>
              <button
                type="button"
                onClick={() => navigate(isRegister ? "/login" : "/register")}
                className="w-full py-2.5 px-4 rounded-xl bg-white text-slate-800 font-semibold text-sm shadow-md hover:bg-white/95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isRegister ? (
                  <>
                    <ArrowLeft className="w-4 h-4 text-[#3EA6CE]" />
                    <span>Sign In</span>
                  </>
                ) : (
                  <>
                    <span>Create Patient Account</span>
                    <ArrowRight className="w-4 h-4 text-[#FF8882]" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
