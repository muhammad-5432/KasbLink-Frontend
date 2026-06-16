import Link from "next/link";
import { WorkerCard as WorkerCardType } from "@/lib/types";
import { Phone, Star } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import Image from "next/image";

export function WorkerCard({ worker }: { worker: WorkerCardType }) {
  const [showPhone, setShowPhone] = useState(false);

  return (
    <div className="group relative flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-indigo-100">
      <Link href={`/workers/${worker.id}`} className="absolute inset-0 z-0 rounded-xl" />
      
      <div className="relative z-10 flex gap-4">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-slate-100 border border-slate-200">
          {worker.profile_image ? (
            <img src={worker.profile_image} alt={worker.full_name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400 text-2xl">👤</div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <h3 className="truncate text-lg font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
              {worker.full_name}
            </h3>
            {worker.avg_rating && (
              <div className="flex items-center gap-1 text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full text-xs font-medium">
                <Star className="h-3 w-3 fill-current" />
                <span>{worker.avg_rating}</span>
              </div>
            )}
          </div>
          
          <p className="text-sm text-slate-500">
            {worker.region?.name}, {worker.district?.name}
          </p>
          
          <p className="mt-1 text-xs text-slate-400">
            Usta haqida batafsil ma'lumot uchun profiliga o'ting
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-5 flex-1">
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Xizmatlar</h4>
        <ul className="space-y-2">
          {worker.services?.slice(0, 3).map((srv, idx) => (
            <li key={idx} className="flex justify-between items-center text-sm border-b border-slate-50 pb-2 last:border-0 last:pb-0">
              <span className="truncate text-slate-700 pr-2">{srv.service_name}</span>
              <span className="shrink-0 font-medium text-slate-900">{srv.price.toLocaleString()} so'm</span>
            </li>
          ))}
          {(worker.services?.length || 0) > 3 && (
            <li className="text-xs text-indigo-600 font-medium mt-1">
              + yana {(worker.services?.length || 0) - 3} ta xizmat
            </li>
          )}
        </ul>
      </div>

      {worker.phone && (
        <div className="relative z-10 mt-5 pt-4 border-t border-slate-100">
          {showPhone ? (
            <div className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-50 py-2.5 font-medium text-slate-900">
              <Phone className="h-4 w-4 text-indigo-600" />
              <a href={`tel:${worker.phone}`} className="hover:underline">{worker.phone}</a>
            </div>
          ) : (
            <Button variant="outline" className="w-full" onClick={(e) => { e.preventDefault(); setShowPhone(true); }}>
              <Phone className="mr-2 h-4 w-4" /> Telefon raqamini ko'rish
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
