'use client';

import { useState } from 'react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { ShoppingBag, Check } from 'lucide-react';

export default function ProductsPage() {
  const products = useStore((state) => state.products);
  const addToCart = useStore((state) => state.addToCart);
  const cart = useStore((state) => state.cart);
  const [addedProducts, setAddedProducts] = useState<Set<string>>(new Set());

  const categories = [...new Set(products.map((p) => p.category))];
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filteredProducts =
    activeCategory === 'all'
      ? products
      : products.filter((p) => p.category === activeCategory);

  const handleAddToCart = (product: typeof products[0]) => {
    addToCart(product);
    setAddedProducts((prev) => new Set(prev).add(product.id));
    setTimeout(() => {
      setAddedProducts((prev) => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }, 2000);
  };

  const isInCart = (productId: string) => cart.some((item) => item.product.id === productId);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="py-16 bg-gradient-to-bl from-pink-light via-background to-gold-light">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">منتجاتنا</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              اكتشفي مجموعة منتجات العناية بالبشرة والشعر المختارة بعناية
            </p>
          </div>
        </section>

        {/* Categories */}
        <section className="py-8 bg-card border-b border-border sticky top-16 z-40">
          <div className="container mx-auto px-4">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              <Button
                variant={activeCategory === 'all' ? 'default' : 'outline'}
                onClick={() => setActiveCategory('all')}
              >
                الكل
              </Button>
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={activeCategory === category ? 'default' : 'outline'}
                  onClick={() => setActiveCategory(category)}
                  className="whitespace-nowrap"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Products Grid */}
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="group bg-card rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {!product.inStock && (
                      <div className="absolute inset-0 bg-foreground/50 flex items-center justify-center">
                        <span className="bg-card px-4 py-2 rounded-full text-sm font-medium">
                          نفذت الكمية
                        </span>
                      </div>
                    )}
                    <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-card/90 text-xs font-medium">
                      {product.category}
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-foreground mb-1">{product.name}</h3>
                    <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-primary">
                        {product.price} <span className="text-sm">$</span>
                      </span>
                      <Button
                        size="sm"
                        onClick={() => handleAddToCart(product)}
                        disabled={!product.inStock}
                        className="min-w-[100px]"
                      >
                        {addedProducts.has(product.id) ? (
                          <>
                            <Check className="ml-1 h-4 w-4" />
                            تمت الإضافة
                          </>
                        ) : isInCart(product.id) ? (
                          <>
                            <ShoppingBag className="ml-1 h-4 w-4" />
                            إضافة المزيد
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="ml-1 h-4 w-4" />
                            أضيفي للسلة
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">لا توجد منتجات في هذه الفئة</p>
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
