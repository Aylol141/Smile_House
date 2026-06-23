'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { serviceCategoryLabels, type ServiceCategory } from '@/lib/types';
import { Clock, Calendar } from 'lucide-react';

const categories: { key: ServiceCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'الكل' },
  { key: 'skincare', label: 'العناية بالبشرة' },
  { key: 'dermatology', label: 'الجلدية' },
  { key: 'laser', label: 'الليزر' },
  { key: 'cosmetic', label: 'التجميل' },
  { key: 'dental', label: 'الأسنان' },
  { key: 'nails', label: 'الأظافر' },
  { key: 'hijama-massage', label: 'المساج' },
];

export default function ServicesPage() {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory | 'all'>('all');
  const services = useStore((state) => state.services);

  const filteredServices =
    activeCategory === 'all'
      ? services
      : services.filter((service) => service.department === activeCategory);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="py-16 bg-gradient-to-bl from-pink-light via-background to-gold-light">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">خدماتنا</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              نقدم لكِ مجموعة شاملة من خدمات التجميل والعناية بأعلى معايير الجودة
            </p>
          </div>
        </section>

        {/* Categories */}
        <section className="py-8 bg-card border-b border-border sticky top-16 z-40">
          <div className="container mx-auto px-4">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {categories.map((category) => (
                <Button
                  key={category.key}
                  variant={activeCategory === category.key ? 'default' : 'outline'}
                  onClick={() => setActiveCategory(category.key)}
                  className="whitespace-nowrap"
                >
                  {category.label}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Services Grid */}
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => (
                <div
                  key={service.id}
                  className="group bg-card rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-card/90 text-xs font-medium">
                      {serviceCategoryLabels[service.department]}
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-foreground mb-2">{service.name}</h3>
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                      {service.description}
                    </p>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{service.duration} دقيقة</span>
                      </div>
                      <div className="text-xl font-bold text-primary">
                        {service.price} <span className="text-sm">$</span>
                      </div>
                    </div>
                    <Link href={`/booking?service=${service.id}`}>
                      <Button className="w-full">
                        <Calendar className="ml-2 h-4 w-4" />
                        احجزي الآن
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {filteredServices.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">لا توجد خدمات في هذه الفئة</p>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
