"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

export default function StatusPage() {
  const router = useRouter();

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const { data } = await api.get("/onboarding/status/");
        if (data.step === "done") {
          const role = localStorage.getItem("user_role");
          router.push(role === "worker" ? "/profile" : "/");
        } else {
          const paths: Record<string, string> = {
            phone: "/onboarding/phone",
            role_select: "/onboarding/role",
            customer_info: "/onboarding/customer",
            worker_info: "/onboarding/worker",
          };
          router.push(paths[data.step] || "/login");
        }
      } catch (err) {
        router.push("/login");
      }
    };
    checkStatus();
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
      <div className="space-y-4 text-center">
        <Skeleton className="h-12 w-12 rounded-full mx-auto" />
        <h2 className="text-xl font-medium text-slate-700">Holat tekshirilmoqda...</h2>
      </div>
    </div>
  );
}
