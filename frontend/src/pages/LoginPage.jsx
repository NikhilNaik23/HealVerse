import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HeartPulse, Lock, Mail, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authStore";
import { Button, Input } from "../components/ui";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await login(email, password);
    if (res.success) {
      toast.success(res.message || "Welcome back to HealVerse!");
      navigate("/dashboard");
    } else {
      toast.error(res.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#A0E0EF]/35 via-[#F6FAFC] to-[#FFC2B4]/35">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#A0E0EF]/50 overflow-hidden">
        <div className="p-8 pb-6 bg-gradient-to-r from-[#60C1E5]/15 via-white to-[#FF8882]/15 border-b border-slate-100 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF8882] to-[#60C1E5] flex items-center justify-center text-white shadow-md mb-4">
            <HeartPulse className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            Heal<span className="text-[#FF8882]">Verse</span> HMS
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Sign in with your Patient or Staff credentials
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div className="relative">
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="you@hospital.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-9 pointer-events-none" />
          </div>

          <div className="flex items-center justify-between text-xs">
            <Link
              to="/forgot-password"
              className="font-medium text-[#3EA6CE] hover:underline"
            >
              Forgot password?
            </Link>
            <Link
              to="/set-password"
              className="font-medium text-slate-500 hover:text-slate-700"
            >
              Staff password setup
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            className="w-full"
          >
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </Button>

          <p className="text-center text-xs text-slate-500 pt-2">
            New patient?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#FF8882] hover:underline"
            >
              Create a Patient Account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
