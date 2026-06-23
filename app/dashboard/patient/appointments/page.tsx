'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useStore } from '@/lib/store';
import { ArrowRight, Calendar, CalendarPlus, Clock, User, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function PatientAppointmentsPage() {
  const { currentUser, appointments, updateAppointmentStatus } = useStore();

  const patientAppointments = appointments
    .filter((a) => a.patientId === currentUser?.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const upcomingAppointments = patientAppointments.filter(
    (a) => a.status !== 'cancelled' && new Date(a.date) >= new Date()
  );
  
  const pastAppointments = patientAppointments.filter(
    (a) => a.status === 'completed' || a.status === 'cancelled' || new Date(a.date) < new Date()
  );

  const handleCancel = (id: string) => {
    if (confirm('هل تريدين إلغاء هذا الحجز؟')) {
      updateAppointmentStatus(id, 'cancelled');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <AlertCircle className="h-5 w-5 text-amber-500" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-blue-500" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'مؤكد';
      case 'pending':
        return 'قيد الانتظار';
      case 'completed':
        return 'مكتمل';
      case 'cancelled':
        return 'ملغي';
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[oklch(0.97_0.02_85)] to-white">
      {/* Header */}
      <header className="bg-white border-b border-[oklch(0.85_0.1_85)] sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard/patient" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <ArrowRight className="h-5 w-5" />
              <span>العودة</span>
            </Link>
            <h1 className="font-bold gold-text">مواعيدي</h1>
            <Link href="/dashboard/patient/book">
              <Button size="sm" className="gold-shine text-white">
                <CalendarPlus className="h-4 w-4 ml-2" />
                موعد جديد
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Upcoming Appointments */}
        <Card className="border-[oklch(0.85_0.1_85)] mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              المواعيد القادمة
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                <p className="text-muted-foreground">لا توجد مواعيد قادمة</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.map((appointment) => (
                  <div 
                    key={appointment.id}
                    className="p-4 rounded-xl bg-secondary/50 border border-[oklch(0.85_0.1_85)]"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{appointment.serviceName}</h4>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <User className="h-4 w-4" />
                          {appointment.doctorName}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        {getStatusIcon(appointment.status)}
                        <span>{getStatusText(appointment.status)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {appointment.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {appointment.time}
                      </span>
                    </div>
                    <div className="mt-3 pt-3 border-t flex items-center justify-between">
                      <span className={`text-sm px-2 py-1 rounded-full ${
                        appointment.paymentStatus === 'paid' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {appointment.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {appointment.paymentMethod === 'electronic' ? 'دفع إلكتروني' : 'دفع نقدي'}
                      </span>
                    </div>
                    {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
                      <div className="mt-3 flex justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-300 text-red-600 hover:bg-red-50"
                          onClick={() => handleCancel(appointment.id)}
                        >
                          إلغاء الحجز
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Past Appointments */}
        {pastAppointments.length > 0 && (
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle className="h-5 w-5" />
                المواعيد السابقة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pastAppointments.map((appointment) => (
                  <div 
                    key={appointment.id}
                    className="p-4 rounded-xl bg-muted/50 border border-border"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium text-muted-foreground">{appointment.serviceName}</h4>
                        <p className="text-sm text-muted-foreground">{appointment.doctorName}</p>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        {getStatusIcon(appointment.status)}
                        <span>{getStatusText(appointment.status)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{appointment.date}</span>
                      <span>{appointment.time}</span>
                    </div>
                    {appointment.doctorReport && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs text-muted-foreground mb-1">تقرير الطبيب:</p>
                        <p className="text-sm">{appointment.doctorReport}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
