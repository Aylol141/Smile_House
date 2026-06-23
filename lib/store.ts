'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { 
  Service, Product, Appointment, CartItem, Order, ContactMessage, 
  User, Doctor, Booking, DoctorAvailability, PatientReport
} from './types';

// 1. البيانات التجريبية الأساسية
const initialServices: Service[] = [
  { id: 'srv-laser-full', name: 'ليزر إزالة الشعر للجسم كامل', description: 'جلسة ليزر متقدمة لإزالة الشعر باستخدام أجهزة حديثة ومناسبة لمعظم أنواع البشرة.', price: 500, duration: 60, department: 'laser', image: 'https://images.unsplash.com/photo-1598524374912-6b0b0bde3288?w=400&h=300&fit=crop' },
  { id: 'srv-laser-face', name: 'ليزر الوجه', description: 'جلسة لطيفة وسريعة لإزالة شعر الوجه مع عناية بعد الجلسة.', price: 180, duration: 30, department: 'laser', image: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=400&h=300&fit=crop' },
  { id: 'srv-skin-cleaning', name: 'تنظيف بشرة عميق', description: 'تنظيف عميق للبشرة مع بخار، إزالة شوائب، وماسك ترطيب مناسب لنوع البشرة.', price: 220, duration: 45, department: 'skincare', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=300&fit=crop' },
  { id: 'srv-hydrafacial', name: 'جلسة هيدرافيشل', description: 'ترطيب وتنقية للبشرة للحصول على نضارة فورية ومظهر صحي.', price: 350, duration: 50, department: 'skincare', image: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=400&h=300&fit=crop' },
  { id: 'srv-derma-acne', name: 'علاج حب الشباب', description: 'خطة علاجية بإشراف طبي لتخفيف الحبوب وآثارها حسب حالة البشرة.', price: 300, duration: 40, department: 'dermatology', image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=400&h=300&fit=crop' },
  { id: 'srv-cosmetic-botox', name: 'استشارة بوتوكس وفيلر', description: 'استشارة تجميلية لتحديد الاحتياج الأنسب للوجه بطريقة طبيعية ومتوازنة.', price: 150, duration: 30, department: 'cosmetic', image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400&h=300&fit=crop' },
  { id: 'srv-dental-whitening', name: 'تبييض الأسنان', description: 'جلسة تبييض أسنان احترافية للحصول على ابتسامة أكثر إشراقاً.', price: 450, duration: 60, department: 'dental', image: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?w=400&h=300&fit=crop' },
  { id: 'srv-massage-relax', name: 'مساج استرخاء', description: 'جلسة مساج تساعد على الاسترخاء وتخفيف التوتر العضلي.', price: 180, duration: 45, department: 'hijama-massage', image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop' },
  { id: 'srv-nails-gel', name: 'جل أظافر', description: 'تركيب جل أظافر بتصاميم أنيقة وثبات عالي.', price: 160, duration: 50, department: 'nails', image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=300&fit=crop' },
];

const initialUsers: User[] = [
  { id: 'usr-admin', username: 'admin', password: '123', name: 'مدير النظام', phone: '0900000000', role: 'admin', createdAt: new Date().toISOString() },
  { id: 'usr-secretary', username: 'secretary', password: '123', name: 'سكرتيرة المركز', phone: '0911111111', role: 'secretary', createdAt: new Date().toISOString() },
  { id: 'usr-dr-sara', username: 'dr.sara', password: '123', name: 'د. سارة أحمد', phone: '0912345678', role: 'doctor', createdAt: new Date().toISOString() },
  { id: 'usr-dr-lina', username: 'dr.lina', password: '123', name: 'د. لينا خالد', phone: '0922222222', role: 'doctor', createdAt: new Date().toISOString() },
  { id: 'usr-dr-nour', username: 'dr.nour', password: '123', name: 'د. نور حسن', phone: '0933333333', role: 'doctor', createdAt: new Date().toISOString() },
  { id: 'usr-dr-hala', username: 'dr.hala', password: '123', name: 'الأخصائية هالة يوسف', phone: '0944444444', role: 'doctor', createdAt: new Date().toISOString() },
];

const weekdayAvailability = [
  { dayOfWeek: 0, startTime: '09:00', endTime: '15:00' },
  { dayOfWeek: 1, startTime: '09:00', endTime: '15:00' },
  { dayOfWeek: 2, startTime: '09:00', endTime: '15:00' },
  { dayOfWeek: 3, startTime: '09:00', endTime: '15:00' },
  { dayOfWeek: 4, startTime: '09:00', endTime: '15:00' },
];

const eveningAvailability = [
  { dayOfWeek: 0, startTime: '15:00', endTime: '21:00' },
  { dayOfWeek: 1, startTime: '15:00', endTime: '21:00' },
  { dayOfWeek: 2, startTime: '15:00', endTime: '21:00' },
  { dayOfWeek: 3, startTime: '15:00', endTime: '21:00' },
  { dayOfWeek: 4, startTime: '15:00', endTime: '21:00' },
];

const initialDoctors: Doctor[] = [
  {
    id: 'doc-sara',
    name: 'د. سارة أحمد',
    phone: '0912345678',
    specialization: 'جلدية وليزر',
    department: 'dermatology',
    serviceIds: ['srv-laser-full', 'srv-laser-face', 'srv-derma-acne', 'srv-hydrafacial'],
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop',
    availability: weekdayAvailability,
  },
  {
    id: 'doc-lina',
    name: 'د. لينا خالد',
    phone: '0922222222',
    specialization: 'تجميل وبشرة',
    department: 'cosmetic',
    serviceIds: ['srv-skin-cleaning', 'srv-hydrafacial', 'srv-cosmetic-botox'],
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=400&fit=crop',
    availability: eveningAvailability,
  },
  {
    id: 'doc-nour',
    name: 'د. نور حسن',
    phone: '0933333333',
    specialization: 'أسنان تجميلية',
    department: 'dental',
    serviceIds: ['srv-dental-whitening'],
    image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=400&fit=crop',
    availability: weekdayAvailability,
  },
  {
    id: 'doc-hala',
    name: 'الأخصائية هالة يوسف',
    phone: '0944444444',
    specialization: 'مساج وأظافر',
    department: 'hijama-massage',
    serviceIds: ['srv-massage-relax', 'srv-nails-gel'],
    image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=400&h=400&fit=crop',
    availability: eveningAvailability,
  },
];

const initialProducts: Product[] = [
  { id: 'prd-vitamin-c', name: 'سيروم فيتامين C', description: 'سيروم يساعد على نضارة البشرة وتوحيد اللون.', price: 120, category: 'العناية بالبشرة', image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=300&fit=crop', inStock: true },
  { id: 'prd-moisturizer', name: 'كريم ترطيب يومي', description: 'كريم ترطيب خفيف مناسب للاستخدام اليومي.', price: 95, category: 'العناية بالبشرة', image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=300&fit=crop', inStock: true },
  { id: 'prd-sunscreen', name: 'واقي شمس SPF 50', description: 'حماية عالية من الشمس بملمس لطيف على البشرة.', price: 110, category: 'العناية بالبشرة', image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=300&fit=crop', inStock: true },
  { id: 'prd-hair-mask', name: 'ماسك ترميم الشعر', description: 'ماسك مغذ للشعر الجاف والمتعب.', price: 140, category: 'العناية بالشعر', image: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=400&h=300&fit=crop', inStock: true },
  { id: 'prd-nail-oil', name: 'زيت عناية بالأظافر', description: 'زيت مرطب يساعد على تقوية الأظافر والجلد المحيط بها.', price: 55, category: 'الأظافر', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=300&fit=crop', inStock: true },
];

const mergeById = <T extends { id: string }>(defaults: T[], saved?: T[]) => {
  const items = new Map(defaults.map((item) => [item.id, item]));
  saved?.forEach((item) => items.set(item.id, item));
  return Array.from(items.values());
};

const syncToDatabase = async (
  payload: { entity: string; action: string; data: Record<string, unknown> },
  onSuccess?: (item: any) => void
) => {
  if (typeof window === 'undefined') return;

  try {
    const response = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error('Database sync failed', await response.text());
      return;
    }

    const result = await response.json();
    if (result.item && onSuccess) onSuccess(result.item);
  } catch (error) {
    console.error('Database sync failed', error);
  }
};

// 2. تعريف هيكلية الـ Store
interface StoreState {
  users: User[];
  currentUser: User | null;
  isAdminLoggedIn: boolean;
  login: (username: string, password: string) => User | null;
  setSessionUser: (user: User) => void;
  logout: () => void;
  registerPatient: (
    usernameOrPatient: string | { username: string; password: string; name: string; phone: string },
    password?: string,
    name?: string,
    phone?: string
  ) => boolean | User;
  doctors: Doctor[];
  addDoctor: (doctor: Omit<Doctor, 'id'>) => void;
  updateDoctorAvailability: (doctorId: string, availability: DoctorAvailability[]) => void;
  services: Service[];
  addService: (service: Omit<Service, 'id'>) => void;
  updateService: (id: string, service: Partial<Omit<Service, 'id'>>) => void;
  deleteService: (id: string) => void;
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Omit<Product, 'id'>>) => void;
  deleteProduct: (id: string) => void;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'status'>) => Booking;
  updateBookingStatus: (id: string, status: Booking['status']) => void;
  deleteBooking: (id: string) => void;
  cancelBooking: (id: string) => void;
  appointments: Appointment[];
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => Appointment;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  deleteAppointment: (id: string) => void;
  updateAppointmentPayment: (id: string, paymentStatus: Appointment['paymentStatus']) => void;
  addDoctorReport: (appointmentId: string, report: string) => void;
  patientReports: PatientReport[];
  addPatientReport: (report: Omit<PatientReport, 'id' | 'createdAt'>) => void;
  orders: Order[];
  addOrder: (order: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'status'>) => Order;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  messages: ContactMessage[];
  addMessage: (message: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>) => void;
  markMessageAsRead: (id: string) => void;
  deleteMessage: (id: string) => void;
  hydrateFromDatabase: (data: Partial<Pick<StoreState,
    'users' | 'services' | 'doctors' | 'products' | 'bookings' | 'appointments' |
    'patientReports' | 'orders' | 'messages'
  >>) => void;
}

// 3. إنشاء الـ Store مع التخزين المحلي (Persistence)
export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      users: initialUsers,
      currentUser: null,
      isAdminLoggedIn: false,
      hydrateFromDatabase: (data) => set((state) => {
        const nextUsers = data.users ?? state.users;
        const refreshedCurrentUser = state.currentUser
          ? nextUsers.find((user) => user.id === state.currentUser?.id || user.username === state.currentUser?.username) ?? state.currentUser
          : null;

        return {
          users: nextUsers,
          services: data.services ?? state.services,
          doctors: data.doctors ?? state.doctors,
          products: data.products ?? state.products,
          bookings: data.bookings ?? state.bookings,
          appointments: data.appointments ?? state.appointments,
          patientReports: data.patientReports ?? state.patientReports,
          orders: data.orders ?? state.orders,
          messages: data.messages ?? state.messages,
          currentUser: refreshedCurrentUser,
          isAdminLoggedIn: refreshedCurrentUser?.role === 'admin',
        };
      }),

      // دالة تسجيل الدخول
      login: (username, password) => {
        const user = get().users.find(u => u.username === username && u.password === password);
        if (user) {
          set({ currentUser: user, isAdminLoggedIn: user.role === 'admin' });
          return user;
        }
        return null;
      },
      setSessionUser: (user) => {
        set((state) => ({
          users: mergeById(state.users, [user]),
          currentUser: user,
          isAdminLoggedIn: user.role === 'admin',
        }));
      },

      // دالة تسجيل الخروج
      logout: () => {
        set({ currentUser: null, isAdminLoggedIn: false });
      },

      // دالة تسجيل مريض جديد (بدون أي كود HTML)
      registerPatient: (usernameOrPatient, password, name, phone) => {
        const patientData =
          typeof usernameOrPatient === 'string'
            ? { username: usernameOrPatient, password: password || '', name: name || '', phone: phone || '' }
            : usernameOrPatient;
        const { users } = get();
        // التحقق من تكرار اسم المستخدم
        if (users.some(u => u.username === patientData.username)) return false;

        const newUser: User = { 
          id: uuidv4(), 
          username: patientData.username,
          password: patientData.password,
          name: patientData.name,
          phone: patientData.phone,
          role: 'patient', 
          createdAt: new Date().toISOString() 
        };
        
        set({ users: [...users, newUser] });
        syncToDatabase(
          { entity: 'patient', action: 'create', data: newUser },
          (item) => set((state) => ({
            users: state.users.map((user) => user.id === newUser.id ? item : user),
            currentUser: state.currentUser?.id === newUser.id ? item : state.currentUser,
          }))
        );
        return typeof usernameOrPatient === 'string' ? true : newUser;
      },

      // منطق الأطباء والخدمات
      doctors: initialDoctors,
      addDoctor: (doctor) => set((state) => ({ doctors: [...state.doctors, { ...doctor, id: uuidv4() }] })),
      updateDoctorAvailability: (doctorId, availability) => {
        set((state) => ({
          doctors: state.doctors.map((doctor) =>
            doctor.id === doctorId ? { ...doctor, availability } : doctor
          ),
        }));
        syncToDatabase({ entity: 'doctorAvailability', action: 'update', data: { doctorId, availability } });
      },
      services: initialServices,
      addService: (service) => {
        const tempService = { ...service, id: uuidv4() };
        set((state) => ({ services: [...state.services, tempService] }));
        syncToDatabase(
          { entity: 'service', action: 'create', data: service },
          (item) => set((state) => ({
            services: state.services.map((service) => service.id === tempService.id ? item : service),
          }))
        );
      },
      updateService: (id, service) => {
        const current = get().services.find((item) => item.id === id);
        const next = { ...current, ...service, id };
        set((state) => ({
          services: state.services.map((item) => item.id === id ? { ...item, ...service } : item),
        }));
        syncToDatabase({ entity: 'service', action: 'update', data: next });
      },
      deleteService: (id) => {
        set((state) => ({
          services: state.services.filter((service) => service.id !== id),
          doctors: state.doctors.map((doctor) => ({
            ...doctor,
            serviceIds: doctor.serviceIds.filter((serviceId) => serviceId !== id),
          })),
        }));
        syncToDatabase({ entity: 'service', action: 'delete', data: { id } });
      },
      products: initialProducts,
      addProduct: (product) => {
        const tempProduct = { ...product, id: uuidv4() };
        set((state) => ({ products: [...state.products, tempProduct] }));
        syncToDatabase(
          { entity: 'product', action: 'create', data: product },
          (item) => set((state) => ({
            products: state.products.map((product) => product.id === tempProduct.id ? item : product),
          }))
        );
      },
      updateProduct: (id, product) => {
        const current = get().products.find((item) => item.id === id);
        const next = { ...current, ...product, id };
        set((state) => ({
          products: state.products.map((item) => item.id === id ? { ...item, ...product } : item),
        }));
        syncToDatabase({ entity: 'product', action: 'update', data: next });
      },
      deleteProduct: (id) => {
        set((state) => ({
          products: state.products.filter((product) => product.id !== id),
          cart: state.cart.filter((item) => item.product.id !== id),
        }));
        syncToDatabase({ entity: 'product', action: 'delete', data: { id } });
      },
      
      // منطق السلة (Cart)
      cart: [],
      addToCart: (product) => set((state) => {
        const existingItem = state.cart.find((item) => item.product.id === product.id);
        if (existingItem) {
          return { cart: state.cart.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) };
        }
        return { cart: [...state.cart, { product, quantity: 1 }] };
      }),
      removeFromCart: (productId) => set((state) => ({ cart: state.cart.filter((item) => item.product.id !== productId) })),
      updateCartQuantity: (productId, quantity) => set((state) => ({
        cart: quantity <= 0 ? state.cart.filter((item) => item.product.id !== productId) : state.cart.map((item) => item.product.id === productId ? { ...item, quantity } : item)
      })),
      clearCart: () => set({ cart: [] }),

      // منطق المواعيد والطلبات
      bookings: [],
      addBooking: (booking) => {
        const newBooking: Booking = {
          ...booking,
          id: uuidv4(),
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ bookings: [...state.bookings, newBooking] }));
        syncToDatabase(
          { entity: 'booking', action: 'create', data: newBooking },
          (item) => set((state) => ({
            bookings: state.bookings.map((booking) => booking.id === newBooking.id ? item : booking),
          }))
        );
        return newBooking;
      },
      updateBookingStatus: (id, status) => {
        set((state) => ({
          bookings: state.bookings.map((booking) =>
            booking.id === id ? { ...booking, status } : booking
          ),
        }));
        syncToDatabase({ entity: 'booking', action: 'status', data: { id, status } });
      },
      deleteBooking: (id) => {
        set((state) => ({ bookings: state.bookings.filter((booking) => booking.id !== id) }));
        syncToDatabase({ entity: 'booking', action: 'delete', data: { id } });
      },
      cancelBooking: (id) => {
        set((state) => ({
          bookings: state.bookings.map((booking) =>
            booking.id === id ? { ...booking, status: 'cancelled' } : booking
          ),
        }));
        syncToDatabase({ entity: 'booking', action: 'status', data: { id, status: 'cancelled' } });
      },
      appointments: [],
      addAppointment: (appointment) => {
        const newApp: Appointment = { ...appointment, id: uuidv4(), status: 'pending', createdAt: new Date().toISOString() };
        set((state) => ({ appointments: [...state.appointments, newApp] }));
        syncToDatabase(
          { entity: 'appointment', action: 'create', data: newApp },
          (item) => set((state) => ({
            appointments: state.appointments.map((appointment) => appointment.id === newApp.id ? item : appointment),
          }))
        );
        return newApp;
      },
      updateAppointmentStatus: (id, status) => {
        set((state) => ({ 
          appointments: state.appointments.map((a) => a.id === id ? { ...a, status } : a) 
        }));
        syncToDatabase({ entity: 'appointment', action: 'status', data: { id, status } });
      },
      deleteAppointment: (id) => {
        set((state) => ({ appointments: state.appointments.filter((appointment) => appointment.id !== id) }));
        syncToDatabase({ entity: 'appointment', action: 'delete', data: { id } });
      },
      updateAppointmentPayment: (id, paymentStatus) => {
        set((state) => ({
          appointments: state.appointments.map((appointment) =>
            appointment.id === id ? { ...appointment, paymentStatus } : appointment
          ),
        }));
        syncToDatabase({ entity: 'appointment', action: 'payment', data: { id, paymentStatus } });
      },
      addDoctorReport: (appointmentId, report) => {
        set((state) => ({
          appointments: state.appointments.map((appointment) =>
            appointment.id === appointmentId
              ? { ...appointment, doctorReport: report, status: 'completed' }
              : appointment
          ),
        }));
        syncToDatabase({ entity: 'appointment', action: 'doctorReport', data: { id: appointmentId, report } });
      },
      patientReports: [],
      addPatientReport: (report) => {
        const newReport = { ...report, id: uuidv4(), createdAt: new Date().toISOString() };
        set((state) => ({ patientReports: [...state.patientReports, newReport] }));
        syncToDatabase(
          { entity: 'report', action: 'create', data: newReport },
          (item) => set((state) => ({
            patientReports: state.patientReports.map((report) => report.id === newReport.id ? item : report),
          }))
        );
      },
      orders: [],
      addOrder: (order) => {
        const newOrder: Order = { ...order, id: uuidv4(), orderNumber: `SMH-${Date.now()}`, status: 'pending', createdAt: new Date().toISOString() };
        set((state) => ({ orders: [...state.orders, newOrder] }));
        syncToDatabase(
          { entity: 'order', action: 'create', data: newOrder },
          (item) => set((state) => ({
            orders: state.orders.map((order) => order.id === newOrder.id ? item : order),
          }))
        );
        return newOrder;
      },
      updateOrderStatus: (id, status) => {
        set((state) => ({
          orders: state.orders.map((order) => order.id === id ? { ...order, status } : order),
        }));
        syncToDatabase({ entity: 'order', action: 'status', data: { id, status } });
      },
      messages: [],
      addMessage: (message) => {
        const newMessage = { ...message, id: uuidv4(), createdAt: new Date().toISOString(), read: false };
        set((state) => ({ messages: [...state.messages, newMessage] }));
        syncToDatabase(
          { entity: 'message', action: 'create', data: newMessage },
          (item) => set((state) => ({
            messages: state.messages.map((message) => message.id === newMessage.id ? item : message),
          }))
        );
      },
      markMessageAsRead: (id) => {
        set((state) => ({
          messages: state.messages.map((message) =>
            message.id === id ? { ...message, read: true } : message
          ),
        }));
        syncToDatabase({ entity: 'message', action: 'read', data: { id } });
      },
      deleteMessage: (id) => {
        set((state) => ({ messages: state.messages.filter((message) => message.id !== id) }));
        syncToDatabase({ entity: 'message', action: 'delete', data: { id } });
      },
    }),
    // قمنا بتغيير الاسم لضمان تحديث التخزين وتجنب التضارب
    {
      name: 'smile-house-v4-storage',
      merge: (persistedState, currentState) => {
        const saved = persistedState as Partial<StoreState> | undefined;

        return {
          ...currentState,
          ...saved,
          users: mergeById(currentState.users, saved?.users),
          services: mergeById(currentState.services, saved?.services),
          doctors: mergeById(currentState.doctors, saved?.doctors),
          products: mergeById(currentState.products, saved?.products),
          cart: saved?.cart ?? currentState.cart,
          bookings: saved?.bookings ?? currentState.bookings,
          appointments: saved?.appointments ?? currentState.appointments,
          patientReports: saved?.patientReports ?? currentState.patientReports,
          orders: saved?.orders ?? currentState.orders,
          messages: saved?.messages ?? currentState.messages,
        };
      },
    } 
  )
);
