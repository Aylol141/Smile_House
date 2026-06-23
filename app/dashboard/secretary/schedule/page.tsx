'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useStore } from '@/lib/store';
import { 
  ArrowRight, Calendar, ChevronLeft, ChevronRight, Clock, User,
  CheckCircle, XCircle, AlertCircle
} from 'lucide-react';

export default function SecretarySchedulePage() {
  const { appointments, updateAppointmentStatus, updateAppointmentPayment } = useStore();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const filteredAppointments = appointments
    .filter((a) => a.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const handleConfirm = (id: string) => {
    updateAppointmentStatus(id, 'confirmed');
  };

  const handleCancel = (id: string) => {
    updateAppointmentStatus(id, 'cancelled');
  };

  const handleMarkPaid = (id: string) => {
    updateAppointmentPayment(id, 'paid');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[oklch(0.97_0.02_85)] to-white">
      <header className="bg-white border-b border-[oklch(0.85_0.1_85)] sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard/secretary" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <ArrowRight className="h-5 w-5" />
              <span>العودة</span>
            </Link>
            <h1 className="font-bold gold-text">جدول المواعيد</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Date Navigation */}
        <div className="flex items-center justify-between mb-6 p-4 rounded-xl bg-white border border-[oklch(0.85_0.1_85)]">
          <Button variant="ghost" size="icon" onClick={() => changeDate(-1)}>
            <ChevronRight className="h-5 w-5" />
          </Button>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              {new Date(selectedDate).toLocaleDateString('ar-SA', { weekday: 'long' })}
            </p>
            <p className="text-xl font-bold">
              {new Date(selectedDate).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => changeDate(1)}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </div>

        {/* Today Button */}
        {selectedDate !== new Date().toISOString().split('T')[0] && (
          <div className="mb-4 text-center">
            <Button 
              variant="outline" 
              onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
              className="border-primary text-primary"
            >
              العودة لليوم
            </Button>
          </div>
        )}

        {/* Appointments */}
        {filteredAppointments.length === 0 ? (
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardContent className="py-12 text-center">
              <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-medium text-muted-foreground">لا توجد مواعيد في هذا اليوم</h3>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <Card key={appointment.id} className={`border-[oklch(0.85_0.1_85)] ${
                appointment.status === 'cancelled' ? 'opacity-60' : ''
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        appointment.status === 'completed' ? 'bg-green-100' :
                        appointment.status === 'cancelled' ? 'bg-red-100' :
                        appointment.status === 'confirmed' ? 'bg-blue-100' :
                        'gold-shine'
                      }`}>
                        {appointment.status === 'completed' ? (
                          <CheckCircle className="h-6 w-6 text-green-600" />
                        ) : appointment.status === 'cancelled' ? (
                          <XCircle className="h-6 w-6 text-red-600" />
                        ) : appointment.status === 'confirmed' ? (
                          <CheckCircle className="h-6 w-6 text-blue-600" />
                        ) : (
                          <Clock className="h-6 w-6 text-white" />
                        )}
                      </div>
                      <span className="text-lg font-bold mt-2">{appointment.time}</span>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-bold">{appointment.patientName}</h4>
                          <p className="text-sm text-muted-foreground">{appointment.patientPhone}</p>
                        </div>
                        <div className="flex gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            appointment.paymentStatus === 'paid'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {appointment.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm mb-3">
                        <span className="font-medium">{appointment.serviceName}</span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-muted-foreground">{appointment.doctorName}</span>
                      </div>

                      {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
                        <div className="flex gap-2">
                          {appointment.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => handleConfirm(appointment.id)}
                              className="gold-shine text-white"
                            >
                              تأكيد
                            </Button>
                          )}
                          {appointment.paymentStatus === 'unpaid' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMarkPaid(appointment.id)}
                              className="border-green-500 text-green-600 hover:bg-green-50"
                            >
                              تم الدفع
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCancel(appointment.id)}
                            className="border-red-300 text-red-600 hover:bg-red-50"
                          >
                            إلغاء
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
