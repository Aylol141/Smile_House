'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useStore } from '@/lib/store';
import { 
  LogOut, Sparkles, Calendar, Users, FileText, Clock, 
  CheckCircle, User, Phone, AlertCircle
} from 'lucide-react';
import type { Appointment } from '@/lib/types';

export default function DoctorDashboard() {
  const router = useRouter();
  const { currentUser, logout, appointments, doctors, addDoctorReport, addPatientReport } = useStore();
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [reportText, setReportText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Find doctor data linked to current user
  const doctorData = doctors.find((d) => d.phone === currentUser?.phone);

  // Get doctor's appointments
  const doctorAppointments = appointments.filter(
    (a) => doctorData && a.doctorId === doctorData.id
  );

  // Get today's appointments
  const today = new Date().toISOString().split('T')[0];
  const todayAppointments = doctorAppointments.filter((a) => a.date === today);

  // Separate by status
  const pendingToday = todayAppointments.filter((a) => a.status === 'pending' || a.status === 'confirmed');
  const completedToday = todayAppointments.filter((a) => a.status === 'completed');

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handleAddReport = async () => {
    if (!selectedAppointment || !reportText.trim()) return;

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Add report to appointment
    addDoctorReport(selectedAppointment.id, reportText);

    // Also add to patient reports
    addPatientReport({
      appointmentId: selectedAppointment.id,
      patientId: selectedAppointment.patientId,
      patientName: selectedAppointment.patientName,
      doctorId: selectedAppointment.doctorId,
      doctorName: selectedAppointment.doctorName,
      serviceName: selectedAppointment.serviceName,
      report: reportText,
      date: selectedAppointment.date,
    });

    setIsSubmitting(false);
    setSelectedAppointment(null);
    setReportText('');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="px-2 py-1 text-xs rounded-full bg-amber-100 text-amber-700">قيد الانتظار</span>;
      case 'confirmed':
        return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">مؤكد</span>;
      case 'completed':
        return <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">مكتمل</span>;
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
                <p className="text-xs text-muted-foreground">لوحة الطبيب</p>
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
          <h2 className="text-3xl font-bold gold-text mb-2">لوحة الطبيب</h2>
          <p className="text-muted-foreground">مرحباً {doctorData?.name || currentUser?.name}</p>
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
              <p className="text-2xl font-bold">{pendingToday.length}</p>
              <p className="text-xs text-muted-foreground">في الانتظار</p>
            </CardContent>
          </Card>
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">{completedToday.length}</p>
              <p className="text-xs text-muted-foreground">مكتملة</p>
            </CardContent>
          </Card>
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardContent className="p-4 text-center">
              <Users className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <p className="text-2xl font-bold">{doctorAppointments.length}</p>
              <p className="text-xs text-muted-foreground">إجمالي المواعيد</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Link href="/dashboard/doctor/today">
            <Card className="card-hover cursor-pointer border-[oklch(0.85_0.1_85)] hover:border-primary h-full">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full gold-shine flex items-center justify-center">
                  <Calendar className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">مواعيد اليوم</h3>
                  <p className="text-sm text-muted-foreground">{todayAppointments.length} موعد</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/dashboard/doctor/patients">
            <Card className="card-hover cursor-pointer border-[oklch(0.85_0.1_85)] hover:border-primary h-full">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">سجلات المرضى</h3>
                  <p className="text-sm text-muted-foreground">عرض جميع السجلات</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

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
                {todayAppointments.map((appointment) => (
                  <div 
                    key={appointment.id}
                    className="p-4 rounded-xl bg-secondary/50 border border-[oklch(0.85_0.1_85)]"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-medium">{appointment.patientName}</h4>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {appointment.patientPhone}
                          </p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-primary">{appointment.time}</p>
                        {getStatusBadge(appointment.status)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{appointment.serviceName}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            appointment.paymentStatus === 'paid' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {appointment.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                          </span>
                        </div>
                      </div>
                      {appointment.status !== 'completed' && (
                        <Button
                          size="sm"
                          onClick={() => setSelectedAppointment(appointment)}
                          className="gold-shine text-white"
                        >
                          <FileText className="h-4 w-4 ml-2" />
                          إضافة تقرير
                        </Button>
                      )}
                      {appointment.status === 'completed' && appointment.doctorReport && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedAppointment(appointment);
                            setReportText(appointment.doctorReport || '');
                          }}
                        >
                          عرض التقرير
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Report Dialog */}
      <Dialog open={!!selectedAppointment} onOpenChange={() => {
        setSelectedAppointment(null);
        setReportText('');
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="gold-text">
              {selectedAppointment?.status === 'completed' ? 'تقرير المريض' : 'إضافة تقرير للمريض'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-secondary/50">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">المريض:</span>
                  <p className="font-medium">{selectedAppointment?.patientName}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">الخدمة:</span>
                  <p className="font-medium">{selectedAppointment?.serviceName}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">التاريخ:</span>
                  <p className="font-medium">{selectedAppointment?.date}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">الوقت:</span>
                  <p className="font-medium">{selectedAppointment?.time}</p>
                </div>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">التقرير الطبي</label>
              <Textarea
                placeholder="اكتب تقريرك عن حالة المريض..."
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                className="min-h-32"
                disabled={selectedAppointment?.status === 'completed'}
              />
            </div>

            {selectedAppointment?.status !== 'completed' && (
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => {
                  setSelectedAppointment(null);
                  setReportText('');
                }}>
                  إلغاء
                </Button>
                <Button
                  onClick={handleAddReport}
                  disabled={!reportText.trim() || isSubmitting}
                  className="gold-shine text-white"
                >
                  {isSubmitting ? 'جاري الحفظ...' : 'حفظ التقرير'}
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
