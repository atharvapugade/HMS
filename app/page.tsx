'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useHmsStore } from '@/lib/store/hmsStore';

export default function HomePage() {
  const router = useRouter();
  const isAuthenticated = useHmsStore((s) => s.isAuthenticated);

  useEffect(() => {
    router.replace(isAuthenticated ? '/dashboard' : '/login');
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] text-sm text-[#64748B]">
      Loading Stirox HMS...
    </div>
  );
}
