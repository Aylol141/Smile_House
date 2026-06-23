'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useStore } from '@/lib/store';
import { ArrowRight, Search, User, Calendar, FileText, Phone } from 'lucide-react';

export default function DoctorPatientsPage() {
  const { currentUser, appointments, doctors, patientReports } = useStore();
  const [searchQuery, setSearchQuery] = useState('');

  const doctorData = doctors.find((d) => d.phone === currentUser?.phone);

  // Get unique patients from appointments
  const patients = useMemo(() => {
    const patientMap = new Map<string, {
      id: string;
      name: string;
      phone: string;
      appointmentCount: number;
      lastVisit: string;
      reports: number;
    }>();

    appointments
      .filter((a) => doctorData && a.doctorId === doctorData.id)
      .forEach((a) => {
        const existing = patientMap.get(a.patientId);
        if (existing) {
          existing.appointmentCount++;
          if (new Date(a.date) > new Date(existing.lastVisit)) {
            existing.lastVisit = a.date;
          }
        } else {
          patientMap.set(a.patientId, {
            id: a.patientId,
            name: a.patientName,
            phone: a.patientPhone,
            appointmentCount: 1,
            lastVisit: a.date,
            reports: patientReports.filter((r) => r.patientId === a.patientId && r.doctorId === doctorData?.id).length,
          });
        }
      });

    return Array.from(patientMap.values());
  }, [appointments, doctorData, patientReports]);

  const filteredPatients = patients.filter(
    (p) => p.name.includes(searchQuery) || p.phone.includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[oklch(0.97_0.02_85)] to-white">
      <header className="bg-white border-b border-[oklch(0.85_0.1_85)] sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard/doctor" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <ArrowRight className="h-5 w-5" />
              <span>العودة</span>
            </Link>
            <h1 className="font-bold gold-text">سجلات المرضى</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="ابحث بالاسم أو رقم الهاتف..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 h-12 border-[oklch(0.85_0.1_85)]"
            />
          </div>
        </div>

        {filteredPatients.length === 0 ? (
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardContent className="py-12 text-center">
              <User className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-medium text-muted-foreground">
                {searchQuery ? 'لا توجد نتائج' : 'لا توجد سجلات مرضى'}
              </h3>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredPatients.map((patient) => (
              <Card key={patient.id} className="border-[oklch(0.85_0.1_85)]">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-7 w-7 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg">{patient.name}</h4>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {patient.phone}
                      </p>
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4 text-primary" />
                          {patient.appointmentCount} زيارة
                        </span>
                        <span className="flex items-center gap-1">
                          <FileText className="h-4 w-4 text-blue-500" />
                          {patient.reports} تقرير
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        آخر زيارة: {patient.lastVisit}
                      </p>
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
