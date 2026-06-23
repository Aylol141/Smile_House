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
  User, CreditCard, Banknote, QrCode, CheckCircle
} from 'lucide-react';

const steps = [
  { id: 1, title: 'اختيار الخدمة', icon: Sparkles },
  { id: 2, title: 'اختيار الطبيب', icon: User },
  { id: 3, title: 'اختيار الموعد', icon: Calendar },
  { id: 4, title: 'الدفع والتأكيد', icon: CreditCard },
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

export default function BookAppointmentPage() {
  const router = useRouter();
  const { currentUser, services, doctors, addAppointment } = useStore();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'electronic' | 'cash'>('cash');
  const [patientNotes, setPatientNotes] = useState('');
  const [showQRCode, setShowQRCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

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

  // Get selected items
  const selectedServiceData = services.find((s) => s.id === selectedService);
  const selectedDoctorData = doctors.find((d) => d.id === selectedDoctor);

  // Get available time slots based on doctor availability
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

  // Get available dates (next 30 days where doctor is available)
  const availableDates = useMemo(() => {
    if (!selectedDoctor) return [];
    
    const doctor = doctors.find((d) => d.id === selectedDoctor);
    if (!doctor) return [];

    const dates: string[] = [];
    const today = new Date();
    
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayOfWeek = date.getDay();
      
      if (doctor.availability.some((a) => a.dayOfWeek === dayOfWeek)) {
        dates.push(date.toISOString().split('T')[0]);
      }
    }

    return dates;
  }, [selectedDoctor, doctors]);

  const handleSubmit = async () => {
    if (!currentUser || !selectedService || !selectedDoctor || !selectedDate || !selectedTime) return;

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    addAppointment({
      patientId: currentUser.id,
      patientName: currentUser.name,
      patientPhone: currentUser.phone,
      serviceId: selectedService,
      serviceName: selectedServiceData?.name || '',
      doctorId: selectedDoctor,
      doctorName: selectedDoctorData?.name || '',
      date: selectedDate,
      time: selectedTime,
      paymentMethod,
      paymentStatus: paymentMethod === 'electronic' ? 'paid' : 'unpaid',
      patientNotes: patientNotes || undefined,
    });

    setIsSubmitting(false);
    setIsSuccess(true);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return selectedService !== null;
      case 2:
        return selectedDoctor !== null;
      case 3:
        return selectedDate !== '' && selectedTime !== '';
      case 4:
        return paymentMethod !== null && (paymentMethod === 'cash' || showQRCode);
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
          <h2 className="text-2xl font-bold text-foreground mb-2">تم حجز موعدك بنجاح!</h2>
          <div className="text-muted-foreground space-y-1 mb-6">
            <p><strong>الخدمة:</strong> {selectedServiceData?.name}</p>
            <p><strong>الطبيب:</strong> {selectedDoctorData?.name}</p>
            <p><strong>التاريخ:</strong> {selectedDate}</p>
            <p><strong>الوقت:</strong> {selectedTime}</p>
            <p><strong>حالة الدفع:</strong> {paymentMethod === 'electronic' ? 'مدفوع عبر ShamCash' : 'الدفع عند الحضور'}</p>
          </div>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => router.push('/dashboard/patient')} className="gold-shine text-white">
              العودة للوحة التحكم
            </Button>
            <Button variant="outline" onClick={() => router.push('/dashboard/patient/appointments')}>
              عرض مواعيدي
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
            <Link href="/dashboard/patient" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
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
        <div className="flex items-center justify-between mb-8 overflow-x-auto">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className={`flex flex-col items-center ${index < steps.length - 1 ? 'flex-1' : ''}`}>
                <div 
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    currentStep > step.id 
                      ? 'bg-green-500 text-white' 
                      : currentStep === step.id 
                        ? 'gold-shine text-white' 
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {currentStep > step.id ? (
                    <Check className="h-6 w-6" />
                  ) : (
                    <step.icon className="h-6 w-6" />
                  )}
                </div>
                <span className={`text-xs mt-2 whitespace-nowrap ${
                  currentStep >= step.id ? 'text-foreground font-medium' : 'text-muted-foreground'
                }`}>
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`h-1 w-16 mx-2 rounded ${
                  currentStep > step.id ? 'bg-green-500' : 'bg-muted'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <Card className="border-[oklch(0.85_0.1_85)]">
          <CardHeader>
            <CardTitle className="gold-text">{steps[currentStep - 1].title}</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Step 1: Select Service */}
            {currentStep === 1 && (
              <div className="space-y-6">
                {/* Department Selection */}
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
                        className={`p-4 rounded-xl border-2 transition-all text-center ${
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

                {/* Service Selection */}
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
                          <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                            <Image
                              src={service.image}
                              alt={service.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium">{service.name}</h4>
                            <p className="text-sm text-muted-foreground">{service.description}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm">
                              <span className="text-primary font-bold">{service.price} ل.س</span>
                              <span className="text-muted-foreground">{service.duration} دقيقة</span>
                            </div>
                          </div>
                          {selectedService === service.id && (
                            <Check className="h-6 w-6 text-primary flex-shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Select Doctor */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  الأطباء المتاحين لخدمة: <span className="font-medium text-foreground">{selectedServiceData?.name}</span>
                </p>
                <div className="grid gap-4">
                  {availableDoctors.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      لا يوجد أطباء متاحين لهذه الخدمة حالياً
                    </div>
                  ) : (
                    availableDoctors.map((doctor) => (
                      <button
                        key={doctor.id}
                        onClick={() => setSelectedDoctor(doctor.id)}
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-right ${
                          selectedDoctor === doctor.id
                            ? 'border-primary bg-primary/10'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
                          <Image
                            src={doctor.image}
                            alt={doctor.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{doctor.name}</h4>
                          <p className="text-sm text-muted-foreground">{doctor.specialization}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {departmentLabels[doctor.department]}
                          </p>
                        </div>
                        {selectedDoctor === doctor.id && (
                          <Check className="h-6 w-6 text-primary flex-shrink-0" />
                        )}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Select Date & Time */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium mb-3 flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    اختر التاريخ
                  </h3>
                  <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                    {availableDates.slice(0, 10).map((date) => {
                      const dateObj = new Date(date);
                      const dayName = dateObj.toLocaleDateString('ar-SA', { weekday: 'short' });
                      const dayNum = dateObj.getDate();
                      const month = dateObj.toLocaleDateString('ar-SA', { month: 'short' });
                      
                      return (
                        <button
                          key={date}
                          onClick={() => {
                            setSelectedDate(date);
                            setSelectedTime('');
                          }}
                          className={`p-3 rounded-xl border-2 transition-all text-center ${
                            selectedDate === date
                              ? 'border-primary bg-primary/10'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <p className="text-xs text-muted-foreground">{dayName}</p>
                          <p className="text-lg font-bold">{dayNum}</p>
                          <p className="text-xs text-muted-foreground">{month}</p>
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
                          className={`p-3 rounded-xl border-2 transition-all text-center ${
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

            {/* Step 4: Payment & Notes */}
            {currentStep === 4 && (
              <div className="space-y-6">
                {/* Booking Summary */}
                <div className="p-4 rounded-xl bg-secondary/50 border border-[oklch(0.85_0.1_85)]">
                  <h3 className="font-medium mb-3">ملخص الحجز</h3>
                  <div className="space-y-2 text-sm">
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

                {/* Payment Method */}
                <div>
                  <h3 className="font-medium mb-3">طريقة الدفع</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => {
                        setPaymentMethod('electronic');
                        setShowQRCode(true);
                      }}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        paymentMethod === 'electronic'
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <CreditCard className="h-8 w-8 text-primary" />
                      <span className="font-medium">دفع إلكتروني</span>
                      <span className="text-xs text-muted-foreground">ShamCash</span>
                    </button>
                    <button
                      onClick={() => {
                        setPaymentMethod('cash');
                        setShowQRCode(false);
                      }}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        paymentMethod === 'cash'
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <Banknote className="h-8 w-8 text-primary" />
                      <span className="font-medium">دفع نقدي</span>
                      <span className="text-xs text-muted-foreground">عند الحضور</span>
                    </button>
                  </div>
                </div>

                {/* ShamCash QR Code */}
                {showQRCode && paymentMethod === 'electronic' && (
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-center">
                    <h4 className="font-medium text-blue-800 mb-3">امسح كود QR للدفع عبر ShamCash</h4>
                    <div className="inline-flex items-center justify-center w-48 h-48 bg-white rounded-xl border-2 border-blue-300 mb-3">
                      <QrCode className="h-32 w-32 text-blue-600" />
                    </div>
                    <p className="text-sm text-blue-700">
                      المبلغ: <span className="font-bold">{selectedServiceData?.price} ل.س</span>
                    </p>
                    <p className="text-xs text-blue-600 mt-2">
                      بعد إتمام الدفع، سيتم تأكيد حجزك تلقائياً
                    </p>
                  </div>
                )}

                {/* Patient Notes */}
                <div>
                  <h3 className="font-medium mb-3">ملاحظات (اختياري)</h3>
                  <Textarea
                    placeholder="أضف أي ملاحظات تود إعلام المركز بها..."
                    value={patientNotes}
                    onChange={(e) => setPatientNotes(e.target.value)}
                    className="min-h-24 border-[oklch(0.85_0.1_85)]"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    هذه الملاحظات ستكون مرئية للإدارة فقط
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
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
          
          {currentStep < 4 ? (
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
              disabled={isSubmitting || !canProceed()}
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
