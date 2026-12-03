import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";
import { useAuthStore } from "../store/authStore";
import {
  NAV_SECTIONS,
  ROLE_BADGE_COLORS,
  ROLE_LABELS,
  hasRole,
} from "../lib/roles";

export default function Layout({ children }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const role = user?.role || "patient";
  const badgeClass =
    ROLE_BADGE_COLORS[role] || "bg-[#A0E0EF]/30 text-slate-700 border-[#60C1E5]/30";

  return (
    <div className="min-h-screen flex bg-[#F6FAFC]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-68 bg-white border-r border-[#A0E0EF]/40 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-[#A0E0EF]/20 via-white to-[#FFC2B4]/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF8882] to-[#60C1E5] flex items-center justify-center text-white shadow-sm">
              <Icons.HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-800">
                Heal<span className="text-[#FF8882]">Verse</span>
              </span>
              <p className="text-[10px] font-medium text-slate-400 -mt-0.5">
                Hospital Management
              </p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
          >
            <Icons.X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAV_SECTIONS.map((section) => {
            const visibleItems = section.items.filter((item) =>
              hasRole(user, item.roles)
            );
            if (visibleItems.length === 0) return null;
            return (
              <div key={section.title}>
                <p className="px-3 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {section.title}
                </p>
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const IconComp = Icons[item.icon] || Icons.Circle;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                            isActive
                              ? "bg-gradient-to-r from-[#60C1E5] to-[#60C1E5]/85 text-white shadow-sm shadow-[#60C1E5]/25"
                              : "text-slate-600 hover:bg-[#A0E0EF]/20 hover:text-slate-900"
                          }`
                        }
                      >
                        <IconComp className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-white border border-slate-100">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FFC2B4] to-[#FF8882] text-white font-bold text-sm flex items-center justify-center shrink-0">
              {user?.profile?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-800 truncate">
                {user?.profile?.name || "User"}
              </p>
              <span
                className={`inline-block mt-0.5 px-2 py-0.2 rounded-full text-[10px] font-semibold border ${badgeClass}`}
              >
                {ROLE_LABELS[role] || role}
              </span>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#FF8882] hover:bg-[#FFC2B4]/20 transition-colors cursor-pointer"
            >
              <Icons.LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/85 backdrop-blur-md border-b border-[#A0E0EF]/30 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-[#A0E0EF]/20"
            >
              <Icons.Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <span className="w-2 h-2 rounded-full bg-[#60C1E5]" />
              <span>Connected to HealVerse HMS</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${badgeClass}`}>
              {ROLE_LABELS[role] || role}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
