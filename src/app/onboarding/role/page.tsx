"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function RoleSelectPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectRole = async (role: "worker" | "customer") => {
    setError("");
    setLoading(true);

    try {
      await api.post("/onboarding/role/", { role });
      localStorage.setItem("user_role", role);
      router.push("/onboarding/status");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Xatolik yuz berdi");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-white p-8 shadow-sm border border-slate-100 animate-in fade-in duration-500">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Roldingizni tanlang</h2>
          <p className="mt-2 text-sm text-slate-600">Platformadan qanday foydalanmoqchisiz?</p>
        </div>
        
        {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-500 text-center">{error}</div>}
        
        <div className="mt-8 space-y-4">
          <button
            onClick={() => selectRole("customer")}
            disabled={loading}
            className="w-full rounded-lg border-2 border-slate-200 p-4 text-left hover:border-indigo-600 hover:bg-indigo-50 transition flex flex-col"
          >
            <span className="font-semibold text-slate-900">Mijoz (Customer)</span>
            <span className="text-sm text-slate-500 mt-1">Men usta qidiryapman va ish e'lonlari joylamoqchiman.</span>
          </button>
          
          <button
            onClick={() => selectRole("worker")}
            disabled={loading}
            className="w-full rounded-lg border-2 border-slate-200 p-4 text-left hover:border-indigo-600 hover:bg-indigo-50 transition flex flex-col"
          >
            <span className="font-semibold text-slate-900">Usta (Worker)</span>
            <span className="text-sm text-slate-500 mt-1">Men xizmatlarimni taklif qilmoqchiman.</span>
          </button>
        </div>
      </div>
    </div>
  );
}
