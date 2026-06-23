'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useStore } from '@/lib/store';
import { ArrowRight, Calendar, User, Phone, RotateCcw, Clock } from 'lucide-react';

export default function SecretaryFollowUpPage() {
  const { appointments } = useStore();

  // Find returning patients (those with more than 1 appointment)
  const followUpData = useMemo(() => {
    const patientVisits = new Map<string, typeof appointments>();
    
    appointments.forEach((a) => {
      const existing = patientVisits.get(a.patientId) || [];
      existing.push(a);
      patientVisits.set(a.patientId, existing);
    });

    // Get patients with multiple visits and upcoming appointments
    const returningPatients: {
      patientId: string;
      patientName: string;
      patientPhone: string;
      totalVisits: number;
      upcomingAppointments: typeof appointments;
      pastAppointments: typeof appointments;
    }[] = [];

    patientVisits.forEach((visits, patientId) => {
      if (visits.length > 1) {
        const today = new Date();
        const upcoming = visits.filter((v) => new Date(v.date) >= today && v.status !== 'cancelled');
        const past = visits.filter((v) => new Date(v.date) < today || v.status === 'completed');

        if (upcoming.length > 0) {
          returningPatients.push({
            patientId,
            patientName: visits[0].patientName,
            patientPhone: visits[0].patientPhone,
            totalVisits: visits.length,
            upcomingAppointments: upcoming.sort((a, b) => a.date.localeCompare(b.date)),
            pastAppointments: past.sort((a, b) => b.date.localeCompare(a.date)),
          });
        }
      }
    });

    return returningPatients.sort((a, b) => 
      a.upcomingAppointments[0].date.localeCompare(b.upcomingAppointments[0].date)
    );
  }, [appointments]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[oklch(0.97_0.02_85)] to-white">
      <header className="bg-white border-b border-[oklch(0.85_0.1_85)] sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard/secretary" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <ArrowRight className="h-5 w-5" />
              <span>العودة</span>
            </Link>
            <h1 className="font-bold gold-text">مواعيد المتابعة</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Info */}
        <div className="mb-6 p-4 rounded-xl bg-blue-50 border border-blue-200">
          <div className="flex items-center gap-2 text-blue-700">
            <RotateCcw className="h-5 w-5" />
            <span className="font-medium">مواعيد المتابعة للمرضى العائدين</span>
          </div>
          <p className="text-sm text-blue-600 mt-1">
            هذه القائمة تعرض المرضى الذين لديهم أكثر من زيارة ومواعيد قادمة
          </p>
        </div>

        {followUpData.length === 0 ? (
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardContent className="py-12 text-center">
              <RotateCcw className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-medium text-muted-foreground">لا توجد مواعيد متابعة</h3>
              <p className="text-sm text-muted-foreground mt-1">
                ستظهر هنا مواعيد المرضى العائدين
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {followUpData.map((patient) => (
              <Card key={patient.patientId} className="border-[oklch(0.85_0.1_85)]">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{patient.patientName}</CardTitle>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {patient.patientPhone}
                        </p>
                      </div>
                    </div>
                    <div className="text-left">
                      <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                        {patient.totalVisits} زيارة
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">المواعيد القادمة:</p>
                      {patient.upcomingAppointments.map((apt) => (
                        <div 
                          key={apt.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200 mb-2"
                        >
                          <div className="flex items-center gap-3">
                            <Calendar className="h-4 w-4 text-green-600" />
                            <span className="font-medium">{apt.date}</span>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span>{apt.time}</span>
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-medium">{apt.serviceName}</p>
                            <p className="text-xs text-muted-foreground">{apt.doctorName}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {patient.pastAppointments.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">الزيارات السابقة:</p>
                        <div className="space-y-1">
                          {patient.pastAppointments.slice(0, 3).map((apt) => (
                            <div 
                              key={apt.id}
                              className="flex items-center justify-between p-2 rounded-lg bg-muted/50 text-sm"
                            >
                              <span className="text-muted-foreground">{apt.date}</span>
                              <span>{apt.serviceName}</span>
                              <span className="text-muted-foreground">{apt.doctorName}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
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
