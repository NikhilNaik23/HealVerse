import React, { useEffect, useState } from "react";
import { Receipt, Search, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "../lib/api";
import { useAuthStore } from "../store/authStore";
import { hasRole } from "../lib/roles";
import { extractList } from "../lib/helpers";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingSpinner,
  PageHeader,
} from "../components/ui";

export default function BillingPage() {
  const { user } = useAuthStore();
  const role = user?.role;
  const canManage = hasRole(user, ["admin", "receptionist"]);

  const [bills, setBills] = useState([]);
  const [lookupId, setLookupId] = useState("");
  const [lookupMode, setLookupMode] = useState("patient");
  const [loading, setLoading] = useState(false);

  const loadPatientBills = async () => {
    const authId = user?.profile?.linkedAuthId || user?.profile?._id;
    if (role !== "patient" || !authId) return;
    setLoading(true);
    try {
      const res = await apiRequest(`/api/bills/${authId}/patient`);
      setBills(extractList(res, "bills"));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatientBills();
  }, [role]);

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupId.trim()) return;
    setLoading(true);
    try {
      if (lookupMode === "admission") {
        const res = await apiRequest(`/api/bills/${lookupId.trim()}`);
        const b = res.bill || res;
        setBills(b ? [b] : []);
      } else {
        const res = await apiRequest(`/api/bills/${lookupId.trim()}/patients`);
        setBills(extractList(res, "bills"));
      }
    } catch (err) {
      toast.error(err.message);
      setBills([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFinalize = async (id, action) => {
    try {
      await apiRequest(`/api/bills/${id}/${action}`, { method: "PATCH" });
      toast.success(`Bill ${action === "finalize" ? "finalized" : "marked paid"}`);
      if (lookupId) handleLookup({ preventDefault: () => {} });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="Billing & Invoices"
        description="Look up admission or patient bills and finalize invoices"
        actions={
          canManage && (
            <form onSubmit={handleLookup} className="flex flex-wrap items-center gap-2">
              <select
                value={lookupMode}
                onChange={(e) => setLookupMode(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
              >
                <option value="patient">By Patient ID</option>
                <option value="admission">By Admission ID</option>
              </select>
              <Input
                placeholder="Enter ObjectId..."
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                className="w-56"
              />
              <Button type="submit">
                <Search className="w-4 h-4" /> Search
              </Button>
            </form>
          )
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : bills.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No bills loaded"
          description={
            canManage
              ? "Search by Patient ID or Admission ID above to view and finalize bills."
              : "Your hospital bills and invoices will appear here."
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {bills.map((b) => (
            <Card key={b._id} className="p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">
                    Invoice {b.invoiceNumber || `#${b._id.slice(-6)}`}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">{b._id}</p>
                </div>
                <Badge
                  tone={
                    b.status === "paid"
                      ? "green"
                      : b.status === "finalized"
                      ? "sky"
                      : "coral"
                  }
                >
                  {b.status || "open"}
                </Badge>
              </div>
              <div className="space-y-1 bg-slate-50 p-3 rounded-xl text-xs">
                {(b.items || []).map((item, idx) => (
                  <div key={idx} className="flex justify-between text-slate-700">
                    <span className="capitalize">
                      {item.service}: {item.description || "—"}
                    </span>
                    <span className="font-semibold">₹{item.cost}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-sm font-bold text-slate-800 pt-1">
                <span>Total / Paid</span>
                <span>
                  ₹{b.totalAmount ?? (b.items || []).reduce((s, i) => s + (i.cost || 0), 0)}{" "}
                  / ₹{b.paidAmount ?? 0}
                </span>
              </div>
              {canManage && b.status !== "paid" && (
                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  {b.status === "open" && (
                    <Button
                      size="sm"
                      variant="softSky"
                      onClick={() => handleFinalize(b._id, "finalize")}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Finalize
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="coral"
                    onClick={() => handleFinalize(b._id, "mark-paid")}
                  >
                    Mark Paid
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
