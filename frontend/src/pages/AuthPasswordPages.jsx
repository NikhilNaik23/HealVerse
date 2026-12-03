import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, KeyRound, Lock } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "../lib/api";
import { Button, Input } from "../components/ui";

export function TokenPasswordPage({ mode = "reset" }) {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isSet = mode === "set";
  const endpoint = isSet ? "/api/set-password" : "/api/reset-password";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error("Invalid or missing link token.");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest(
        `${endpoint}?token=${encodeURIComponent(token)}`,
        {
          method: "PUT",
          body: { password },
        }
      );
      toast.success(res.message || "Password updated!");
      navigate("/login");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#A0E0EF]/35 via-[#F6FAFC] to-[#FFC2B4]/35">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#A0E0EF]/50 p-8">
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${
            isSet
              ? "bg-[#FFC2B4]/35 text-[#FF8882]"
              : "bg-[#A0E0EF]/30 text-[#3EA6CE]"
          }`}
        >
          <KeyRound className="w-6 h-6" />
        </div>

        <h1 className="text-xl font-bold text-slate-800">
          {isSet ? "Set Staff Password" : "Reset Password"}
        </h1>
        <p className="text-xs text-slate-500 mt-1 mb-6">
          {isSet
            ? "Choose a password (min 8 characters) to activate your staff account."
            : "Choose a new password (min 8 characters) for your HealVerse account."}
        </p>

        {!token ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-700 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Invalid or missing link</p>
              <p className="mt-1 text-rose-600">
                Please open the full link sent to your email address.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Input
                label="New Password (min 8 chars)"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-9 pointer-events-none" />
            </div>

            <div className="relative">
              <Input
                label="Confirm Password"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-9 pointer-events-none" />
            </div>

            <Button
              type="submit"
              variant={isSet ? "coral" : "primary"}
              size="lg"
              loading={loading}
              className="w-full"
            >
              {isSet ? "Activate Account" : "Reset Password"}
            </Button>
          </form>
        )}

        <p className="text-center text-xs text-slate-500 mt-5">
          <Link to="/login" className="font-semibold text-[#3EA6CE] hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
