import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sparkles, Scissors, Zap, Palette, Hand, Heart } from 'lucide-react';

const services = [
  {
    icon: Sparkles,
    title: 'العناية بالبشرة',
    description: 'تنظيف عميق، علاج حب الشباب، تفتيح البشرة',
    color: 'bg-pink-light',
  },
  {
    icon: Scissors,
    title: 'العناية بالشعر',
    description: 'قص، صبغة، علاجات الكيراتين والبروتين',
    color: 'bg-gold-light',
  },
  {
    icon: Zap,
    title: 'الليزر',
    description: 'إزالة الشعر بأحدث أجهزة الليزر الآمنة',
    color: 'bg-pink-light',
  },
  {
    icon: Palette,
    title: 'المكياج',
    description: 'مكياج سهرات، أعراس، ومناسبات خاصة',
    color: 'bg-gold-light',
  },
  {
    icon: Hand,
    title: 'الأظافر',
    description: 'مناكير، باديكير، وأظافر جل واكريليك',
    color: 'bg-pink-light',
  },
  {
    icon: Heart,
    title: 'المساج',
    description: 'جلسات استرخاء وتدليك علاجي متخصص',
    color: 'bg-gold-light',
  },
];

export function ServicesSection() {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-primary font-medium">خدماتنا</span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2 mb-4 text-balance">
            خدمات متميزة لجمالك
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            نقدم مجموعة شاملة من خدمات التجميل والعناية لتلبية جميع احتياجاتك
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <div
              key={index}
              className="group relative p-6 rounded-2xl bg-card border border-border overflow-hidden hover:border-primary/50 transition-all duration-300 hover:shadow-lg"
            >
              <div className={`absolute top-0 left-0 w-32 h-32 ${service.color} rounded-full blur-3xl opacity-50 -translate-x-1/2 -translate-y-1/2`} />
              <div className="relative">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <service.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">{service.title}</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">{service.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link href="/services">
            <Button size="lg" variant="outline" className="px-8">
              عرض جميع الخدمات
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
