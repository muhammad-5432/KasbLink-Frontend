"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Region, District } from "@/lib/types";

export default function CustomerOnboardingPage() {
  const router = useRouter();
  const [regions, setRegions] = useState<Region[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    region: "",
    district: "",
  });
  
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/regions/").then(res => setRegions(Array.isArray(res.data) ? res.data : res.data.results || [])).catch(console.error);
  }, []);

  useEffect(() => {
    if (formData.region) {
      api.get(`/regions/${formData.region}/districts/`)
         .then(res => setDistricts(Array.isArray(res.data) ? res.data : res.data.results || []))
         .catch(console.error);
    } else {
      setDistricts([]);
    }
    setFormData(prev => ({ ...prev, district: "" }));
  }, [formData.region]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/onboarding/customer/", {
        first_name: formData.first_name,
        last_name: formData.last_name,
        region: parseInt(formData.region),
        district: parseInt(formData.district),
      });
      router.push("/");
    } catch (err: any) {
      setError("Ma'lumotlarni saqlashda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-white p-8 shadow-sm border border-slate-100 animate-in fade-in duration-500">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Shaxsiy ma'lumotlar</h2>
          <p className="mt-2 text-sm text-slate-600">Mijoz profilingizni to'ldiring.</p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-500">{error}</div>}
          
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Ism</label>
              <Input type="text" name="first_name" required value={formData.first_name} onChange={handleChange} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Familiya</label>
              <Input type="text" name="last_name" required value={formData.last_name} onChange={handleChange} />
            </div>
            
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Viloyat</label>
              <select 
                name="region" 
                required 
                value={formData.region} 
                onChange={handleChange}
                className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
              >
                <option value="">Tanlang</option>
                {regions.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Tuman</label>
              <select 
                name="district" 
                required 
                value={formData.district} 
                onChange={handleChange}
                disabled={!formData.region || districts.length === 0}
                className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600 disabled:opacity-50"
              >
                <option value="">Tanlang</option>
                {districts.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Saqlanmoqda..." : "Tugatish"}
          </Button>
        </form>
      </div>
    </div>
  );
}
