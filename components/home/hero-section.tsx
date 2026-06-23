import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sparkles, Star } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-bl from-pink-light via-background to-gold-light" />
      
      {/* Decorative Elements */}
      <div className="absolute top-20 right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
      
      {/* Content */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-right">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">مركز التجميل الأول</span>
            </div>
            
            {/* Title */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6 text-balance">
              <span className="text-primary">سمايل هاوس</span>
              <br />
              مركز التجميل والعناية
            </h1>
            
            {/* Description */}
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              نقدم لكِ أفضل خدمات التجميل والعناية بالبشرة والشعر بأيدي خبيرات متخصصات وباستخدام أحدث التقنيات والمنتجات العالمية
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link href="/booking">
                <Button size="lg" className="w-full sm:w-auto text-lg px-8">
                  احجزي موعدك الآن
                </Button>
              </Link>
              <Link href="/services">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg px-8">
                  تصفحي الخدمات
                </Button>
              </Link>
            </div>
            
            {/* Stats */}
            <div className="flex gap-8 mt-12 justify-center lg:justify-start">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">+500</div>
                <div className="text-sm text-muted-foreground">عميلة سعيدة</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">+20</div>
                <div className="text-sm text-muted-foreground">خدمة متميزة</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="text-3xl font-bold text-primary">4.9</span>
                  <Star className="h-5 w-5 text-accent fill-accent" />
                </div>
                <div className="text-sm text-muted-foreground">تقييم العملاء</div>
              </div>
            </div>
          </div>
          
          {/* Image */}
          <div className="relative hidden lg:block">
            <div className="relative w-full aspect-square max-w-lg mx-auto">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full" />
              <img
                src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&h=600&fit=crop"
                alt="سمايل هاوس - مركز التجميل"
                className="w-full h-full object-cover rounded-full border-8 border-card shadow-2xl"
              />
              {/* Floating Card */}
              <div className="absolute -bottom-4 -right-4 bg-card rounded-2xl p-4 shadow-xl border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Sparkles className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="font-bold text-foreground">خبرة +10 سنوات</div>
                    <div className="text-sm text-muted-foreground">في عالم التجميل</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
