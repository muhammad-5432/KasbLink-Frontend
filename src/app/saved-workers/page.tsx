"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { SavedWorker } from "@/lib/types";
import { WorkerCard } from "@/components/WorkerCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function SavedWorkersPage() {
  const [savedWorkers, setSavedWorkers] = useState<SavedWorker[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSaved = async () => {
    try {
      const { data } = await api.get<SavedWorker[]>("/saved-workers/");
      // Assuming pagination isn't strictly enforced for saved workers list endpoint or it returns an array
      setSavedWorkers(Array.isArray(data) ? data : (data as any).results || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const removeSaved = async (id: number) => {
    try {
      await api.delete(`/saved-workers/${id}/`);
      setSavedWorkers(prev => prev.filter(w => w.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Saqlangan ustalar</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 animate-in fade-in duration-500">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Saqlangan ustalar</h1>
      
      {savedWorkers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedWorkers.map(item => (
            <div key={item.id} className="relative group">
              <WorkerCard worker={item.worker_detail} />
              <Button 
                variant="destructive" 
                size="sm" 
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-20"
                onClick={(e) => { e.preventDefault(); removeSaved(item.id); }}
              >
                O'chirish
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50">
          <p className="text-slate-500">Hech qanday usta saqlanmagan.</p>
        </div>
      )}
    </div>
  );
}
