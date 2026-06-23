'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, ShoppingBag, Sparkles, UserCircle, LayoutDashboard, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { useStore } from '@/lib/store';
import { LoginForm } from '@/components/auth/login-form';

const navLinks = [
  { href: '/', label: 'الرئيسية' },
  { href: '/services', label: 'خدماتنا' },
  { href: '/products', label: 'المنتجات' },
  { href: '/booking', label: 'الحجز' },
  { href: '/contact', label: 'تواصل معنا' },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const cart = useStore((state) => state.cart);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  
  // إضافة الحالات من الستور لمراقبة تسجيل الدخول
  const isAdminLoggedIn = useStore((state) => state.isAdminLoggedIn);
  const logout = useStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    if (typeof window !== 'undefined') {
      localStorage.clear();
      window.location.href = '/'; // العودة للرئيسية النظيفة
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur" dir="rtl">
      <div className="flex h-16 items-center justify-between px-4 md:px-8 w-full max-w-7xl mx-auto">
        
        {/* 1. اللوغو */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary shadow-sm">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg md:text-xl font-bold text-slate-800 whitespace-nowrap">سمايل هاوس</span>
        </Link>

        {/* 2. الروابط */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-primary whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* 3. الأزرار */}
        <div className="flex items-center gap-2 md:gap-4 shrink-0">
          
          <Link href="/cart" className="relative">
            <Button variant="ghost" size="icon" className="text-slate-600 hover:bg-slate-50">
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-white font-bold border border-white">
                  {cartCount}
                </span>
              )}
            </Button>
          </Link>

          {/* تعديل منطق زر تسجيل الدخول/لوحة التحكم */}
          {isAdminLoggedIn ? (
            <div className="flex items-center gap-2">
              <Link href="/dashboard/admin">
                <Button variant="outline" className="hidden md:flex gap-2 border-primary text-primary rounded-full">
                  <LayoutDashboard className="h-4 w-4" />
                  لوحة التحكم
                </Button>
              </Link>
              <Button onClick={handleLogout} variant="ghost" size="icon" className="text-red-500">
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          ) : (
            <Dialog>
              <DialogTrigger asChild>
                <Button 
                  variant="outline" 
                  className="hidden md:flex items-center gap-2 border-primary/30 text-primary hover:bg-primary/5 font-bold h-9 px-4 rounded-full"
                >
                  <UserCircle className="h-4 w-4" />
                  <span>تسجيل الدخول</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="p-0 border-none bg-transparent shadow-none overflow-hidden max-w-[400px]">
                <LoginForm />
              </DialogContent>
            </Dialog>
          )}

          {/* منيو الموبايل */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon" className="text-slate-600">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] p-6">
              <div className="flex flex-col gap-5 mt-8 text-right" dir="rtl">
                {isAdminLoggedIn ? (
                  <>
                    <Link href="/dashboard/admin" onClick={() => setIsOpen(false)}>
                       <Button className="w-full bg-primary text-white mb-2">لوحة التحكم</Button>
                    </Link>
                    <Button onClick={handleLogout} variant="outline" className="w-full text-red-500 border-red-200">خروج</Button>
                  </>
                ) : (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="w-full justify-start gap-3 bg-primary text-white font-bold rounded-xl py-6 px-4">
                        <UserCircle className="h-5 w-5" />
                        تسجيل الدخول
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="p-0 border-none bg-transparent">
                      <LoginForm />
                    </DialogContent>
                  </Dialog>
                )}
                
                <div className="h-[1px] bg-slate-100 w-full my-2" />
                
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="text-base font-semibold text-slate-700 hover:text-primary transition-colors pr-2"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>

      </div>
    </header>
  );
}