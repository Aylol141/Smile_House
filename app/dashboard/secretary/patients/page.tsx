'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useStore } from '@/lib/store';
import { ArrowRight, Search, User, Calendar, Phone, CreditCard, Stethoscope } from 'lucide-react';

export default function SecretaryPatientsPage() {
  const { appointments, doctors } = useStore();
  const [searchQuery, setSearchQuery] = useState('');

  // Build patient records
  const patients = useMemo(() => {
    const patientMap = new Map<string, {
      id: string;
      name: string;
      phone: string;
      appointments: typeof appointments;
    }>();

    appointments.forEach((a) => {
      const key = a.patientPhone;
      const existing = patientMap.get(key);
      if (existing) {
        existing.appointments.push(a);
      } else {
        patientMap.set(key, {
          id: a.patientId,
          name: a.patientName,
          phone: a.patientPhone,
          appointments: [a],
        });
      }
    });

    return Array.from(patientMap.values()).sort((a, b) => 
      new Date(b.appointments[0].createdAt).getTime() - new Date(a.appointments[0].createdAt).getTime()
    );
  }, [appointments]);

  const filteredPatients = patients.filter(
    (p) => p.name.includes(searchQuery) || p.phone.includes(searchQuery)
  );

  const getDoctorName = (doctorId: string) => {
    const doctor = doctors.find((d) => d.id === doctorId);
    return doctor?.name || 'غير محدد';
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
            <h1 className="font-bold gold-text">سجلات المرضى</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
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

        {/* Stats */}
        <div className="mb-6 p-4 rounded-xl bg-secondary/50 border border-[oklch(0.85_0.1_85)]">
          <p className="text-sm text-muted-foreground">
            إجمالي المرضى: <span className="font-bold text-foreground">{patients.length}</span>
          </p>
        </div>

        {filteredPatients.length === 0 ? (
          <Card className="border-[oklch(0.85_0.1_85)]">
            <CardContent className="py-12 text-center">
              <User className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-medium text-muted-foreground">
                {searchQuery ? 'لا توجد نتائج' : 'لا توجد سجلات'}
              </h3>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredPatients.map((patient) => {
              const lastAppointment = patient.appointments[0];
              const paidCount = patient.appointments.filter((a) => a.paymentStatus === 'paid').length;
              const unpaidCount = patient.appointments.filter((a) => a.paymentStatus === 'unpaid').length;

              return (
                <Card key={patient.phone} className="border-[oklch(0.85_0.1_85)]">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-bold">{patient.name}</h4>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {patient.phone}
                          </p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium">{patient.appointments.length} زيارة</p>
                        <div className="flex gap-2 mt-1">
                          {unpaidCount > 0 && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                              {unpaidCount} غير مدفوع
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-secondary/50 text-sm">
                      <p className="text-muted-foreground mb-1">آخر زيارة:</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-primary" />
                          <span>{lastAppointment.date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Stethoscope className="h-4 w-4 text-muted-foreground" />
                          <span>{lastAppointment.doctorName}</span>
                        </div>
                        <span className="font-medium">{lastAppointment.serviceName}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
