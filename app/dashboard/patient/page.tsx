'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useStore } from '@/lib/store';
import { 
  CalendarPlus, Calendar, FileText, LogOut, Sparkles, 
  Home, ShoppingBag, Phone, Bot, Clock, CheckCircle, XCircle
} from 'lucide-react';

export default function PatientDashboard() {
  const router = useRouter();
  const { currentUser, logout, appointments } = useStore();
  const [showAssistant, setShowAssistant] = useState(false);

  const patientAppointments = appointments.filter(
    (a) => a.patientId === currentUser?.id
  );

  const upcomingAppointments = patientAppointments.filter(
    (a) => a.status !== 'cancelled' && new Date(a.date) >= new Date()
  );

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="px-2 py-1 text-xs rounded-full bg-amber-100 text-amber-700">قيد الانتظار</span>;
      case 'confirmed':
        return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">مؤكد</span>;
      case 'completed':
        return <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">مكتمل</span>;
      case 'cancelled':
        return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">ملغي</span>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[oklch(0.97_0.02_85)] to-white">
      {/* Header */}
      <header className="bg-white border-b border-[oklch(0.85_0.1_85)] sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full gold-shine flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold gold-text">سمايل هاوس</h1>
                <p className="text-xs text-muted-foreground">مركز التجميل الطبي</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:block">
                أهلاً، {currentUser?.name}
              </span>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold gold-text mb-2">لوحة المريض</h2>
          <p className="text-muted-foreground">مرحباً بك في مركز سمايل هاوس للتجميل الطبي</p>
        </div>

        {/* Main Booking Button */}
        <div className="flex justify-center mb-8">
          <Link href="/dashboard/patient/book">
            <Button 
              size="lg"
              className="h-20 px-12 text-xl font-bold gold-shine hover:opacity-90 text-white shadow-lg hover:shadow-xl transition-all"
            >
              <CalendarPlus className="h-8 w-8 ml-3" />
              حجز موعد
            </Button>
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Link href="/dashboard/patient/appointments">
            <Card className="card-hover cursor-pointer border-[oklch(0.85_0.1_85)] hover:border-primary">
              <CardContent className="p-4 text-center">
                <Calendar className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="font-medium text-sm">مواعيدي</p>
                <p className="text-xs text-muted-foreground">{upcomingAppointments.length} موعد قادم</p>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/dashboard/patient/reports">
            <Card className="card-hover cursor-pointer border-[oklch(0.85_0.1_85)] hover:border-primary">
              <CardContent className="p-4 text-center">
                <FileText className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="font-medium text-sm">تقاريري الطبية</p>
                <p className="text-xs text-muted-foreground">عرض التقارير</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/products">
            <Card className="card-hover cursor-pointer border-[oklch(0.85_0.1_85)] hover:border-primary">
              <CardContent className="p-4 text-center">
                <ShoppingBag className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="font-medium text-sm">المنتجات</p>
                <p className="text-xs text-muted-foreground">تسوق الآن</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/contact">
            <Card className="card-hover cursor-pointer border-[oklch(0.85_0.1_85)] hover:border-primary">
              <CardContent className="p-4 text-center">
                <Phone className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="font-medium text-sm">تواصل معنا</p>
                <p className="text-xs text-muted-foreground">مساعدة ودعم</p>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Upcoming Appointments */}
        <Card className="border-[oklch(0.85_0.1_85)] mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-primary" />
              المواعيد القادمة
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                <p className="text-muted-foreground">لا توجد مواعيد قادمة</p>
                <Link href="/dashboard/patient/book">
                  <Button variant="link" className="text-primary">
                    احجز موعدك الأول
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.slice(0, 3).map((appointment) => (
                  <div 
                    key={appointment.id}
                    className="flex items-center justify-between p-4 rounded-xl bg-secondary/50 border border-[oklch(0.85_0.1_85)]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full gold-shine flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="font-medium">{appointment.serviceName}</p>
                        <p className="text-sm text-muted-foreground">
                          {appointment.doctorName} - {appointment.date} الساعة {appointment.time}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(appointment.status)}
                      {appointment.paymentStatus === 'unpaid' && (
                        <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">غير مدفوع</span>
                      )}
                    </div>
                  </div>
                ))}
                {upcomingAppointments.length > 3 && (
                  <Link href="/dashboard/patient/appointments">
                    <Button variant="link" className="w-full text-primary">
                      عرض جميع المواعيد ({upcomingAppointments.length})
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="flex justify-center gap-4">
          <Link href="/">
            <Button variant="outline" className="border-primary text-primary hover:bg-primary/10">
              <Home className="h-4 w-4 ml-2" />
              الصفحة الرئيسية
            </Button>
          </Link>
        </div>
      </main>

      {/* Smart Assistant Button */}
      <button
        onClick={() => setShowAssistant(!showAssistant)}
        className="fixed bottom-6 left-6 w-14 h-14 rounded-full gold-shine shadow-lg flex items-center justify-center hover:opacity-90 transition-all z-50"
      >
        <Bot className="h-6 w-6 text-white" />
      </button>

      {/* Smart Assistant Panel */}
      {showAssistant && (
        <div className="fixed bottom-24 left-6 w-80 bg-white rounded-2xl shadow-2xl border border-[oklch(0.85_0.1_85)] p-4 z-50">
          <div className="flex items-center gap-2 mb-4">
            <Bot className="h-5 w-5 text-primary" />
            <h3 className="font-bold gold-text">المساعد الذكي</h3>
          </div>
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">كيف يمكنني مساعدتك؟</p>
            <div className="space-y-2">
              <button 
                onClick={() => router.push('/dashboard/patient/book')}
                className="w-full p-2 text-right rounded-lg bg-secondary hover:bg-primary/10 transition-colors"
              >
                أريد حجز موعد جديد
              </button>
              <button 
                onClick={() => router.push('/dashboard/patient/appointments')}
                className="w-full p-2 text-right rounded-lg bg-secondary hover:bg-primary/10 transition-colors"
              >
                عرض مواعيدي
              </button>
              <button 
                onClick={() => router.push('/services')}
                className="w-full p-2 text-right rounded-lg bg-secondary hover:bg-primary/10 transition-colors"
              >
                ما هي الخدمات المتاحة؟
              </button>
              <button 
                onClick={() => router.push('/contact')}
                className="w-full p-2 text-right rounded-lg bg-secondary hover:bg-primary/10 transition-colors"
              >
                أحتاج للتواصل مع المركز
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
