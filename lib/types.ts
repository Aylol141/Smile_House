// User Roles
export type UserRole = 'patient' | 'doctor' | 'secretary' | 'admin';

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  phone: string;
  role: UserRole;
  createdAt: string;
}

// Department and Service Categories
export type Department = 
  | 'laser'
  | 'dermatology'
  | 'cosmetic'
  | 'dental'
  | 'hijama-massage'
  | 'nails'
  | 'skincare';

export const departmentLabels: Record<Department, string> = {
  laser: 'قسم الليزر',
  dermatology: 'قسم الجلدية',
  cosmetic: 'قسم التجميل',
  dental: 'قسم الأسنان',
  'hijama-massage': 'قسم الحجامة والمساج',
  nails: 'قسم الأظافر',
  skincare: 'قسم العناية بالبشرة',
};

export interface Service {
  id: string;
  name: string;
  nameEn?: string;
  description: string;
  price: number;
  duration: number;
  department: Department;
  image: string;
}

export interface Doctor {
  id: string;
  name: string;
  phone: string;
  specialization: string;
  department: Department;
  serviceIds: string[];
  image: string;
  availability: DoctorAvailability[];
}

export interface DoctorAvailability {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  serviceId: string;
  serviceName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  paymentStatus: 'paid' | 'unpaid';
  paymentMethod: 'electronic' | 'cash';
  patientNotes?: string; // Only visible to admin
  doctorReport?: string;
  createdAt: string;
  isFollowUp?: boolean;
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceName: string;
  customerName: string;
  customerPhone: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface PatientReport {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  serviceName: string;
  report: string;
  date: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: CartItem[];
  totalPrice: number;
  paymentMethod: 'manual' | 'electronic';
  paymentStatus: 'paid' | 'unpaid';
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  message: string;
  createdAt: string;
  read: boolean;
}

// Legacy support
export type ServiceCategory = Department;
export const serviceCategoryLabels = departmentLabels;
