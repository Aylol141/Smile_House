import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Calendar, Phone } from 'lucide-react';

export function CTASection() {
  return (
    <section className="py-20 bg-gradient-to-br from-primary via-primary to-pink-light/80">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4 text-balance">
            استعدي لتجربة فريدة
          </h2>
          <p className="text-primary-foreground/80 text-lg mb-8 leading-relaxed">
            احجزي موعدك الآن واحصلي على استشارة مجانية مع خبيراتنا المتخصصات
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/booking">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto text-lg px-8">
                <Calendar className="ml-2 h-5 w-5" />
                احجزي الآن
              </Button>
            </Link>
            <a href="tel:+966501234567">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg px-8 bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                <Phone className="ml-2 h-5 w-5" />
                اتصلي بنا
              </Button>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
