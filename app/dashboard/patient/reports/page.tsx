'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useStore } from '@/lib/store';
import { ArrowRight, FileText, Calendar, User, Stethoscope } from 'lucide-react';

export default function PatientReportsPage() {
  const { currentUser, appointments, patientReports } = useStore();

  // Get completed appointments with reports
  const appointmentsWithReports = appointments.filter(
    (a) => a.patientId === currentUser?.id && a.doctorReport
  );

  // Combine with standalone reports
  const allReports = [
    ...patientReports.filter((r) => r.patientId === currentUser?.id),
    ...appointmentsWithReports.map((a) => ({
      id: a.id,
      appointmentId: a.id,
      patientId: a.patientId,
      patientName: a.patientName,
      doctorId: a.doctorId,
      doctorName: a.doctorName,
      serviceName: a.serviceName,
      report: a.doctorReport || '',
      date: a.date,
      createdAt: a.createdAt,
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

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
            <h1 className="font-bold gold-text">تقاريري الطبية</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {allReports.length === 0 ? (
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardContent className="py-12 text-center">
              <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">لا توجد تقارير طبية</h3>
              <p className="text-sm text-muted-foreground">
                ستظهر تقاريرك الطبية هنا بعد إتمام مواعيدك
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {allReports.map((report) => (
              <Card key={report.id} className="border-[oklch(0.85_0.1_85)]">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Stethoscope className="h-5 w-5 text-primary" />
                      {report.serviceName}
                    </CardTitle>
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {report.date}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    <User className="h-4 w-4" />
                    <span>الطبيب: {report.doctorName}</span>
                  </div>
                  <div className="p-4 rounded-xl bg-secondary/50 border border-[oklch(0.85_0.1_85)]">
                    <h4 className="text-sm font-medium mb-2 text-muted-foreground">التقرير الطبي:</h4>
                    <p className="text-foreground whitespace-pre-wrap">{report.report}</p>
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
