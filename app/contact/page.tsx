'use client';

import { useState } from 'react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStore } from '@/lib/store';
import { Phone, MapPin, Clock, MessageCircle, Send, CheckCircle } from 'lucide-react';

export default function ContactPage() {
  const addMessage = useStore((state) => state.addMessage);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMessage({ name, phone, message });
    setIsSubmitted(true);
    setName('');
    setPhone('');
    setMessage('');
    
    setTimeout(() => {
      setIsSubmitted(false);
    }, 5000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="py-16 bg-gradient-to-bl from-pink-light via-background to-gold-light">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">تواصلي معنا</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              نسعد بتواصلكِ معنا والإجابة على جميع استفساراتكِ
            </p>
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12">
              {/* Contact Info */}
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-6">معلومات التواصل</h2>
                
                <div className="space-y-6 mb-8">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Phone className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground mb-1">رقم الهاتف</h3>
                      <a href="tel:+966501234567" className="text-muted-foreground hover:text-primary" dir="ltr">
                        +966 50 123 4567
                      </a>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground mb-1">واتساب</h3>
                      <a
                        href="https://wa.me/966501234567"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary"
                      >
                        راسلينا عبر الواتساب
                      </a>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground mb-1">العنوان</h3>
                      <p className="text-muted-foreground">
                        سوريا - إدلب - حي الضبيط
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Clock className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground mb-1">ساعات العمل</h3>
                      <p className="text-muted-foreground">
                        السبت - الخميس: 10:00 صباحاً - 10:00 مساءً
                        <br />
                        الجمعة: 2:00 مساءً - 10:00 مساءً
                      </p>
                    </div>
                  </div>
                </div>

                {/* Map */}
                <div className="rounded-2xl overflow-hidden border border-border h-64">
                  <iframe
                    src="https://www.google.com/maps?q=%D8%B3%D9%88%D8%B1%D9%8A%D8%A7%20%D8%A5%D8%AF%D9%84%D8%A8%20%D8%AD%D9%8A%20%D8%A7%D9%84%D8%B6%D8%A8%D9%8A%D8%B7&output=embed"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>

              {/* Contact Form */}
              <div>
                <div className="bg-card rounded-2xl border border-border p-6 md:p-8">
                  <h2 className="text-2xl font-bold text-foreground mb-6">أرسلي رسالة</h2>
                  
                  {isSubmitted ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="h-8 w-8 text-green-600" />
                      </div>
                      <h3 className="text-xl font-bold text-foreground mb-2">تم إرسال رسالتكِ</h3>
                      <p className="text-muted-foreground">سنتواصل معكِ في أقرب وقت ممكن</p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">الاسم</label>
                        <Input
                          type="text"
                          placeholder="أدخلي اسمك"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">رقم الجوال</label>
                        <Input
                          type="tel"
                          placeholder="05xxxxxxxx"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          dir="ltr"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">الرسالة</label>
                        <textarea
                          placeholder="اكتبي رسالتكِ هنا..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className="w-full min-h-[150px] rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          required
                        />
                      </div>
                      <Button type="submit" className="w-full" size="lg">
                        <Send className="ml-2 h-4 w-4" />
                        إرسال الرسالة
                      </Button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
