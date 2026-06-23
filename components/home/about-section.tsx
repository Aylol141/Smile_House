import { Award, Heart, Shield, Users } from 'lucide-react';

const features = [
  {
    icon: Award,
    title: 'جودة عالية',
    description: 'نستخدم أفضل المنتجات والتقنيات العالمية',
  },
  {
    icon: Users,
    title: 'فريق متخصص',
    description: 'خبيرات متخصصات ومعتمدات دولياً',
  },
  {
    icon: Shield,
    title: 'أمان تام',
    description: 'نلتزم بأعلى معايير النظافة والتعقيم',
  },
  {
    icon: Heart,
    title: 'رعاية شخصية',
    description: 'اهتمام خاص بكل عميلة حسب احتياجاتها',
  },
];

export function AboutSection() {
  return (
    <section className="py-20 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-primary font-medium">من نحن</span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2 mb-4 text-balance">
            لماذا تختارين سمايل هاوس؟
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            نحن مركز متخصص في خدمات التجميل والعناية، نسعى لتقديم تجربة فريدة ومميزة لكل عميلة
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group p-6 rounded-2xl bg-background border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg"
            >
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
