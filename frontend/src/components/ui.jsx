import React from "react";
import { X, Loader2 } from "lucide-react";

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  loading = false,
  ...props
}) {
  const variants = {
    primary:
      "bg-[#60C1E5] hover:bg-[#3EA6CE] text-white shadow-sm shadow-[#60C1E5]/25",
    coral:
      "bg-[#FF8882] hover:bg-[#E86B65] text-white shadow-sm shadow-[#FF8882]/25",
    softSky:
      "bg-[#A0E0EF]/35 hover:bg-[#A0E0EF]/60 text-[#186A87] border border-[#60C1E5]/30",
    softCoral:
      "bg-[#FFC2B4]/35 hover:bg-[#FFC2B4]/60 text-[#B43D37] border border-[#FF8882]/30",
    outline:
      "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200",
    ghost: "hover:bg-slate-100 text-slate-600",
    danger: "bg-rose-500 hover:bg-rose-600 text-white",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-xs font-medium rounded-lg",
    md: "px-4 py-2 text-sm font-medium rounded-xl",
    lg: "px-5 py-2.5 text-base font-semibold rounded-xl",
  };
  return (
    <button
      disabled={loading || props.disabled}
      className={`inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Card({ children, className = "" }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-[#A0E0EF]/40 shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({ title, value, subtitle, icon: Icon, tone = "sky" }) {
  const tones = {
    sky: "bg-[#A0E0EF]/25 text-[#2B8FB5] border-[#60C1E5]/30",
    coral: "bg-[#FFC2B4]/30 text-[#D9534F] border-[#FF8882]/30",
  };
  return (
    <Card className="p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl border ${tones[tone]}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Card>
  );
}

export function Badge({ children, tone = "sky", className = "" }) {
  const tones = {
    sky: "bg-[#A0E0EF]/30 text-[#1D7292] border-[#60C1E5]/40",
    coral: "bg-[#FFC2B4]/40 text-[#B43D37] border-[#FF8882]/40",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    slate: "bg-slate-100 text-slate-600 border-slate-200",
    red: "bg-rose-50 text-rose-700 border-rose-200",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-slate-500 mt-1">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = "max-w-2xl" }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div
        className={`bg-white rounded-2xl shadow-xl border border-[#A0E0EF]/50 w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-[#A0E0EF]/20 via-white to-[#FFC2B4]/20">
          <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function Input({ label, error, className = "", ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
          {label}
        </label>
      )}
      <input
        className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#60C1E5]/50 focus:border-[#60C1E5] transition-all"
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#FF8882]">{error}</p>}
    </div>
  );
}

export function Select({ label, children, className = "", ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
          {label}
        </label>
      )}
      <select
        className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#60C1E5]/50 focus:border-[#60C1E5] transition-all"
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export function Textarea({ label, className = "", ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
          {label}
        </label>
      )}
      <textarea
        className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#60C1E5]/50 focus:border-[#60C1E5] transition-all"
        rows={3}
        {...props}
      />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <Card className="p-12 text-center">
      {Icon && (
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#A0E0EF]/25 text-[#60C1E5] flex items-center justify-center mb-4">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      {description && (
        <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}

export function LoadingSpinner({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3">
      <Loader2 className="w-8 h-8 animate-spin text-[#60C1E5]" />
      <p className="text-sm font-medium">{text}</p>
    </div>
  );
}
