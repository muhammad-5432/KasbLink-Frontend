"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login/", { login, password });
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);
      localStorage.setItem("user_role", data.role);
      
      router.push(data.is_onboarded ? (data.role === 'worker' ? '/profile' : '/') : '/onboarding/status');
    } catch (err: any) {
      setError(err.response?.data?.detail || "Tizimga kirishda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-white p-8 shadow-sm border border-slate-100 animate-in fade-in duration-500">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900">Tizimga kirish</h2>
          <p className="mt-2 text-sm text-slate-600">Xush kelibsiz! Ma'lumotlaringizni kiriting.</p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-500">{error}</div>}
          
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Username yoki Email</label>
              <Input
                type="text"
                required
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="misol@gmail.com yoki user123"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Parol</label>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Kirilmoqda..." : "Kirish"}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-600">
          Akkauntingiz yo'qmi?{" "}
          <Link href="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
            Ro'yxatdan o'tish
          </Link>
        </p>
      </div>
    </div>
  );
}
