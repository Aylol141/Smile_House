'use client';

import { useState } from 'react';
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
  ArrowRight, Calendar, Clock, User, Phone, FileText,
  CheckCircle, AlertCircle
} from 'lucide-react';
import type { Appointment } from '@/lib/types';

export default function DoctorTodayAppointmentsPage() {
  const { currentUser, appointments, doctors, addDoctorReport, addPatientReport } = useStore();
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [reportText, setReportText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const doctorData = doctors.find((d) => d.phone === currentUser?.phone);
  const today = new Date().toISOString().split('T')[0];
  
  const todayAppointments = appointments
    .filter((a) => doctorData && a.doctorId === doctorData.id && a.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  const handleAddReport = async () => {
    if (!selectedAppointment || !reportText.trim()) return;

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 500));

    addDoctorReport(selectedAppointment.id, reportText);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[oklch(0.97_0.02_85)] to-white">
      <header className="bg-white border-b border-[oklch(0.85_0.1_85)] sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard/doctor" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <ArrowRight className="h-5 w-5" />
              <span>العودة</span>
            </Link>
            <h1 className="font-bold gold-text">مواعيد اليوم</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="text-center mb-6">
          <p className="text-muted-foreground flex items-center justify-center gap-2">
            <Calendar className="h-5 w-5" />
            {new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {todayAppointments.length === 0 ? (
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardContent className="py-12 text-center">
              <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-medium text-muted-foreground">لا توجد مواعيد لهذا اليوم</h3>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {todayAppointments.map((appointment, index) => (
              <Card key={appointment.id} className="border-[oklch(0.85_0.1_85)]">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        appointment.status === 'completed' 
                          ? 'bg-green-100' 
                          : 'gold-shine'
                      }`}>
                        {appointment.status === 'completed' ? (
                          <CheckCircle className="h-6 w-6 text-green-600" />
                        ) : (
                          <span className="text-white font-bold">{index + 1}</span>
                        )}
                      </div>
                      <span className="text-lg font-bold mt-2">{appointment.time}</span>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-bold text-lg">{appointment.patientName}</h4>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {appointment.patientPhone}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          appointment.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : appointment.status === 'confirmed'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-amber-100 text-amber-700'
                        }`}>
                          {appointment.status === 'completed' ? 'مكتمل' : appointment.status === 'confirmed' ? 'مؤكد' : 'في الانتظار'}
                        </span>
                      </div>
                      
                      <p className="text-sm font-medium mb-2">{appointment.serviceName}</p>
                      
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          appointment.paymentStatus === 'paid' 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {appointment.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                        </span>
                      </div>

                      {appointment.doctorReport && (
                        <div className="mt-3 p-3 rounded-lg bg-secondary/50 border">
                          <p className="text-xs text-muted-foreground mb-1">التقرير:</p>
                          <p className="text-sm">{appointment.doctorReport}</p>
                        </div>
                      )}

                      <div className="mt-3 flex gap-2">
                        {appointment.status !== 'completed' ? (
                          <Button
                            size="sm"
                            onClick={() => setSelectedAppointment(appointment)}
                            className="gold-shine text-white"
                          >
                            <FileText className="h-4 w-4 ml-2" />
                            إضافة تقرير
                          </Button>
                        ) : !appointment.doctorReport ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedAppointment(appointment)}
                          >
                            <FileText className="h-4 w-4 ml-2" />
                            إضافة تقرير
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Report Dialog */}
      <Dialog open={!!selectedAppointment} onOpenChange={() => {
        setSelectedAppointment(null);
        setReportText('');
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="gold-text">إضافة تقرير للمريض</DialogTitle>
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
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">التقرير الطبي</label>
              <Textarea
                placeholder="اكتب تقريرك عن حالة المريض..."
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                className="min-h-32"
              />
            </div>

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
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
