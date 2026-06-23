import Link from 'next/link';
import { Phone, MapPin, Clock, Instagram, Facebook, Twitter, Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-foreground text-background">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">سمايل هاوس</span>
            </div>
            <p className="text-background/70 text-sm leading-relaxed">
              مركز متخصص في خدمات التجميل والعناية بالبشرة والشعر. نقدم أفضل الخدمات بأيدي خبيرات متخصصات.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-4">روابط سريعة</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-background/70 hover:text-primary transition-colors text-sm">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-background/70 hover:text-primary transition-colors text-sm">
                  خدماتنا
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-background/70 hover:text-primary transition-colors text-sm">
                  المنتجات
                </Link>
              </li>
              <li>
                <Link href="/booking" className="text-background/70 hover:text-primary transition-colors text-sm">
                  الحجز
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-background/70 hover:text-primary transition-colors text-sm">
                  تواصل معنا
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-bold mb-4">تواصلي معنا</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm text-background/70">
                <Phone className="h-4 w-4 text-primary" />
                <span dir="ltr">+966 50 123 4567</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-background/70">
                <MapPin className="h-4 w-4 text-primary" />
                <span>سوريا - إدلب - حي الضبيط</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-background/70">
                <Clock className="h-4 w-4 text-primary" />
                <span>السبت - الخميس: 10 ص - 10 م</span>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="text-lg font-bold mb-4">تابعينا</h3>
            <div className="flex gap-4">
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-background/10 hover:bg-primary transition-colors"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-background/10 hover:bg-primary transition-colors"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-background/10 hover:bg-primary transition-colors"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-background/20 mt-8 pt-8 text-center">
          <p className="text-sm text-background/50">
            جميع الحقوق محفوظة &copy; {new Date().getFullYear()} سمايل هاوس
          </p>
        </div>
      </div>
    </footer>
  );
}
