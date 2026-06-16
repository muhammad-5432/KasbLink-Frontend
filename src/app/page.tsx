"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Section, Job, WorkerCard as WorkerCardType, Region, District } from "@/lib/types";
import { WorkerCard } from "@/components/WorkerCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";

export default function HomePage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [workers, setWorkers] = useState<WorkerCardType[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [loadingWorkers, setLoadingWorkers] = useState(false);
  
  const [selectedSection, setSelectedSection] = useState<number | null>(null);
  const [selectedJob, setSelectedJob] = useState<number | null>(null);
  const [filters, setFilters] = useState({
    region: "",
    district: "",
    min_price: "",
    max_price: ""
  });

  useEffect(() => {
    Promise.all([
      api.get("/sections/"),
      api.get("/regions/")
    ]).then(([sectRes, regRes]) => {
      setSections(Array.isArray(sectRes.data) ? sectRes.data : sectRes.data.results || []);
      setRegions(Array.isArray(regRes.data) ? regRes.data : regRes.data.results || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedSection) {
      api.get(`/sections/${selectedSection}/jobs/`).then(res => {
        setJobs(Array.isArray(res.data) ? res.data : res.data.results || []);
      }).catch(console.error);
    } else {
      setJobs([]);
    }
  }, [selectedSection]);

  useEffect(() => {
    if (filters.region) {
      api.get(`/regions/${filters.region}/districts/`).then(res => {
        setDistricts(Array.isArray(res.data) ? res.data : res.data.results || []);
      }).catch(console.error);
    } else {
      setDistricts([]);
    }
  }, [filters.region]);

  useEffect(() => {
    if (selectedJob) {
      fetchWorkers();
    }
  }, [selectedJob, filters.region, filters.district, filters.min_price, filters.max_price]);

  const fetchWorkers = async () => {
    if (!selectedJob) return;
    setLoadingWorkers(true);
    try {
      const params = new URLSearchParams();
      if (selectedSection) params.append("section", selectedSection.toString());
      if (selectedJob) params.append("job", selectedJob.toString());
      if (filters.region) params.append("region", filters.region);
      if (filters.district) params.append("district", filters.district);
      if (filters.min_price) params.append("min_price", filters.min_price);
      if (filters.max_price) params.append("max_price", filters.max_price);

      const { data } = await api.get(`/workers/?${params.toString()}`);
      // API returns paginated data: { count, next, previous, results: [...] }
      setWorkers(data.results || data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingWorkers(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 animate-in fade-in duration-500">
      {!selectedSection && (
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-slate-900">Kategoriyalar</h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sections.map(section => (
              <button
                key={section.id}
                onClick={() => setSelectedSection(section.id)}
                className="flex h-32 items-center justify-center rounded-xl border border-slate-200 bg-white p-6 text-xl font-semibold text-slate-700 shadow-sm transition-all hover:border-indigo-500 hover:text-indigo-600 hover:shadow-md"
              >
                {section.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedSection && !selectedJob && (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setSelectedSection(null)} className="text-sm font-medium text-slate-500 hover:text-indigo-600">← Orqaga</button>
            <h1 className="text-2xl font-bold text-slate-900">{sections.find(s => s.id === selectedSection)?.name}</h1>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {jobs.map(job => (
              <button
                key={job.id}
                onClick={() => setSelectedJob(job.id)}
                className="flex h-20 items-center justify-center rounded-lg border border-slate-200 bg-white p-4 text-center text-sm font-medium text-slate-700 shadow-sm transition-all hover:border-indigo-500 hover:text-indigo-600"
              >
                {job.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedJob && (
        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="w-full md:w-64 shrink-0 space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm h-fit sticky top-20">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Filtrlar</h2>
              <button 
                onClick={() => {
                  setSelectedJob(null);
                  setSelectedSection(null);
                  setFilters({ region: "", district: "", min_price: "", max_price: "" });
                }}
                className="text-xs text-slate-500 hover:text-indigo-600"
              >
                Tozalash
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Viloyat</label>
                <select 
                  value={filters.region} 
                  onChange={e => setFilters(prev => ({ ...prev, region: e.target.value, district: "" }))}
                  className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                >
                  <option value="">Barchasi</option>
                  {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Tuman</label>
                <select 
                  value={filters.district} 
                  onChange={e => setFilters(prev => ({ ...prev, district: e.target.value }))}
                  disabled={!filters.region}
                  className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600 disabled:opacity-50"
                >
                  <option value="">Barchasi</option>
                  {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500">Narx (so'm)</label>
                <div className="flex items-center gap-2">
                  <Input type="number" placeholder="Dan" value={filters.min_price} onChange={e => setFilters(prev => ({ ...prev, min_price: e.target.value }))} className="h-8" />
                  <span className="text-slate-400">-</span>
                  <Input type="number" placeholder="Gacha" value={filters.max_price} onChange={e => setFilters(prev => ({ ...prev, max_price: e.target.value }))} className="h-8" />
                </div>
              </div>
            </div>
          </aside>

          {/* Worker List */}
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
              <button onClick={() => setSelectedJob(null)} className="text-sm font-medium text-slate-500 hover:text-indigo-600">← Orqaga</button>
              <h1 className="text-xl font-bold text-slate-900">{jobs.find(j => j.id === selectedJob)?.name} ustalari</h1>
            </div>

            {loadingWorkers ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
              </div>
            ) : workers.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {workers.map(worker => (
                  <WorkerCard key={worker.id} worker={worker} />
                ))}
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50">
                <p className="text-slate-500">Ushbu yo'nalishda ustalar topilmadi.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
