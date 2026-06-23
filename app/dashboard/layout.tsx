'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser } = useStore();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // ننتظر ثانية واحدة للتأكد من تحميل البيانات من الـ LocalStorage
    const timer = setTimeout(() => {
      if (!currentUser) {
        router.replace('/'); 
      } else {
        // التحقق من أن المستخدم في لوحة التحكم الصحيحة لرتبته
        const segments = pathname.split('/');
        const currentRoleInPath = segments[2]; // admin, doctor, secretary

        if (currentRoleInPath && currentRoleInPath !== currentUser.role) {
          router.replace(`/dashboard/${currentUser.role}`);
        }
        setIsReady(true);
      }
    }, 500); // تأخير بسيط لمنع التوجيه الخاطئ أثناء تحميل الحالة

    return () => clearTimeout(timer);
  }, [currentUser, pathname, router]);

  // لا تعرض أي شيء حتى نتأكد من حالة المستخدم تماماً
  if (!currentUser || !isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground font-bold">جاري التحقق من الصلاحيات...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}