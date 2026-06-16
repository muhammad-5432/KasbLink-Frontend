import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import api from '@/lib/api';

interface OnboardingStatus {
  step: 'done' | 'phone' | 'role_select' | 'customer_info' | 'worker_info';
}

export function useAuth() {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userRole, setUserRole] = useState<'worker' | 'customer' | null>(null);

  useEffect(() => {
    const checkAuthAndOnboarding = async () => {
      const token = localStorage.getItem('access_token');
      const role = localStorage.getItem('user_role') as 'worker' | 'customer' | null;
      
      if (!token) {
        setIsAuthenticated(false);
        setIsLoading(false);
        // Do not redirect if on a public page
        const publicPages = ['/login', '/register', '/'];
        const isWorkerProfile = pathname?.startsWith('/workers/') && pathname !== '/workers/me';
        if (!publicPages.includes(pathname || '') && !isWorkerProfile) {
          router.push('/login');
        }
        return;
      }

      setIsAuthenticated(true);
      setUserRole(role);

      try {
        const { data } = await api.get<OnboardingStatus>('/onboarding/status/');
        if (data.step !== 'done') {
          const expectedPath = `/onboarding/${data.step === 'role_select' ? 'role' : data.step === 'customer_info' ? 'customer' : data.step === 'worker_info' ? 'worker' : 'phone'}`;
          if (pathname !== expectedPath) {
            router.push(expectedPath);
          }
        } else {
          // If onboarding is done and user is on an onboarding page, redirect to home or profile
          if (pathname?.startsWith('/onboarding')) {
            router.push(role === 'worker' ? '/profile' : '/');
          }
        }
      } catch (error) {
        console.error('Failed to fetch onboarding status', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthAndOnboarding();
  }, [pathname, router]);

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_role');
    setIsAuthenticated(false);
    router.push('/login');
  };

  return { isAuthenticated, isLoading, userRole, logout };
}
