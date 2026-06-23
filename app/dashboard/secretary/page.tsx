'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useStore } from '@/lib/store';
import { 
  LogOut, Sparkles, CalendarPlus, Calendar, Users, Clock,
  UserCheck, CreditCard, AlertCircle, CheckCircle, RotateCcw
} from 'lucide-react';

export default function SecretaryDashboard() {
  const router = useRouter();
  const { currentUser, logout, appointments, doctors, users } = useStore();

  const today = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter((a) => a.date === today);
  const pendingAppointments = appointments.filter((a) => a.status === 'pending');
  const unpaidAppointments = appointments.filter((a) => a.paymentStatus === 'unpaid' && a.status !== 'cancelled');
  
  // Follow-up appointments (returning patients)
  const followUpAppointments = useMemo(() => {
    const patientVisits = new Map<string, number>();
    appointments.forEach((a) => {
      const count = patientVisits.get(a.patientId) || 0;
      patientVisits.set(a.patientId, count + 1);
    });
    return appointments.filter((a) => (patientVisits.get(a.patientId) || 0) > 1 && new Date(a.date) >= new Date());
  }, [appointments]);

  const handleLogout = () => {
    logout();
    router.push('/');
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
                <p className="text-xs text-muted-foreground">لوحة السكرتارية</p>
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
          <h2 className="text-3xl font-bold gold-text mb-2">لوحة السكرتارية</h2>
          <p className="text-muted-foreground">إدارة المواعيد والمرضى</p>
        </div>

        {/* Follow-up Appointments Button */}
        <div className="mb-6">
          <Link href="/dashboard/secretary/followup">
            <Button className="w-full h-14 text-lg gold-shine text-white hover:opacity-90">
              <RotateCcw className="h-6 w-6 ml-3" />
              مواعيد المتابعة للمرضى
              {followUpAppointments.length > 0 && (
                <span className="mr-2 px-2 py-0.5 bg-white/20 rounded-full text-sm">
                  {followUpAppointments.length}
                </span>
              )}
            </Button>
          </Link>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardContent className="p-4 text-center">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{todayAppointments.length}</p>
              <p className="text-xs text-muted-foreground">مواعيد اليوم</p>
            </CardContent>
          </Card>
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardContent className="p-4 text-center">
              <Clock className="h-8 w-8 mx-auto mb-2 text-amber-500" />
              <p className="text-2xl font-bold">{pendingAppointments.length}</p>
              <p className="text-xs text-muted-foreground">في الانتظار</p>
            </CardContent>
          </Card>
          <Card className="border-[oklch(0.85_0.1_85)] border-red-200">
            <CardContent className="p-4 text-center">
              <CreditCard className="h-8 w-8 mx-auto mb-2 text-red-500" />
              <p className="text-2xl font-bold text-red-600">{unpaidAppointments.length}</p>
              <p className="text-xs text-red-600">غير مدفوع</p>
            </CardContent>
          </Card>
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardContent className="p-4 text-center">
              <Users className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <p className="text-2xl font-bold">{doctors.length}</p>
              <p className="text-xs text-muted-foreground">الأطباء</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <Link href="/dashboard/secretary/book">
            <Card className="card-hover cursor-pointer border-[oklch(0.85_0.1_85)] hover:border-primary h-full">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-14 h-14 rounded-full gold-shine flex items-center justify-center">
                  <CalendarPlus className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="font-bold">حجز موعد</h3>
                  <p className="text-sm text-muted-foreground">حجز موعد جديد للمريض</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/dashboard/secretary/patients">
            <Card className="card-hover cursor-pointer border-[oklch(0.85_0.1_85)] hover:border-primary h-full">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center">
                  <Users className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="font-bold">سجلات المرضى</h3>
                  <p className="text-sm text-muted-foreground">عرض جميع المرضى</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/dashboard/secretary/schedule">
            <Card className="card-hover cursor-pointer border-[oklch(0.85_0.1_85)] hover:border-primary h-full">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-green-500 flex items-center justify-center">
                  <Calendar className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="font-bold">جدول المواعيد</h3>
                  <p className="text-sm text-muted-foreground">عرض جميع المواعيد</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/dashboard/secretary/availability">
            <Card className="card-hover cursor-pointer border-[oklch(0.85_0.1_85)] hover:border-primary h-full">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-purple-500 flex items-center justify-center">
                  <UserCheck className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="font-bold">توفر الأطباء</h3>
                  <p className="text-sm text-muted-foreground">تعديل أوقات العمل</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Unpaid Appointments Alert */}
        {unpaidAppointments.length > 0 && (
          <Card className="border-red-200 bg-red-50 mb-8">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-red-700">
                <AlertCircle className="h-5 w-5" />
                مواعيد غير مدفوعة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {unpaidAppointments.slice(0, 5).map((appointment) => (
                  <div 
                    key={appointment.id}
                    className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-200"
                  >
                    <div>
                      <p className="font-medium">{appointment.patientName}</p>
                      <p className="text-sm text-muted-foreground">
                        {appointment.serviceName} - {appointment.date}
                      </p>
                    </div>
                    <span className="text-red-600 font-bold">غير مدفوع</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Today's Appointments */}
        <Card className="border-[oklch(0.85_0.1_85)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              مواعيد اليوم
            </CardTitle>
          </CardHeader>
          <CardContent>
            {todayAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                <p className="text-muted-foreground">لا توجد مواعيد لهذا اليوم</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayAppointments.slice(0, 5).map((appointment) => (
                  <div 
                    key={appointment.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 border border-[oklch(0.85_0.1_85)]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-primary">{appointment.time}</span>
                      <div>
                        <p className="font-medium">{appointment.patientName}</p>
                        <p className="text-sm text-muted-foreground">
                          {appointment.serviceName} - {appointment.doctorName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        appointment.paymentStatus === 'paid'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {appointment.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        appointment.status === 'confirmed'
                          ? 'bg-blue-100 text-blue-700'
                          : appointment.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-amber-100 text-amber-700'
                      }`}>
                        {appointment.status === 'confirmed' ? 'مؤكد' : appointment.status === 'completed' ? 'مكتمل' : 'انتظار'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
