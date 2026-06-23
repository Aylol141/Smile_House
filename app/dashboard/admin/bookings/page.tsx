'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Check, X, Trash2, Search, Calendar, Phone } from 'lucide-react';
import type { Appointment, Booking } from '@/lib/types';

type AdminBookingRow = {
  id: string;
  source: 'appointment' | 'booking';
  customerName: string;
  customerPhone: string;
  serviceName: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
};

const statusLabels: Record<AdminBookingRow['status'] | 'all', string> = {
  all: 'الكل',
  pending: 'قيد الانتظار',
  confirmed: 'مؤكد',
  completed: 'مكتمل',
  cancelled: 'ملغي',
};

export default function AdminBookingsPage() {
  const bookings = useStore((state) => state.bookings ?? []);
  const appointments = useStore((state) => state.appointments ?? []);
  const updateBookingStatus = useStore((state) => state.updateBookingStatus);
  const deleteBooking = useStore((state) => state.deleteBooking);
  const updateAppointmentStatus = useStore((state) => state.updateAppointmentStatus);
  const deleteAppointment = useStore((state) => state.deleteAppointment);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AdminBookingRow['status']>('all');

  const appointmentRows: AdminBookingRow[] = appointments.map((appointment: Appointment) => ({
    id: appointment.id,
    source: 'appointment',
    customerName: appointment.patientName,
    customerPhone: appointment.patientPhone,
    serviceName: appointment.serviceName,
    date: appointment.date,
    time: appointment.time,
    status: appointment.status,
  }));

  const bookingRows: AdminBookingRow[] = bookings.map((booking: Booking) => ({
    id: booking.id,
    source: 'booking',
    customerName: booking.customerName,
    customerPhone: booking.customerPhone,
    serviceName: booking.serviceName,
    date: booking.date,
    time: booking.time,
    status: booking.status,
  }));

  const filteredBookings = [...appointmentRows, ...bookingRows]
    .filter((booking) => {
      const matchesSearch =
        booking.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.customerPhone.includes(searchTerm) ||
        booking.serviceName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));

  const handleConfirm = (booking: AdminBookingRow) => {
    if (booking.source === 'appointment') {
      updateAppointmentStatus(booking.id, 'confirmed');
      return;
    }

    updateBookingStatus(booking.id, 'confirmed');
  };

  const handleCancel = (booking: AdminBookingRow) => {
    if (!confirm('هل تريدين إلغاء هذا الحجز؟')) return;

    if (booking.source === 'appointment') {
      updateAppointmentStatus(booking.id, 'cancelled');
      return;
    }

    updateBookingStatus(booking.id, 'cancelled');
  };

  const handleDelete = (booking: AdminBookingRow) => {
    if (!confirm('هل أنتِ متأكدة من حذف هذا الحجز؟')) return;

    if (booking.source === 'appointment') {
      deleteAppointment(booking.id);
      return;
    }

    deleteBooking(booking.id);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">إدارة الحجوزات</h1>

      <div className="bg-card rounded-xl border border-border p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="بحث بالاسم أو رقم الجوال أو الخدمة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((status) => (
              <Button
                key={status}
                variant={statusFilter === status ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter(status)}
              >
                {statusLabels[status]}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        {filteredBookings.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">لا توجد حجوزات</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="text-right px-4 py-3 text-sm font-medium">المريضة</th>
                  <th className="text-right px-4 py-3 text-sm font-medium">الخدمة</th>
                  <th className="text-right px-4 py-3 text-sm font-medium">التاريخ والوقت</th>
                  <th className="text-right px-4 py-3 text-sm font-medium">الحالة</th>
                  <th className="text-right px-4 py-3 text-sm font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredBookings.map((booking) => (
                  <tr key={`${booking.source}-${booking.id}`} className="hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <div className="font-medium">{booking.customerName}</div>
                      <div className="text-sm text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        <span dir="ltr">{booking.customerPhone}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{booking.serviceName}</div>
                      <div className="text-xs text-muted-foreground">
                        {booking.source === 'appointment' ? 'موعد مريض' : 'حجز عام'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>{new Date(booking.date).toLocaleDateString('ar-SA')}</div>
                      <div className="text-sm text-muted-foreground">{booking.time}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          booking.status === 'completed'
                            ? 'bg-blue-100 text-blue-700'
                            : booking.status === 'confirmed'
                              ? 'bg-green-100 text-green-700'
                              : booking.status === 'cancelled'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {statusLabels[booking.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {booking.status === 'pending' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600 hover:text-green-700"
                            onClick={() => handleConfirm(booking)}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleCancel(booking)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(booking)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
