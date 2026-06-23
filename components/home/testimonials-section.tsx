import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    name: 'سارة أحمد',
    role: 'عميلة منتظمة',
    content: 'تجربة رائعة جداً! الأخصائيات محترفات والمكان نظيف ومريح. أنصح الجميع بزيارة سمايل هاوس.',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
  },
  {
    name: 'نورة محمد',
    role: 'عميلة جديدة',
    content: 'أفضل مركز تجميل زرته! النتائج مذهلة والأسعار معقولة جداً. شكراً لفريق سمايل هاوس.',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
  },
  {
    name: 'ريم عبدالله',
    role: 'عميلة VIP',
    content: 'خدمة مميزة واهتمام بأدق التفاصيل. المكان أنيق والموظفات ودودات جداً.',
    rating: 5,
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-20 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-primary font-medium">آراء العملاء</span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2 mb-4 text-balance">
            ماذا تقول عميلاتنا؟
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            نفخر بثقة عميلاتنا ونسعى دائماً لتقديم أفضل تجربة
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="relative p-6 rounded-2xl bg-background border border-border"
            >
              <Quote className="absolute top-6 left-6 h-8 w-8 text-primary/20" />
              
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-accent fill-accent" />
                ))}
              </div>
              
              <p className="text-foreground mb-6 leading-relaxed">{testimonial.content}</p>
              
              <div className="flex items-center gap-3">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <div className="font-bold text-foreground">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
