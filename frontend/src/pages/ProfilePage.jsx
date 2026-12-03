import React, { useState } from "react";
import { ShieldCheck, User, Mail, Phone, MapPin, Key } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authStore";
import { apiRequest } from "../lib/api";
import { ROLE_LABELS } from "../lib/roles";
import { Badge, Button, Card, Input, PageHeader } from "../components/ui";

export default function ProfilePage() {
  const { user } = useAuthStore();
  const profile = user?.profile || {};
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmNewPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setSaving(true);
    try {
      const res = await apiRequest("/api/change-password", {
        method: "PUT",
        body: pwForm,
      });
      toast.success(res.message || "Password changed successfully");
      setPwForm({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="My Profile"
        description="View your account details and manage your security settings"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#60C1E5] to-[#FF8882] text-white text-2xl font-bold flex items-center justify-center shadow-sm">
              {profile.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">{profile.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge tone="sky">{ROLE_LABELS[user?.role] || user?.role}</Badge>
                <Badge tone="coral">{user?.authType}</Badge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 text-sm">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <Mail className="w-4 h-4 text-[#60C1E5]" />
              <div>
                <p className="text-[11px] text-slate-400 font-semibold uppercase">Email</p>
                <p className="text-slate-700 font-medium">{profile.email || "—"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <Phone className="w-4 h-4 text-[#FF8882]" />
              <div>
                <p className="text-[11px] text-slate-400 font-semibold uppercase">Phone</p>
                <p className="text-slate-700 font-medium">{profile.phone || "—"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <User className="w-4 h-4 text-[#60C1E5]" />
              <div>
                <p className="text-[11px] text-slate-400 font-semibold uppercase">Gender</p>
                <p className="text-slate-700 font-medium capitalize">{profile.gender || "—"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <MapPin className="w-4 h-4 text-[#FF8882]" />
              <div>
                <p className="text-[11px] text-slate-400 font-semibold uppercase">Address</p>
                <p className="text-slate-700 font-medium">{profile.address || "—"}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-[#A0E0EF]/15 border border-[#A0E0EF]/40 text-xs text-slate-600 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#3EA6CE]" />
            <span>Profile ID: <code className="font-mono">{profile._id}</code></span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Key className="w-5 h-5 text-[#FF8882]" />
            <h3 className="text-base font-bold text-slate-800">Change Password</h3>
          </div>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              required
              minLength={8}
              value={pwForm.currentPassword}
              onChange={(e) =>
                setPwForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
            />
            <Input
              label="New Password"
              type="password"
              required
              minLength={8}
              value={pwForm.newPassword}
              onChange={(e) =>
                setPwForm((p) => ({ ...p, newPassword: e.target.value }))
              }
            />
            <Input
              label="Confirm New Password"
              type="password"
              required
              minLength={8}
              value={pwForm.confirmNewPassword}
              onChange={(e) =>
                setPwForm((p) => ({ ...p, confirmNewPassword: e.target.value }))
              }
            />
            <Button type="submit" variant="coral" loading={saving} className="w-full">
              Update Password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
