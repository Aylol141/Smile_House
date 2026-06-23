'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useStore } from '@/lib/store';
import { departmentLabels } from '@/lib/types';
import { ArrowRight, Clock, Edit, Save } from 'lucide-react';
import type { Doctor, DoctorAvailability } from '@/lib/types';

const daysOfWeek = [
  { id: 0, name: 'الأحد' },
  { id: 1, name: 'الاثنين' },
  { id: 2, name: 'الثلاثاء' },
  { id: 3, name: 'الأربعاء' },
  { id: 4, name: 'الخميس' },
  { id: 5, name: 'الجمعة' },
  { id: 6, name: 'السبت' },
];

export default function SecretaryAvailabilityPage() {
  const { doctors, updateDoctorAvailability } = useStore();
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [editingAvailability, setEditingAvailability] = useState<{
    [key: number]: { enabled: boolean; startTime: string; endTime: string };
  }>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleEditDoctor = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    const availability: { [key: number]: { enabled: boolean; startTime: string; endTime: string } } = {};
    
    daysOfWeek.forEach((day) => {
      const existing = doctor.availability.find((a) => a.dayOfWeek === day.id);
      availability[day.id] = {
        enabled: !!existing,
        startTime: existing?.startTime || '09:00',
        endTime: existing?.endTime || '17:00',
      };
    });
    
    setEditingAvailability(availability);
  };

  const handleSave = async () => {
    if (!selectedDoctor) return;

    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 500));

    const newAvailability: DoctorAvailability[] = [];
    Object.entries(editingAvailability).forEach(([day, data]) => {
      if (data.enabled) {
        newAvailability.push({
          dayOfWeek: parseInt(day),
          startTime: data.startTime,
          endTime: data.endTime,
        });
      }
    });

    updateDoctorAvailability(selectedDoctor.id, newAvailability);
    setIsSaving(false);
    setSelectedDoctor(null);
  };

  const getDayAvailability = (doctor: Doctor, dayId: number) => {
    const availability = doctor.availability.find((a) => a.dayOfWeek === dayId);
    if (availability) {
      return `${availability.startTime} - ${availability.endTime}`;
    }
    return 'غير متاح';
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
            <h1 className="font-bold gold-text">توفر الأطباء</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-4">
          {doctors.map((doctor) => (
            <Card key={doctor.id} className="border-[oklch(0.85_0.1_85)]">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
                    <Image src={doctor.image} alt={doctor.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-bold">{doctor.name}</h4>
                        <p className="text-sm text-muted-foreground">{doctor.specialization}</p>
                        <p className="text-xs text-primary">{departmentLabels[doctor.department]}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditDoctor(doctor)}
                        className="border-primary text-primary"
                      >
                        <Edit className="h-4 w-4 ml-2" />
                        تعديل
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-2 mt-4">
                      {daysOfWeek.slice(0, 5).map((day) => {
                        const avail = doctor.availability.find((a) => a.dayOfWeek === day.id);
                        return (
                          <div 
                            key={day.id}
                            className={`p-2 rounded-lg text-center text-xs ${
                              avail ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            <p className="font-medium">{day.name}</p>
                            {avail && (
                              <p className="mt-1">{avail.startTime}-{avail.endTime}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      {/* Edit Dialog */}
      <Dialog open={!!selectedDoctor} onOpenChange={() => setSelectedDoctor(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="gold-text">تعديل أوقات العمل - {selectedDoctor?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {daysOfWeek.map((day) => (
              <div key={day.id} className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50">
                <Checkbox
                  id={`day-${day.id}`}
                  checked={editingAvailability[day.id]?.enabled || false}
                  onCheckedChange={(checked) => {
                    setEditingAvailability((prev) => ({
                      ...prev,
                      [day.id]: { ...prev[day.id], enabled: checked as boolean },
                    }));
                  }}
                />
                <label htmlFor={`day-${day.id}`} className="font-medium w-20">
                  {day.name}
                </label>
                {editingAvailability[day.id]?.enabled && (
                  <div className="flex items-center gap-2 flex-1">
                    <Input
                      type="time"
                      value={editingAvailability[day.id]?.startTime || '09:00'}
                      onChange={(e) => {
                        setEditingAvailability((prev) => ({
                          ...prev,
                          [day.id]: { ...prev[day.id], startTime: e.target.value },
                        }));
                      }}
                      className="w-24 h-8 text-sm"
                    />
                    <span>-</span>
                    <Input
                      type="time"
                      value={editingAvailability[day.id]?.endTime || '17:00'}
                      onChange={(e) => {
                        setEditingAvailability((prev) => ({
                          ...prev,
                          [day.id]: { ...prev[day.id], endTime: e.target.value },
                        }));
                      }}
                      className="w-24 h-8 text-sm"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-3 justify-end mt-4">
            <Button variant="outline" onClick={() => setSelectedDoctor(null)}>
              إلغاء
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="gold-shine text-white">
              {isSaving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
