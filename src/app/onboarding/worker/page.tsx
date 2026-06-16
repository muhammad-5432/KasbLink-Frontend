"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Region, District, Section, Job, Service } from "@/lib/types";
import { X } from "lucide-react";

export default function WorkerOnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  
  // Step 1 data
  const [regions, setRegions] = useState<Region[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    region: "",
    district: "",
    experience_years: "",
    bio: "",
  });
  
  // Step 2 data
  const [sections, setSections] = useState<Section[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedJob, setSelectedJob] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [servicePrice, setServicePrice] = useState("");
  
  const [workerServices, setWorkerServices] = useState<Array<{ serviceId: number; name: string; price: number }>>([]);
  
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/regions/").then(res => setRegions(Array.isArray(res.data) ? res.data : res.data.results || [])).catch(console.error);
    api.get("/sections/").then(res => setSections(Array.isArray(res.data) ? res.data : res.data.results || [])).catch(console.error);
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

  useEffect(() => {
    if (selectedSection) {
      api.get(`/sections/${selectedSection}/jobs/`)
         .then(res => setJobs(Array.isArray(res.data) ? res.data : res.data.results || []))
         .catch(console.error);
    } else {
      setJobs([]);
    }
    setSelectedJob("");
  }, [selectedSection]);

  useEffect(() => {
    if (selectedJob) {
      api.get(`/jobs/${selectedJob}/services/`)
         .then(res => setServices(Array.isArray(res.data) ? res.data : res.data.results || []))
         .catch(console.error);
    } else {
      setServices([]);
    }
    setSelectedService("");
  }, [selectedJob]);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const addService = () => {
    if (!selectedService || !servicePrice) return;
    const srv = services.find(s => s.id.toString() === selectedService);
    if (!srv) return;
    
    if (workerServices.some(ws => ws.serviceId === srv.id)) {
      setError("Bu xizmat allaqachon qo'shilgan.");
      return;
    }
    
    setWorkerServices([...workerServices, { serviceId: srv.id, name: srv.name, price: parseInt(servicePrice) }]);
    setSelectedService("");
    setServicePrice("");
    setError("");
  };

  const removeService = (id: number) => {
    setWorkerServices(workerServices.filter(ws => ws.serviceId !== id));
  };

  const handleSubmit = async () => {
    if (workerServices.length === 0) {
      setError("Kamida 1 ta xizmat kiritilishi shart.");
      return;
    }
    
    setError("");
    setLoading(true);

    try {
      await api.post("/onboarding/worker/", {
        first_name: formData.first_name,
        last_name: formData.last_name,
        region: parseInt(formData.region),
        district: parseInt(formData.district),
        experience_years: formData.experience_years,
        bio: formData.bio,
        services: workerServices.map(ws => ({ service: ws.serviceId, price: ws.price }))
      });
      router.push("/profile");
    } catch (err: any) {
      setError("Ma'lumotlarni saqlashda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-xl space-y-8 rounded-xl bg-white p-8 shadow-sm border border-slate-100 animate-in fade-in duration-500">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Usta profili</h2>
          <p className="mt-2 text-sm text-slate-600">Qadam {step} / 2</p>
        </div>
        
        {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-500">{error}</div>}
        
        {step === 1 ? (
          <form className="space-y-6" onSubmit={handleNext}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Ism</label>
                <Input type="text" name="first_name" required value={formData.first_name} onChange={handleChange} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Familiya</label>
                <Input type="text" name="last_name" required value={formData.last_name} onChange={handleChange} />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Viloyat</label>
                <select name="region" required value={formData.region} onChange={handleChange} className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600">
                  <option value="">Tanlang</option>
                  {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Tuman</label>
                <select name="district" required value={formData.district} onChange={handleChange} disabled={!formData.region} className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600 disabled:opacity-50">
                  <option value="">Tanlang</option>
                  {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            </div>
            
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Tajriba (yil)</label>
              <select name="experience_years" required value={formData.experience_years} onChange={handleChange} className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600">
                <option value="">Tanlang</option>
                <option value="1-3">1–3 yil</option>
                <option value="3-5">3–5 yil</option>
                <option value="5-10">5–10 yil</option>
                <option value="10+">10+ yil</option>
              </select>
            </div>
            
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">O'zingiz haqingizda (Bio)</label>
              <textarea name="bio" value={formData.bio} onChange={handleChange} rows={3} maxLength={750} className="flex w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600" placeholder="Qisqacha ma'lumot (ixtiyoriy)" />
            </div>
            
            <Button type="submit" className="w-full">Keyingi</Button>
          </form>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-4 rounded-lg border border-slate-200 p-4 bg-slate-50">
              <h3 className="font-medium text-slate-900">Xizmat qo'shish</h3>
              
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Kategoriya</label>
                <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm">
                  <option value="">Tanlang</option>
                  {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              
              {selectedSection && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-500">Kasb</label>
                  <select value={selectedJob} onChange={e => setSelectedJob(e.target.value)} className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm">
                    <option value="">Tanlang</option>
                    {jobs.map(j => <option key={j.id} value={j.id}>{j.name}</option>)}
                  </select>
                </div>
              )}
              
              {selectedJob && (
                <div className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-6">
                    <label className="mb-1 block text-xs font-medium text-slate-500">Xizmat</label>
                    <select value={selectedService} onChange={e => setSelectedService(e.target.value)} className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm overflow-hidden text-ellipsis">
                      <option value="">Tanlang</option>
                      {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="col-span-4">
                    <label className="mb-1 block text-xs font-medium text-slate-500">Narxi (so'm)</label>
                    <Input type="number" min="0" value={servicePrice} onChange={e => setServicePrice(e.target.value)} placeholder="0" className="bg-white" />
                  </div>
                  <div className="col-span-2">
                    <Button type="button" onClick={addService} disabled={!selectedService || !servicePrice} className="w-full h-9">Qo'shish</Button>
                  </div>
                </div>
              )}
            </div>
            
            {workerServices.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-700">Tanlangan xizmatlar:</h4>
                <ul className="space-y-2">
                  {workerServices.map((ws, i) => (
                    <li key={i} className="flex items-center justify-between rounded border border-slate-200 p-2 text-sm">
                      <span className="truncate pr-2 font-medium">{ws.name}</span>
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="text-indigo-600">{ws.price.toLocaleString()} so'm</span>
                        <button type="button" onClick={() => removeService(ws.serviceId)} className="text-slate-400 hover:text-red-500"><X className="h-4 w-4" /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            <div className="flex gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => setStep(1)} className="w-1/3">Orqaga</Button>
              <Button type="button" onClick={handleSubmit} disabled={loading || workerServices.length === 0} className="w-2/3">
                {loading ? "Saqlanmoqda..." : "Tugatish"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
