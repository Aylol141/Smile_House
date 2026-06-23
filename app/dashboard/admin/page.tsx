'use client';

import { useStore } from '@/lib/store';
import { Calendar, Package, Sparkles, ShoppingCart, MessageSquare, TrendingUp, Users, DollarSign } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  // جلب البيانات مع التأكد أنها مصفوفة فارغة في حال لم تكن محملة بعد
  const bookings = useStore((state) => state.bookings) || [];
  const appointments = useStore((state) => state.appointments) || [];
  const orders = useStore((state) => state.orders) || [];
  const products = useStore((state) => state.products) || [];
  const services = useStore((state) => state.services) || [];
  const messages = useStore((state) => state.messages) || [];

  // حساب الإحصائيات بأمان
 // في ملف dashboard/admin/page.tsx
const allBookings = [
  ...bookings.map((booking) => ({
    id: booking.id,
    customerName: booking.customerName,
    serviceName: booking.serviceName,
    date: booking.date,
    time: booking.time,
    status: booking.status,
  })),
  ...appointments.map((appointment) => ({
    id: appointment.id,
    customerName: appointment.patientName,
    serviceName: appointment.serviceName,
    date: appointment.date,
    time: appointment.time,
    status: appointment.status,
  })),
];

const pendingBookings = allBookings.filter((b) => b.status === 'pending').length;
const pendingOrders = (orders || []).filter((o) => o.status === 'pending').length;
const unreadMessages = (messages || []).filter((m) => !m.read).length;
  
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((acc, o) => acc + (o.totalPrice || 0), 0);

  const stats = [
    {
      title: 'إجمالي الحجوزات',
      value: allBookings.length,
      icon: Calendar,
      color: 'bg-blue-500',
      href: '/dashboard/admin/bookings', // تعديل المسار
      badge: pendingBookings > 0 ? `${pendingBookings} جديد` : null,
    },
    {
      title: 'إجمالي الطلبات',
      value: orders.length,
      icon: ShoppingCart,
      color: 'bg-green-500',
      href: '/dashboard/admin/orders', // تعديل المسار
      badge: pendingOrders > 0 ? `${pendingOrders} جديد` : null,
    },
    {
      title: 'الخدمات',
      value: services.length,
      icon: Sparkles,
      color: 'bg-primary',
      href: '/dashboard/admin/services', // تعديل المسار
    },
    {
      title: 'المنتجات',
      value: products.length,
      icon: Package,
      color: 'bg-accent',
      href: '/dashboard/admin/products', // تعديل المسار
    },
    {
      title: 'الرسائل',
      value: messages.length,
      icon: MessageSquare,
      color: 'bg-purple-500',
      href: '/dashboard/admin/messages', // تعديل المسار
      badge: unreadMessages > 0 ? `${unreadMessages} جديد` : null,
    },
    {
      title: 'إجمالي الإيرادات',
      value: `${totalRevenue} $`,
      icon: DollarSign,
      color: 'bg-yellow-500',
      href: '/dashboard/admin/orders', // تعديل المسار
    },
  ];

  const recentBookings = [...allBookings]
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
    .slice(0, 5);
  const recentOrders = [...orders].slice(-5).reverse();

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">لوحة التحكم</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {stats.map((stat, index) => (
          <Link
            key={index}
            href={stat.href}
            className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-all relative"
          >
            {stat.badge && (
              <span className="absolute -top-2 -right-2 px-2 py-1 bg-destructive text-destructive-foreground text-[10px] rounded-full">
                {stat.badge}
              </span>
            )}
            <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon className="h-5 w-5 text-white" />
            </div>
            <div className="text-2xl font-bold text-foreground">{stat.value}</div>
            <div className="text-sm text-muted-foreground">{stat.title}</div>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-foreground">آخر الحجوزات</h2>
            <Link href="/dashboard/admin/bookings" className="text-primary text-sm hover:underline">
              عرض الكل
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">لا توجد حجوزات بعد</p>
          ) : (
            <div className="space-y-3">
              {recentBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-3 bg-muted rounded-lg"
                >
                  <div>
                    <div className="font-medium text-foreground">{booking.customerName}</div>
                    <div className="text-sm text-muted-foreground">{booking.serviceName}</div>
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-medium">
                      {booking.date}
                    </div>
                    <div className="text-xs text-muted-foreground">{booking.time}</div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-[10px] ${
                      booking.status === 'confirmed'
                        ? 'bg-green-100 text-green-700'
                        : booking.status === 'cancelled'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {booking.status === 'confirmed'
                      ? 'مؤكد'
                      : booking.status === 'cancelled'
                      ? 'ملغي'
                      : 'قيد الانتظار'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-foreground">آخر الطلبات</h2>
            <Link href="/dashboard/admin/orders" className="text-primary text-sm hover:underline">
              عرض الكل
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">لا توجد طلبات بعد</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-3 bg-muted rounded-lg"
                >
                  <div>
                    <div className="font-medium text-foreground">{order.customerName}</div>
                    <div className="text-sm text-muted-foreground">{order.orderNumber}</div>
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-bold text-primary">{order.totalPrice} $</div>
                    <div className="text-xs text-muted-foreground">
                      {order.items?.length || 0} منتج
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-[10px] ${
                      order.status === 'delivered'
                        ? 'bg-green-100 text-green-700'
                        : order.status === 'cancelled'
                        ? 'bg-red-100 text-red-700'
                        : order.status === 'shipped'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {order.status === 'delivered'
                      ? 'تم التسليم'
                      : order.status === 'cancelled'
                      ? 'ملغي'
                      : order.status === 'shipped'
                      ? 'تم الشحن'
                      : order.status === 'confirmed'
                      ? 'مؤكد'
                      : 'قيد الانتظار'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
