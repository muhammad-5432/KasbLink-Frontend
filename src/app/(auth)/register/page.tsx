"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirm_password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const { data } = await api.post("/auth/register/", formData);
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);
      localStorage.setItem("user_role", data.role);
      
      router.push('/onboarding/status');
    } catch (err: any) {
      if (err.response?.data) {
        setErrors(err.response.data);
      } else {
        setErrors({ non_field_errors: "Xatolik yuz berdi" });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-white p-8 shadow-sm border border-slate-100 animate-in fade-in duration-500">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900">Ro'yxatdan o'tish</h2>
          <p className="mt-2 text-sm text-slate-600">Platformaga qo'shiling.</p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {errors.non_field_errors && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-500">{errors.non_field_errors}</div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Username</label>
              <Input type="text" name="username" required value={formData.username} onChange={handleChange} />
              {errors.username && <p className="mt-1 text-xs text-red-500">{errors.username}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <Input type="email" name="email" required value={formData.email} onChange={handleChange} />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Parol</label>
              <Input type="password" name="password" required value={formData.password} onChange={handleChange} />
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Parolni tasdiqlang</label>
              <Input type="password" name="confirm_password" required value={formData.confirm_password} onChange={handleChange} />
              {errors.confirm_password && <p className="mt-1 text-xs text-red-500">{errors.confirm_password}</p>}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Yuborilmoqda..." : "Ro'yxatdan o'tish"}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-600">
          Allaqachon akkauntingiz bormi?{" "}
          <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
            Kirish
          </Link>
        </p>
      </div>
    </div>
  );
}
