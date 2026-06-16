"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { JobPost } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";

export default function JobPostsPage() {
  const { userRole } = useAuth();
  const [jobPosts, setJobPosts] = useState<JobPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const endpoint = userRole === 'worker' ? "/job-posts/" : "/job-posts/my/";
        const { data } = await api.get(endpoint);
        setJobPosts(data.results || data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (userRole) {
      fetchPosts();
    }
  }, [userRole]);

  if (loading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Ish e'lonlari</h1>
        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          {userRole === 'worker' ? "Barcha ish e'lonlari" : "Mening e'lonlarim"}
        </h1>
        {userRole === 'customer' && (
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 font-medium text-sm transition">
            E'lon qo'shish
          </button>
        )}
      </div>
      
      {jobPosts.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {jobPosts.map(post => (
            <div key={post.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition">
              <div className="flex justify-between items-start">
                <h2 className="text-lg font-bold text-slate-900">{post.title}</h2>
                <span className="text-xs text-slate-500">{new Date(post.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-sm text-slate-600 mt-2 line-clamp-2">{post.description}</p>
              
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/10">
                  {post.section_name} - {post.job_name}
                </span>
                <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                  {post.region_name}, {post.district_name}
                </span>
              </div>

              {userRole === 'worker' && post.user_phone && (
                <div className="mt-4 pt-4 border-t border-slate-100 text-sm">
                  <span className="text-slate-500 mr-2">Mijoz:</span>
                  <a href={`tel:${post.user_phone}`} className="font-medium text-indigo-600 hover:underline">{post.user_phone}</a>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50">
          <p className="text-slate-500">Ish e'lonlari topilmadi.</p>
        </div>
      )}
    </div>
  );
}
