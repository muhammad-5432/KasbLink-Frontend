"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function PhonePage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/onboarding/phone/", { phone });
      router.push("/onboarding/status");
    } catch (err: any) {
      setError(err.response?.data?.phone?.[0] || "Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-white p-8 shadow-sm border border-slate-100 animate-in fade-in duration-500">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Telefon raqam</h2>
          <p className="mt-2 text-sm text-slate-600">Siz bilan bog'lanish uchun telefon raqamingizni kiriting.</p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-500">{error}</div>}
          
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Telefon raqam</label>
            <Input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998901234567"
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Saqlanmoqda..." : "Saqlash va davom etish"}
          </Button>
        </form>
      </div>
    </div>
  );
}
