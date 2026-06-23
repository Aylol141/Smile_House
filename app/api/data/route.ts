// @ts-nocheck
import { NextResponse } from 'next/server';
import { dbId, ensureExtraTables, getPool, mapUser } from '@/lib/sql-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const toDate = (value: unknown) => value ? new Date(value as string | Date).toISOString().slice(0, 10) : '';
const toTime = (value: unknown) => {
  if (!value) return '';
  if (value instanceof Date) return value.toISOString().slice(11, 16);
  return String(value).slice(0, 5);
};

export async function GET() {
  try {
    await ensureExtraTables();
    const pool = await getPool();

    const [
      usersResult,
      servicesResult,
      doctorsResult,
      doctorServicesResult,
      availabilityResult,
      productsResult,
      appointmentsResult,
      reportsResult,
      ordersResult,
      orderItemsResult,
      messagesResult,
      bookingsResult,
    ] = await Promise.all([
      pool.request().query('SELECT UserId, Username, PasswordHash, FullName, ISNULL(Phone, N\'\') AS Phone, Role, CreatedAt FROM dbo.Users WHERE IsActive = 1'),
      pool.request().query(`
SELECT s.ServiceId, s.NameAr, s.NameEn, s.DescriptionAr, s.Price, s.DurationMinutes, ISNULL(s.ImageUrl, N'') AS ImageUrl, d.Code AS DepartmentCode
FROM dbo.Services s
JOIN dbo.Departments d ON d.DepartmentId = s.DepartmentId
WHERE s.IsActive = 1
ORDER BY s.ServiceId
`),
      pool.request().query(`
SELECT doc.DoctorId, doc.UserId, doc.FullName, ISNULL(doc.Phone, N'') AS Phone, doc.Specialization, ISNULL(doc.ImageUrl, N'') AS ImageUrl, d.Code AS DepartmentCode
FROM dbo.Doctors doc
JOIN dbo.Departments d ON d.DepartmentId = doc.DepartmentId
WHERE doc.IsActive = 1
ORDER BY doc.DoctorId
`),
      pool.request().query('SELECT DoctorId, ServiceId FROM dbo.DoctorServices'),
      pool.request().query('SELECT DoctorId, DayOfWeek, StartTime, EndTime FROM dbo.DoctorAvailability ORDER BY DoctorId, DayOfWeek, StartTime'),
      pool.request().query('SELECT ProductId, NameAr, DescriptionAr, Price, Category, ISNULL(ImageUrl, N\'\') AS ImageUrl, InStock FROM dbo.Products ORDER BY ProductId'),
      pool.request().query(`
SELECT a.AppointmentId, a.PatientId, a.PatientName, a.PatientPhone, a.DoctorId, a.ServiceId,
       a.AppointmentDate, a.AppointmentTime, a.Status, a.PaymentStatus, a.PaymentMethod,
       a.PatientNotes, a.DoctorReport, a.IsFollowUp, a.CreatedAt,
       doc.FullName AS DoctorName, s.NameAr AS ServiceName
FROM dbo.Appointments a
JOIN dbo.Doctors doc ON doc.DoctorId = a.DoctorId
JOIN dbo.Services s ON s.ServiceId = a.ServiceId
ORDER BY a.AppointmentDate DESC, a.AppointmentTime DESC
`),
      pool.request().query(`
SELECT r.ReportId, r.AppointmentId, r.PatientId, r.DoctorId, r.ServiceId, r.ReportText, r.ReportDate, r.CreatedAt,
       u.FullName AS PatientName, d.FullName AS DoctorName, s.NameAr AS ServiceName
FROM dbo.PatientReports r
LEFT JOIN dbo.Users u ON u.UserId = r.PatientId
JOIN dbo.Doctors d ON d.DoctorId = r.DoctorId
JOIN dbo.Services s ON s.ServiceId = r.ServiceId
ORDER BY r.CreatedAt DESC
`),
      pool.request().query('SELECT OrderId, OrderNumber, CustomerName, CustomerPhone, CustomerAddress, TotalPrice, PaymentMethod, PaymentStatus, Status, CreatedAt FROM dbo.Orders ORDER BY CreatedAt DESC'),
      pool.request().query('SELECT OrderId, ProductId, ProductName, UnitPrice, Quantity FROM dbo.OrderItems ORDER BY OrderItemId'),
      pool.request().query('SELECT MessageId, FullName, Phone, MessageText, IsRead, CreatedAt FROM dbo.ContactMessages ORDER BY CreatedAt DESC'),
      pool.request().query('SELECT BookingId, ServiceId, ServiceName, CustomerName, CustomerPhone, BookingDate, BookingTime, Status, CreatedAt FROM dbo.Bookings ORDER BY CreatedAt DESC'),
    ]);

    const users = usersResult.recordset.map(mapUser);
    const services = servicesResult.recordset.map((row) => ({
      id: dbId('srv', row.ServiceId),
      name: row.NameAr,
      nameEn: row.NameEn || undefined,
      description: row.DescriptionAr,
      price: Number(row.Price),
      duration: row.DurationMinutes,
      department: row.DepartmentCode,
      image: row.ImageUrl,
    }));

    const serviceIdsByDoctor = new Map<number, string[]>();
    doctorServicesResult.recordset.forEach((row) => {
      const doctorId = Number(row.DoctorId);
      const list = serviceIdsByDoctor.get(doctorId) || [];
      list.push(dbId('srv', row.ServiceId));
      serviceIdsByDoctor.set(doctorId, list);
    });

    const availabilityByDoctor = new Map<number, unknown[]>();
    availabilityResult.recordset.forEach((row) => {
      const doctorId = Number(row.DoctorId);
      const list = availabilityByDoctor.get(doctorId) || [];
      list.push({
        dayOfWeek: row.DayOfWeek,
        startTime: toTime(row.StartTime),
        endTime: toTime(row.EndTime),
      });
      availabilityByDoctor.set(doctorId, list);
    });

    const doctors = doctorsResult.recordset.map((row) => ({
      id: dbId('doc', row.DoctorId),
      name: row.FullName,
      phone: row.Phone,
      specialization: row.Specialization,
      department: row.DepartmentCode,
      serviceIds: serviceIdsByDoctor.get(Number(row.DoctorId)) || [],
      image: row.ImageUrl,
      availability: availabilityByDoctor.get(Number(row.DoctorId)) || [],
    }));

    const products = productsResult.recordset.map((row) => ({
      id: dbId('prd', row.ProductId),
      name: row.NameAr,
      description: row.DescriptionAr,
      price: Number(row.Price),
      category: row.Category,
      image: row.ImageUrl,
      inStock: Boolean(row.InStock),
    }));

    const appointments = appointmentsResult.recordset.map((row) => ({
      id: dbId('app', row.AppointmentId),
      patientId: dbId('db', row.PatientId),
      patientName: row.PatientName,
      patientPhone: row.PatientPhone,
      serviceId: dbId('srv', row.ServiceId),
      serviceName: row.ServiceName,
      doctorId: dbId('doc', row.DoctorId),
      doctorName: row.DoctorName,
      date: toDate(row.AppointmentDate),
      time: toTime(row.AppointmentTime),
      status: row.Status,
      paymentStatus: row.PaymentStatus,
      paymentMethod: row.PaymentMethod,
      patientNotes: row.PatientNotes || undefined,
      doctorReport: row.DoctorReport || undefined,
      createdAt: new Date(row.CreatedAt).toISOString(),
      isFollowUp: Boolean(row.IsFollowUp),
    }));

    const patientReports = reportsResult.recordset.map((row) => ({
      id: dbId('rep', row.ReportId),
      appointmentId: dbId('app', row.AppointmentId),
      patientId: dbId('db', row.PatientId),
      patientName: row.PatientName || '',
      doctorId: dbId('doc', row.DoctorId),
      doctorName: row.DoctorName,
      serviceName: row.ServiceName,
      report: row.ReportText,
      date: toDate(row.ReportDate),
      createdAt: new Date(row.CreatedAt).toISOString(),
    }));

    const itemsByOrder = new Map<number, unknown[]>();
    orderItemsResult.recordset.forEach((row) => {
      const list = itemsByOrder.get(row.OrderId) || [];
      list.push({
        product: {
          id: dbId('prd', row.ProductId),
          name: row.ProductName,
          description: '',
          price: Number(row.UnitPrice),
          category: '',
          image: '',
          inStock: true,
        },
        quantity: row.Quantity,
      });
      itemsByOrder.set(row.OrderId, list);
    });

    const orders = ordersResult.recordset.map((row) => ({
      id: dbId('ord', row.OrderId),
      orderNumber: row.OrderNumber,
      customerName: row.CustomerName,
      customerPhone: row.CustomerPhone,
      customerAddress: row.CustomerAddress,
      items: itemsByOrder.get(row.OrderId) || [],
      totalPrice: Number(row.TotalPrice),
      paymentMethod: row.PaymentMethod,
      paymentStatus: row.PaymentStatus,
      status: row.Status,
      createdAt: new Date(row.CreatedAt).toISOString(),
    }));

    const messages = messagesResult.recordset.map((row) => ({
      id: dbId('msg', row.MessageId),
      name: row.FullName,
      phone: row.Phone,
      message: row.MessageText,
      read: Boolean(row.IsRead),
      createdAt: new Date(row.CreatedAt).toISOString(),
    }));

    const bookings = bookingsResult.recordset.map((row) => ({
      id: dbId('book', row.BookingId),
      serviceId: row.ServiceId ? dbId('srv', row.ServiceId) : '',
      serviceName: row.ServiceName,
      customerName: row.CustomerName,
      customerPhone: row.CustomerPhone,
      date: toDate(row.BookingDate),
      time: toTime(row.BookingTime),
      status: row.Status,
      createdAt: new Date(row.CreatedAt).toISOString(),
    }));

    return NextResponse.json({
      users,
      services,
      doctors,
      products,
      appointments,
      patientReports,
      orders,
      messages,
      bookings,
    });
  } catch (error) {
    console.error('Data API error:', error);
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 });
  }
}
