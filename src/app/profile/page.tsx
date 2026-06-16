"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { User, Worker } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";

export default function ProfilePage() {
  const { userRole } = useAuth();
  const [worker, setWorker] = useState<Worker | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userRole === "worker") {
      api.get<Worker>("/workers/me/")
        .then(res => setWorker(res.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    } else if (userRole === "customer") {
      // API doesn't have /users/me/ endpoint for customer, only worker has /workers/me/
      // Wait, there's no endpoint for customer own profile in the backend spec?
      // Wait, let's fetch customer's saved workers or just rely on the stored token details?
      // Actually, we can fetch from a generic endpoint, but backend has `ClientPublicProfileView` at /clients/<int:pk>/ which requires knowing ID.
      // Wait, if no customer endpoint exists, I'll just show basic role info.
      setLoading(false);
    }
  }, [userRole]);

  if (loading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-6">
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  if (userRole === "customer") {
    return (
      <div className="container mx-auto p-4 md:p-8 animate-in fade-in duration-500">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Mijoz Profili</h1>
          <p className="text-slate-600">Siz tizimda Mijoz sifatida ro'yxatdan o'tgansiz.</p>
          <div className="mt-6 flex gap-4">
            <a href="/saved-workers" className="text-indigo-600 hover:underline">Saqlangan ustalar</a>
            <a href="/job-posts" className="text-indigo-600 hover:underline">Mening ish e'lonlarim</a>
          </div>
        </div>
      </div>
    );
  }

  if (!worker) return null;

  return (
    <div className="container mx-auto p-4 md:p-8 animate-in fade-in duration-500 max-w-4xl">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
        <div className="flex justify-between items-start">
          <div className="flex gap-6">
            <div className="h-24 w-24 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
              {worker.profile_image ? (
                <img src={worker.profile_image} alt={worker.full_name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-400 text-3xl">👤</div>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{worker.full_name}</h1>
              <p className="text-slate-500 mt-1">{worker.region?.name}, {worker.district?.name}</p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Online
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 border-t border-slate-100 pt-6">
          <h3 className="font-semibold text-slate-900 mb-2">Bio</h3>
          <p className="text-slate-600 text-sm leading-relaxed">{worker.bio || "Ma'lumot yo'q"}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Xizmatlar</h2>
          <ul className="space-y-3">
            {worker.services?.map(srv => (
              <li key={srv.id} className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                <span className="text-slate-700">{srv.service_name}</span>
                <span className="font-medium text-slate-900">{srv.price.toLocaleString()} so'm</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Portfolio</h2>
          <div className="grid grid-cols-3 gap-3">
            {worker.portfolio?.map(media => (
              <div key={media.id} className="aspect-square rounded bg-slate-100 overflow-hidden border border-slate-200">
                <img src={media.file_url} alt="Portfolio" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
