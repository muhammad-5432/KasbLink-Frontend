"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

export function Header() {
  const { isAuthenticated, userRole, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold text-indigo-600">
          KasbLink
        </Link>
        
        <nav className="flex items-center gap-6">
          <Link href="/" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Ustalar</Link>
          
          {isAuthenticated && (
            <>
              {userRole === 'worker' ? (
                <Link href="/job-posts" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Ish e'lonlari</Link>
              ) : (
                <>
                  <Link href="/job-posts" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Mening e'lonlarim</Link>
                  <Link href="/saved-workers" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Saqlanganlar</Link>
                </>
              )}
              
              <Link href="/profile" className="text-sm font-medium text-slate-600 hover:text-indigo-600">Profil</Link>
              <button onClick={logout} className="text-sm font-medium text-slate-600 hover:text-red-600">Chiqish</button>
            </>
          )}
          
          {!isAuthenticated && (
            <div className="flex gap-3 ml-2 border-l border-slate-200 pl-4">
              <Link href="/login" className="text-sm font-medium text-slate-900 hover:text-indigo-600">Kirish</Link>
              <Link href="/register" className="text-sm font-medium text-indigo-600 hover:text-indigo-800">Ro'yxatdan o'tish</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
