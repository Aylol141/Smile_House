'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useStore } from '@/lib/store';
import { departmentLabels, type Department } from '@/lib/types';
import { 
  ArrowRight, ArrowLeft, Check, Sparkles, Calendar, Clock, 
  User, CreditCard, Banknote, CheckCircle
} from 'lucide-react';

const steps = [
  { id: 1, title: 'بيانات المريض', icon: User },
  { id: 2, title: 'اختيار الخدمة', icon: Sparkles },
  { id: 3, title: 'اختيار الطبيب', icon: User },
  { id: 4, title: 'اختيار الموعد', icon: Calendar },
  { id: 5, title: 'التأكيد', icon: Check },
];

const departments: { id: Department; label: string }[] = [
  { id: 'laser', label: 'قسم الليزر' },
  { id: 'dermatology', label: 'قسم الجلدية' },
  { id: 'cosmetic', label: 'قسم التجميل' },
  { id: 'dental', label: 'قسم الأسنان' },
  { id: 'hijama-massage', label: 'قسم الحجامة والمساج' },
  { id: 'nails', label: 'قسم الأظافر' },
  { id: 'skincare', label: 'قسم العناية بالبشرة' },
];

export default function SecretaryBookPage() {
  const router = useRouter();
  const { services, doctors, users, addAppointment } = useStore();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [patientData, setPatientData] = useState({
    name: '',
    phone: '',
    isNewPatient: true,
  });
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'electronic' | 'cash'>('cash');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Search existing patient
  const existingPatient = useMemo(() => {
    if (patientData.phone.length >= 9) {
      return users.find((u) => u.phone === patientData.phone && u.role === 'patient');
    }
    return null;
  }, [patientData.phone, users]);

  // Get services for selected department
  const departmentServices = useMemo(() => {
    if (!selectedDepartment) return [];
    return services.filter((s) => s.department === selectedDepartment);
  }, [selectedDepartment, services]);

  // Get doctors for selected service
  const availableDoctors = useMemo(() => {
    if (!selectedService) return [];
    return doctors.filter((d) => d.serviceIds.includes(selectedService));
  }, [selectedService, doctors]);

  const selectedServiceData = services.find((s) => s.id === selectedService);
  const selectedDoctorData = doctors.find((d) => d.id === selectedDoctor);

  // Get available dates
  const availableDates = useMemo(() => {
    if (!selectedDoctor) return [];
    const doctor = doctors.find((d) => d.id === selectedDoctor);
    if (!doctor) return [];

    const dates: string[] = [];
    const today = new Date();
    
    for (let i = 0; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayOfWeek = date.getDay();
      
      if (doctor.availability.some((a) => a.dayOfWeek === dayOfWeek)) {
        dates.push(date.toISOString().split('T')[0]);
      }
    }

    return dates;
  }, [selectedDoctor, doctors]);

  // Get available time slots
  const availableTimeSlots = useMemo(() => {
    if (!selectedDoctor || !selectedDate) return [];
    
    const doctor = doctors.find((d) => d.id === selectedDoctor);
    if (!doctor) return [];

    const selectedDateObj = new Date(selectedDate);
    const dayOfWeek = selectedDateObj.getDay();
    
    const availability = doctor.availability.find((a) => a.dayOfWeek === dayOfWeek);
    if (!availability) return [];

    const slots: string[] = [];
    const [startHour] = availability.startTime.split(':').map(Number);
    const [endHour] = availability.endTime.split(':').map(Number);

    for (let hour = startHour; hour < endHour; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      slots.push(`${hour.toString().padStart(2, '0')}:30`);
    }

    return slots;
  }, [selectedDoctor, selectedDate, doctors]);

  const handleSubmit = async () => {
    if (!selectedService || !selectedDoctor || !selectedDate || !selectedTime) return;

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Create or get patient
    let patientId = existingPatient?.id;
    if (!existingPatient && patientData.isNewPatient) {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: patientData.name,
          phone: patientData.phone,
          username: patientData.phone,
          password: patientData.phone.slice(-6),
        }),
      });

      if (response.ok) {
        const result = await response.json();
        patientId = result.user.id;
      }
    }

    addAppointment({
      patientId: patientId || 'guest-' + Date.now(),
      patientName: existingPatient?.name || patientData.name,
      patientPhone: patientData.phone,
      serviceId: selectedService,
      serviceName: selectedServiceData?.name || '',
      doctorId: selectedDoctor,
      doctorName: selectedDoctorData?.name || '',
      date: selectedDate,
      time: selectedTime,
      paymentMethod,
      paymentStatus: paymentMethod === 'electronic' ? 'paid' : 'unpaid',
    });

    setIsSubmitting(false);
    setIsSuccess(true);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return patientData.name && patientData.phone;
      case 2:
        return selectedService !== null;
      case 3:
        return selectedDoctor !== null;
      case 4:
        return selectedDate !== '' && selectedTime !== '';
      case 5:
        return true;
      default:
        return false;
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-[oklch(0.97_0.02_85)] to-white p-4">
        <Card className="w-full max-w-md text-center p-8 border-[oklch(0.85_0.1_85)]">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-10 w-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">تم حجز الموعد بنجاح!</h2>
          <div className="text-muted-foreground space-y-1 mb-6 text-sm">
            <p><strong>المريض:</strong> {existingPatient?.name || patientData.name}</p>
            <p><strong>الخدمة:</strong> {selectedServiceData?.name}</p>
            <p><strong>الطبيب:</strong> {selectedDoctorData?.name}</p>
            <p><strong>التاريخ:</strong> {selectedDate} - {selectedTime}</p>
          </div>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => router.push('/dashboard/secretary')} className="gold-shine text-white">
              العودة للوحة التحكم
            </Button>
            <Button variant="outline" onClick={() => {
              setIsSuccess(false);
              setCurrentStep(1);
              setPatientData({ name: '', phone: '', isNewPatient: true });
              setSelectedDepartment(null);
              setSelectedService(null);
              setSelectedDoctor(null);
              setSelectedDate('');
              setSelectedTime('');
            }}>
              حجز موعد آخر
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[oklch(0.97_0.02_85)] to-white">
      {/* Header */}
      <header className="bg-white border-b border-[oklch(0.85_0.1_85)] sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard/secretary" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <ArrowRight className="h-5 w-5" />
              <span>العودة</span>
            </Link>
            <h1 className="font-bold gold-text">حجز موعد جديد</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    currentStep > step.id 
                      ? 'bg-green-500 text-white' 
                      : currentStep === step.id 
                        ? 'gold-shine text-white' 
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {currentStep > step.id ? <Check className="h-5 w-5" /> : <step.icon className="h-5 w-5" />}
                </div>
                <span className={`text-xs mt-1 whitespace-nowrap ${
                  currentStep >= step.id ? 'text-foreground font-medium' : 'text-muted-foreground'
                }`}>
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`h-0.5 w-8 mx-1 rounded ${
                  currentStep > step.id ? 'bg-green-500' : 'bg-muted'
                }`} />
              )}
            </div>
          ))}
        </div>

        <Card className="border-[oklch(0.85_0.1_85)]">
          <CardHeader>
            <CardTitle className="gold-text">{steps[currentStep - 1].title}</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Step 1: Patient Data */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">رقم الهاتف</label>
                  <Input
                    type="tel"
                    placeholder="09XXXXXXXX"
                    value={patientData.phone}
                    onChange={(e) => setPatientData({ ...patientData, phone: e.target.value })}
                    className="h-12"
                  />
                  {existingPatient && (
                    <p className="text-sm text-green-600 mt-2">
                      مريض مسجل: {existingPatient.name}
                    </p>
                  )}
                </div>
                
                {!existingPatient && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">اسم المريض</label>
                    <Input
                      type="text"
                      placeholder="أدخل اسم المريض"
                      value={patientData.name}
                      onChange={(e) => setPatientData({ ...patientData, name: e.target.value })}
                      className="h-12"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Select Service */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium mb-3">اختر القسم</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {departments.map((dept) => (
                      <button
                        key={dept.id}
                        onClick={() => {
                          setSelectedDepartment(dept.id);
                          setSelectedService(null);
                        }}
                        className={`p-3 rounded-xl border-2 transition-all text-center ${
                          selectedDepartment === dept.id
                            ? 'border-primary bg-primary/10'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <span className="text-sm font-medium">{dept.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedDepartment && (
                  <div>
                    <h3 className="font-medium mb-3">اختر الخدمة</h3>
                    <div className="grid gap-3">
                      {departmentServices.map((service) => (
                        <button
                          key={service.id}
                          onClick={() => setSelectedService(service.id)}
                          className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-right ${
                            selectedService === service.id
                              ? 'border-primary bg-primary/10'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
                            <Image src={service.image} alt={service.name} fill className="object-cover" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium">{service.name}</h4>
                            <p className="text-sm text-primary font-bold">{service.price} ل.س</p>
                          </div>
                          {selectedService === service.id && <Check className="h-5 w-5 text-primary" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Select Doctor */}
            {currentStep === 3 && (
              <div className="space-y-4">
                {availableDoctors.map((doctor) => (
                  <button
                    key={doctor.id}
                    onClick={() => setSelectedDoctor(doctor.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-right ${
                      selectedDoctor === doctor.id
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="relative w-14 h-14 rounded-full overflow-hidden flex-shrink-0">
                      <Image src={doctor.image} alt={doctor.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{doctor.name}</h4>
                      <p className="text-sm text-muted-foreground">{doctor.specialization}</p>
                    </div>
                    {selectedDoctor === doctor.id && <Check className="h-5 w-5 text-primary" />}
                  </button>
                ))}
              </div>
            )}

            {/* Step 4: Select Date & Time */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium mb-3 flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    اختر التاريخ
                  </h3>
                  <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                    {availableDates.slice(0, 12).map((date) => {
                      const dateObj = new Date(date);
                      const dayName = dateObj.toLocaleDateString('ar-SA', { weekday: 'short' });
                      const dayNum = dateObj.getDate();
                      
                      return (
                        <button
                          key={date}
                          onClick={() => {
                            setSelectedDate(date);
                            setSelectedTime('');
                          }}
                          className={`p-2 rounded-xl border-2 transition-all text-center ${
                            selectedDate === date
                              ? 'border-primary bg-primary/10'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <p className="text-xs text-muted-foreground">{dayName}</p>
                          <p className="text-lg font-bold">{dayNum}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedDate && (
                  <div>
                    <h3 className="font-medium mb-3 flex items-center gap-2">
                      <Clock className="h-5 w-5 text-primary" />
                      اختر الوقت
                    </h3>
                    <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                      {availableTimeSlots.map((time) => (
                        <button
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          className={`p-2 rounded-xl border-2 transition-all text-center ${
                            selectedTime === time
                              ? 'border-primary bg-primary/10'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <span className="font-medium">{time}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Confirmation */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div className="p-4 rounded-xl bg-secondary/50 border border-[oklch(0.85_0.1_85)]">
                  <h3 className="font-medium mb-3">ملخص الحجز</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">المريض:</span>
                      <span className="font-medium">{existingPatient?.name || patientData.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">الهاتف:</span>
                      <span className="font-medium">{patientData.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">الخدمة:</span>
                      <span className="font-medium">{selectedServiceData?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">الطبيب:</span>
                      <span className="font-medium">{selectedDoctorData?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">التاريخ:</span>
                      <span className="font-medium">{selectedDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">الوقت:</span>
                      <span className="font-medium">{selectedTime}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span className="text-muted-foreground">السعر:</span>
                      <span className="font-bold text-primary">{selectedServiceData?.price} ل.س</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-3">طريقة الدفع</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setPaymentMethod('electronic')}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        paymentMethod === 'electronic'
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <CreditCard className="h-6 w-6 text-primary" />
                      <span className="font-medium text-sm">دفع إلكتروني</span>
                    </button>
                    <button
                      onClick={() => setPaymentMethod('cash')}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        paymentMethod === 'cash'
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <Banknote className="h-6 w-6 text-primary" />
                      <span className="font-medium text-sm">دفع نقدي</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => setCurrentStep((prev) => prev - 1)}
            disabled={currentStep === 1}
            className="gap-2"
          >
            <ArrowRight className="h-4 w-4" />
            السابق
          </Button>
          
          {currentStep < 5 ? (
            <Button
              onClick={() => setCurrentStep((prev) => prev + 1)}
              disabled={!canProceed()}
              className="gap-2 gold-shine text-white"
            >
              التالي
              <ArrowLeft className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="gap-2 gold-shine text-white"
            >
              {isSubmitting ? 'جاري الحجز...' : 'تأكيد الحجز'}
              <Check className="h-4 w-4" />
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
