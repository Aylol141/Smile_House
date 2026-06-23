'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useStore } from '@/lib/store';
import { Sparkles, Eye, EyeOff, CheckCircle } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { setSessionUser } = useStore();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError('كلمة المرور غير متطابقة');
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      setIsLoading(false);
      return;
    }

    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.name,
        phone: formData.phone,
        username: formData.username,
        password: formData.password,
      }),
    });

    const result = await response.json();

    if (response.ok && result.user) {
      setSessionUser(result.user);
      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard/patient');
      }, 1500);
    } else {
      const messages: Record<string, string> = {
        DUPLICATE_USERNAME: 'اسم المستخدم موجود مسبقاً',
        DUPLICATE_PHONE: 'رقم الهاتف موجود مسبقاً',
        WEAK_PASSWORD: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
        MISSING_FIELDS: 'يرجى تعبئة كل الحقول',
      };
      setError(messages[result.error] || 'تعذر إنشاء الحساب، تأكد من تشغيل SQL Server');
    }

    setIsLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-[oklch(0.97_0.02_85)] to-white p-4">
        <Card className="w-full max-w-md text-center p-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-10 w-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">تم إنشاء حسابك بنجاح!</h2>
          <p className="text-muted-foreground">جاري تحويلك للوحة التحكم...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-[oklch(0.97_0.02_85)] to-white p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full gold-shine mb-4">
            <Sparkles className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold gold-text mb-2">
            سمايل هاوس
          </h1>
          <p className="text-lg text-muted-foreground">
            إنشاء حساب مريض جديد
          </p>
        </div>

        <Card className="border-[oklch(0.85_0.1_85)] shadow-xl">
          <CardHeader className="text-center pb-4">
            <h2 className="text-xl font-semibold text-foreground">التسجيل</h2>
            <p className="text-sm text-muted-foreground">أدخل بياناتك لإنشاء حساب جديد</p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  الاسم الكامل
                </label>
                <Input
                  type="text"
                  placeholder="أدخل اسمك الكامل"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-12 border-[oklch(0.85_0.1_85)] focus:border-primary"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  رقم الهاتف
                </label>
                <Input
                  type="tel"
                  placeholder="09XXXXXXXX"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="h-12 border-[oklch(0.85_0.1_85)] focus:border-primary"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  اسم المستخدم
                </label>
                <Input
                  type="text"
                  placeholder="اختر اسم مستخدم"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="h-12 border-[oklch(0.85_0.1_85)] focus:border-primary"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  كلمة المرور
                </label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="أدخل كلمة المرور"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="h-12 border-[oklch(0.85_0.1_85)] focus:border-primary pe-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  تأكيد كلمة المرور
                </label>
                <Input
                  type="password"
                  placeholder="أعد إدخال كلمة المرور"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="h-12 border-[oklch(0.85_0.1_85)] focus:border-primary"
                  required
                />
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm text-center">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 text-lg font-semibold gold-shine hover:opacity-90 text-white"
              >
                {isLoading ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
              </Button>
            </form>

            {/* Login Link */}
            <div className="text-center pt-6 border-t mt-6">
              <p className="text-sm text-muted-foreground mb-2">
                لديك حساب بالفعل؟
              </p>
              <Link href="/login">
                <Button variant="outline" className="border-primary text-primary hover:bg-primary/10">
                  تسجيل الدخول
                </Button>
              </Link>
            </div>

            {/* Back to Home */}
            <div className="text-center mt-4">
              <Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                العودة للصفحة الرئيسية
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
