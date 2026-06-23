'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useStore } from '@/lib/store';
import { CheckCircle2, Loader2, Sparkles, UserPlus, Eye, EyeOff } from 'lucide-react';

export function LoginForm() {
  const router = useRouter();
  const { login, setSessionUser } = useStore();
  
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (isRegisterMode && password !== confirmPassword) {
      setError('كلمات المرور غير متطابقة!');
      return;
    }

    setIsLoading(true);

    try {
      if (isRegisterMode) {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username,
            password,
            name: fullName,
            phone,
          }),
        });
        const result = await response.json();
        
        if (response.ok && result.user) {
          setSessionUser(result.user);
          setIsSuccess(true);
          setTimeout(() => {
            window.location.href = '/dashboard/patient';
          }, 1500);
        } else {
          const messages: Record<string, string> = {
            DUPLICATE_USERNAME: 'اسم المستخدم موجود مسبقاً',
            DUPLICATE_PHONE: 'رقم الجوال موجود مسبقاً',
            WEAK_PASSWORD: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
            MISSING_FIELDS: 'يرجى تعبئة كل الحقول',
          };
          setError(messages[result.error] || 'تعذر إنشاء الحساب، تأكد من تشغيل SQL Server');
          setIsLoading(false);
        }
      } else {
        let user = login(username, password);

        if (!user) {
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
          });

          if (response.ok) {
            const result = await response.json();
            user = result.user;
            setSessionUser(user);
          }
        }

        if (user) {
          const routes: Record<string, string> = {
            admin: '/dashboard/admin',
            doctor: '/dashboard/doctor',
            secretary: '/dashboard/secretary',
            patient: '/dashboard/patient',
          };
          router.push(routes[user.role] || '/');
        } else {
          setError('بيانات الدخول غير صحيحة');
          setIsLoading(false);
        }
      }
    } catch (err) {
      setError('حدث خطأ غير متوقع');
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl shadow-xl border-t-4 border-primary">
        <div className="flex justify-center mb-4">
          <div className="p-4 bg-primary/10 rounded-full animate-bounce text-primary">
            <CheckCircle2 size={48} />
          </div>
        </div>
        <h2 className="text-2xl font-black text-slate-800">أهلاً بك يا {fullName}!</h2>
        <p className="text-slate-500 mt-2">جاري تجهيز لوحة التحكم الخاصة بك...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto overflow-hidden rounded-3xl bg-white shadow-2xl">
      <div className="bg-primary/5 pt-8 pb-6 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-3 shadow-lg text-white">
          {isRegisterMode ? <UserPlus size={28} /> : <Sparkles size={28} />}
        </div>
        <h1 className="text-2xl font-black text-slate-800">سمايل هاوس</h1>
        <p className="text-sm text-slate-500">{isRegisterMode ? 'فتح ملف مريض جديد' : 'مرحباً بك مجدداً'}</p>
      </div>

      <Card className="border-none shadow-none">
        <CardContent className="p-8 pt-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegisterMode && (
              <>
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-slate-600 mr-1">الاسم الكامل</label>
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-11 text-right bg-slate-50 border-slate-200 rounded-xl" required />
                </div>
                <div className="space-y-1 text-right">
                  <label className="text-xs font-bold text-slate-600 mr-1">رقم الجوال</label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 text-right bg-slate-50 border-slate-200 rounded-xl" required />
                </div>
              </>
            )}

            <div className="space-y-1 text-right">
              <label className="text-xs font-bold text-slate-600 mr-1">اسم المستخدم</label>
              <Input value={username} onChange={(e) => setUsername(e.target.value)} className="h-11 text-right bg-slate-50 border-slate-200 rounded-xl" required />
            </div>

            <div className="space-y-1 text-right">
              <label className="text-xs font-bold text-slate-600 mr-1">كلمة المرور</label>
              <div className="relative">
                <Input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 text-right pl-10 bg-slate-50 border-slate-200 rounded-xl" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-3 text-slate-400">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {isRegisterMode && (
              <div className="space-y-1 text-right">
                <label className="text-xs font-bold text-slate-600 mr-1">تأكيد كلمة المرور</label>
                <Input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="h-11 text-right bg-slate-50 border-slate-200 rounded-xl" required />
              </div>
            )}

            {error && <div className="p-2 rounded-lg bg-red-50 text-red-600 text-xs text-center font-bold">{error}</div>}

            <Button type="submit" disabled={isLoading} className="w-full h-11 text-base font-black bg-primary rounded-xl text-white">
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : (isRegisterMode ? 'إنشاء حساب ودخول' : 'دخول')}
            </Button>
          </form>

          <div className="text-center pt-6 border-t mt-4 border-slate-100">
            <button onClick={() => { setIsRegisterMode(!isRegisterMode); setError(''); }} className="text-sm text-slate-500 hover:text-primary transition-all">
              {isRegisterMode ? 'لديك حساب بالفعل؟ سجل دخولك' : 'ليس لديك حساب؟ إنشاء حساب مريض جديد'}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
