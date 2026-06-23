'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Calendar,
  Package,
  Sparkles,
  MessageSquare,
  ShoppingCart,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

const navItems = [
  { href: '/dashboard/admin', label: 'لوحة التحكم', icon: LayoutDashboard },
  { href: '/dashboard/admin/bookings', label: 'الحجوزات', icon: Calendar },
  { href: '/dashboard/admin/services', label: 'الخدمات', icon: Sparkles },
  { href: '/dashboard/admin/products', label: 'المنتجات', icon: Package },
  { href: '/dashboard/admin/orders', label: 'الطلبات', icon: ShoppingCart },
  { href: '/dashboard/admin/messages', label: 'الرسائل', icon: MessageSquare },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  
  const isAdminLoggedIn = useStore((state) => state.isAdminLoggedIn);
  const logout = useStore((state) => state.logout);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isAdminLoggedIn) {
      // إذا لم يكن آدمن، نرجعه للرئيسية فوراً
      window.location.replace('/');
    }
  }, [isAdminLoggedIn, mounted]);

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!isAdminLoggedIn) return null;

  // --- دالة تسجيل الخروج المحسنة ---
  const handleLogout = () => {
    // 1. تصفير الستور
    logout(); 
    
    if (typeof window !== 'undefined') {
      // 2. تنظيف شامل لكل مخلفات المتصفح
      localStorage.clear(); 
      sessionStorage.clear();
      
      // 3. استخدام replace لضمان العودة لـ localhost:3000 حصراً
      window.location.replace('/');
    }
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-50 bg-card border-b border-border p-4 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
          <Menu className="h-6 w-6" />
        </Button>
        <span className="font-bold text-primary">لوحة التحكم</span>
        <div className="w-10" />
      </header>

      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-foreground/50 z-50"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 right-0 h-full w-64 bg-card border-l border-border z-50 transform transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold">سمايل هاوس</span>
          </div>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-foreground'
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 right-0 left-0 p-4 border-t border-border bg-card">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-red-500 hover:bg-red-50 hover:text-red-600 font-bold"
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
            <span>تسجيل الخروج</span>
          </Button>
        </div>
      </aside>

      <main className="lg:mr-64 min-h-screen p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}