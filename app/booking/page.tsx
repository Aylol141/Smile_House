'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStore } from '@/lib/store';
import { serviceCategoryLabels } from '@/lib/types';
import { Calendar, Clock, CheckCircle, Phone, User } from 'lucide-react';

const timeSlots = [
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30',
  '19:00', '19:30', '20:00', '20:30', '21:00', '21:30',
];

function BookingForm() {
  const searchParams = useSearchParams();
  const serviceIdFromUrl = searchParams.get('service');
  
  const services = useStore((state) => state.services);
  const addBooking = useStore((state) => state.addBooking);

  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<string>(serviceIdFromUrl || '');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [bookingDetails, setBookingDetails] = useState<{ id: string; serviceName: string } | null>(null);

  useEffect(() => {
    if (serviceIdFromUrl) {
      setSelectedService(serviceIdFromUrl);
    }
  }, [serviceIdFromUrl]);

  const selectedServiceData = services.find((s) => s.id === selectedService);

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const handleSubmit = () => {
    if (!selectedServiceData) return;

    const booking = addBooking({
      serviceId: selectedService,
      serviceName: selectedServiceData.name,
      customerName,
      customerPhone,
      date: selectedDate,
      time: selectedTime,
    });

    setBookingDetails({
      id: booking.id,
      serviceName: selectedServiceData.name,
    });
    setIsSubmitted(true);
  };

  if (isSubmitted && bookingDetails) {
    return (
      <div className="max-w-xl mx-auto text-center py-12">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-4">تم الحجز بنجاح!</h2>
        <p className="text-muted-foreground mb-6">
          شكراً لكِ {customerName}، تم تأكيد حجزك لخدمة {bookingDetails.serviceName}
        </p>
        <div className="bg-card rounded-2xl border border-border p-6 text-right mb-6">
          <h3 className="font-bold mb-4">تفاصيل الحجز</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">الخدمة:</span>
              <span className="font-medium">{bookingDetails.serviceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">التاريخ:</span>
              <span className="font-medium">{new Date(selectedDate).toLocaleDateString('ar-SA')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">الوقت:</span>
              <span className="font-medium">{selectedTime}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">رقم الحجز:</span>
              <span className="font-medium text-primary">{bookingDetails.id.slice(0, 8).toUpperCase()}</span>
            </div>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          سيتم التواصل معكِ قريباً لتأكيد الموعد
        </p>
        <Button onClick={() => window.location.reload()}>حجز موعد آخر</Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >
              {s}
            </div>
            {s < 3 && (
              <div className={`w-20 md:w-32 h-1 mx-2 ${step > s ? 'bg-primary' : 'bg-muted'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Select Service */}
      {step === 1 && (
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">اختاري الخدمة</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {services.map((service) => (
              <div
                key={service.id}
                onClick={() => setSelectedService(service.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedService === service.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="flex gap-4">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="w-20 h-20 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <h3 className="font-bold text-foreground">{service.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {serviceCategoryLabels[service.department]}
                    </p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-primary font-bold">{service.price} $</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {service.duration} دقيقة
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex justify-end">
            <Button
              onClick={() => setStep(2)}
              disabled={!selectedService}
              size="lg"
            >
              التالي
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Select Date & Time */}
      {step === 2 && (
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">اختاري التاريخ والوقت</h2>
          
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">التاريخ</label>
            <div className="relative">
              <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={getMinDate()}
                className="pr-10"
              />
            </div>
          </div>

          {selectedDate && (
            <div>
              <label className="block text-sm font-medium mb-2">الوقت المتاح</label>
              <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                {timeSlots.map((time) => (
                  <Button
                    key={time}
                    variant={selectedTime === time ? 'default' : 'outline'}
                    onClick={() => setSelectedTime(time)}
                    className="text-sm"
                  >
                    {time}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)}>
              السابق
            </Button>
            <Button
              onClick={() => setStep(3)}
              disabled={!selectedDate || !selectedTime}
              size="lg"
            >
              التالي
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Customer Info */}
      {step === 3 && (
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">بيانات الحجز</h2>
          
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-2">الاسم</label>
              <div className="relative">
                <User className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="أدخلي اسمك الكامل"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">رقم الجوال</label>
              <div className="relative">
                <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="tel"
                  placeholder="05xxxxxxxx"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="pr-10"
                  dir="ltr"
                />
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-muted rounded-xl p-4 mb-6">
            <h3 className="font-bold mb-3">ملخص الحجز</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">الخدمة:</span>
                <span>{selectedServiceData?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">التاريخ:</span>
                <span>{selectedDate && new Date(selectedDate).toLocaleDateString('ar-SA')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">الوقت:</span>
                <span>{selectedTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">السعر:</span>
                <span className="font-bold text-primary">{selectedServiceData?.price} $</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(2)}>
              السابق
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!customerName || !customerPhone}
              size="lg"
            >
              تأكيد الحجز
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BookingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="py-12 bg-gradient-to-bl from-pink-light via-background to-gold-light">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">حجز موعد</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              احجزي موعدك بسهولة واختاري الوقت المناسب لكِ
            </p>
          </div>
        </section>

        {/* Booking Form */}
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <Suspense fallback={<div className="text-center py-12">جاري التحميل...</div>}>
              <BookingForm />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
