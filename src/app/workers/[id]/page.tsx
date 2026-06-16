"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { Worker, Review } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Phone, Star, MapPin, Calendar, Clock, User as UserIcon } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/input";

export default function WorkerProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const { userRole, isAuthenticated } = useAuth();
  
  const [worker, setWorker] = useState<Worker | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [reviewRating, setReviewRating] = useState<number>(0);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    if (!id) return;
    api.get<Worker>(`/workers/${id}/`)
      .then(res => setWorker(res.data))
      .catch(() => router.push("/"))
      .finally(() => setLoading(false));
  }, [id, router]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewRating < 1 || reviewRating > 5) {
      setReviewError("1 dan 5 gacha baho bering");
      return;
    }
    setReviewError("");
    setSubmittingReview(true);
    
    try {
      const { data } = await api.post<Review>(`/workers/${id}/reviews/`, {
        rating: reviewRating,
        comment: reviewComment
      });
      setWorker(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          reviews: [...(prev.reviews || []), data],
          review_count: prev.review_count + 1
        };
      });
      setReviewRating(0);
      setReviewComment("");
    } catch (err: any) {
      setReviewError(err.response?.data?.non_field_errors?.[0] || "Xatolik yuz berdi");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-6">
        <div className="flex gap-6">
          <Skeleton className="h-32 w-32 rounded-full" />
          <div className="flex-1 space-y-3 pt-4">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  if (!worker) return null;

  // Group services by section -> job
  const servicesGrouped: Record<string, Record<string, typeof worker.services>> = {};
  worker.services?.forEach(srv => {
    if (!servicesGrouped[srv.section_name]) servicesGrouped[srv.section_name] = {};
    if (!servicesGrouped[srv.section_name][srv.job_name]) servicesGrouped[srv.section_name][srv.job_name] = [];
    servicesGrouped[srv.section_name][srv.job_name]!.push(srv);
  });

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl animate-in fade-in duration-500">
      {/* Top Profile Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:p-8 relative overflow-hidden">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
          <div className="h-32 w-32 shrink-0 overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-md">
            {worker.profile_image ? (
              <img src={worker.profile_image} alt={worker.full_name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400 text-4xl"><UserIcon size={48} /></div>
            )}
          </div>
          
          <div className="flex-1 space-y-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{worker.full_name}</h1>
              <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
                <div className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {worker.region?.name}, {worker.district?.name}</div>
                <div className="flex items-center gap-1"><Calendar className="h-4 w-4" /> Tajriba: {worker.experience_years}</div>
                {worker.created_at && <div className="flex items-center gap-1"><Clock className="h-4 w-4" /> A'zo: {worker.created_at}</div>}
              </div>
            </div>
            
            {worker.avg_rating && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-amber-500 bg-amber-50 px-3 py-1 rounded-full font-medium">
                  <Star className="h-4 w-4 fill-current" />
                  <span>{worker.avg_rating} / 5</span>
                </div>
                <span className="text-sm text-slate-500">({worker.review_count} sharh)</span>
              </div>
            )}
            
            {worker.bio && (
              <p className="text-slate-700 leading-relaxed max-w-3xl">{worker.bio}</p>
            )}
            
            {worker.is_available && worker.phone && (
              <div className="pt-2">
                <a href={`tel:${worker.phone}`} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 shadow-sm">
                  <Phone className="h-5 w-5" />
                  {worker.phone}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          {/* Services */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Xizmatlar va narxlar</h2>
            <div className="space-y-6">
              {Object.entries(servicesGrouped).map(([sectionName, jobsMap]) => (
                <div key={sectionName} className="space-y-4">
                  <h3 className="font-semibold text-indigo-700 border-b border-slate-100 pb-2">{sectionName}</h3>
                  {Object.entries(jobsMap).map(([jobName, srvs]) => (
                    <div key={jobName} className="ml-4 space-y-2">
                      <h4 className="font-medium text-slate-800">{jobName}</h4>
                      <ul className="space-y-1 ml-4">
                        {srvs?.map(srv => (
                          <li key={srv.id} className="flex justify-between text-sm text-slate-600">
                            <span>{srv.service_name}</span>
                            <span className="font-medium text-slate-900">{srv.price.toLocaleString()} so'm</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Portfolio */}
          {worker.portfolio && worker.portfolio.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-6">Portfolio</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {worker.portfolio.map(media => (
                  <div key={media.id} className="aspect-square rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                    <img src={media.file_url} alt="Portfolio item" className="h-full w-full object-cover transition-transform hover:scale-105" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          {/* Reviews */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Sharhlar</h2>
            
            {isAuthenticated && userRole === 'customer' && (
              <form onSubmit={submitReview} className="mb-8 space-y-4 rounded-lg bg-slate-50 p-4 border border-slate-100">
                <h3 className="font-medium text-slate-800">Sharh qoldirish</h3>
                {reviewError && <div className="text-sm text-red-500">{reviewError}</div>}
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(val => (
                    <button key={val} type="button" onClick={() => setReviewRating(val)} className="text-2xl transition hover:scale-110 focus:outline-none">
                      <Star className={`h-6 w-6 ${reviewRating >= val ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
                    </button>
                  ))}
                </div>
                <Input type="text" placeholder="Izoh (ixtiyoriy)" value={reviewComment} onChange={e => setReviewComment(e.target.value)} className="bg-white" />
                <Button type="submit" disabled={submittingReview} size="sm">Yuborish</Button>
              </form>
            )}
            
            <div className="space-y-4">
              {worker.reviews && worker.reviews.length > 0 ? (
                worker.reviews.map(review => (
                  <div key={review.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-slate-800">{review.username}</span>
                      <div className="flex items-center text-amber-500 text-xs">
                        <Star className="h-3 w-3 fill-current mr-1" />
                        {review.rating}
                      </div>
                    </div>
                    {review.comment && <p className="text-sm text-slate-600 mt-1">{review.comment}</p>}
                    <span className="text-xs text-slate-400 block mt-2">{new Date(review.created_at).toLocaleDateString()}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 text-center py-4">Hali sharhlar yo'q</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
