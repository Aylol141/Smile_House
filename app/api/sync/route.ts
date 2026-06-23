// @ts-nocheck
import { NextResponse } from 'next/server';
import { createPatientUser, dbId, ensureExtraTables, getPool, numericId, sql } from '@/lib/sql-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const toIso = (value: unknown) => new Date(value as string | Date).toISOString();

function serviceRow(row: any, department: string) {
  return {
    id: dbId('srv', row.ServiceId),
    name: row.NameAr,
    nameEn: row.NameEn || undefined,
    description: row.DescriptionAr,
    price: Number(row.Price),
    duration: row.DurationMinutes,
    department,
    image: row.ImageUrl || '',
  };
}

function productRow(row: any) {
  return {
    id: dbId('prd', row.ProductId),
    name: row.NameAr,
    description: row.DescriptionAr,
    price: Number(row.Price),
    category: row.Category,
    image: row.ImageUrl || '',
    inStock: Boolean(row.InStock),
  };
}

function appointmentRow(row: any, data: any) {
  return {
    ...data,
    id: dbId('app', row.AppointmentId),
    patientId: row.PatientId ? dbId('db', row.PatientId) : data.patientId,
    status: row.Status,
    paymentStatus: row.PaymentStatus,
    createdAt: toIso(row.CreatedAt),
  };
}

function bookingRow(row: any, data: any) {
  return {
    ...data,
    id: dbId('book', row.BookingId),
    serviceId: row.ServiceId ? dbId('srv', row.ServiceId) : data.serviceId,
    status: row.Status,
    createdAt: toIso(row.CreatedAt),
  };
}

function messageRow(row: any) {
  return {
    id: dbId('msg', row.MessageId),
    name: row.FullName,
    phone: row.Phone,
    message: row.MessageText,
    read: Boolean(row.IsRead),
    createdAt: toIso(row.CreatedAt),
  };
}

function orderRow(row: any, data: any) {
  return {
    ...data,
    id: dbId('ord', row.OrderId),
    orderNumber: row.OrderNumber,
    status: row.Status,
    paymentStatus: row.PaymentStatus,
    createdAt: toIso(row.CreatedAt),
  };
}

function reportRow(row: any, data: any) {
  return {
    ...data,
    id: dbId('rep', row.ReportId),
    createdAt: toIso(row.CreatedAt),
  };
}

async function departmentId(pool: any, code: string) {
  const result = await pool.request()
    .input('code', sql.NVarChar(50), code)
    .query('SELECT DepartmentId FROM dbo.Departments WHERE Code = @code');

  return result.recordset[0]?.DepartmentId || null;
}

export async function POST(request: Request) {
  try {
    await ensureExtraTables();
    const { entity, action, data } = await request.json();
    const pool = await getPool();

    if (entity === 'patient' && action === 'create') {
      const result = await createPatientUser({
        username: data.username,
        password: data.password,
        name: data.name,
        phone: data.phone,
      });

      if (result.error) {
        return NextResponse.json({ error: result.error }, { status: 409 });
      }

      return NextResponse.json({ item: result.user });
    }

    if (entity === 'service') {
      if (action === 'create') {
        const depId = await departmentId(pool, data.department);
        const result = await pool.request()
          .input('departmentId', sql.Int, depId)
          .input('name', sql.NVarChar(150), data.name)
          .input('nameEn', sql.NVarChar(150), data.nameEn || null)
          .input('description', sql.NVarChar(sql.MAX), data.description)
          .input('price', sql.Decimal(10, 2), data.price)
          .input('duration', sql.Int, data.duration)
          .input('image', sql.NVarChar(500), data.image || '')
          .query(`
INSERT INTO dbo.Services (DepartmentId, NameAr, NameEn, DescriptionAr, Price, DurationMinutes, ImageUrl)
OUTPUT inserted.ServiceId, inserted.NameAr, inserted.NameEn, inserted.DescriptionAr, inserted.Price, inserted.DurationMinutes, inserted.ImageUrl
VALUES (@departmentId, @name, @nameEn, @description, @price, @duration, @image);
`);
        return NextResponse.json({ item: serviceRow(result.recordset[0], data.department) });
      }

      if (action === 'update') {
        const id = numericId(data.id);
        const depId = data.department ? await departmentId(pool, data.department) : null;
        const result = await pool.request()
          .input('id', sql.Int, id)
          .input('departmentId', sql.Int, depId)
          .input('name', sql.NVarChar(150), data.name ?? null)
          .input('nameEn', sql.NVarChar(150), data.nameEn ?? null)
          .input('description', sql.NVarChar(sql.MAX), data.description ?? null)
          .input('price', sql.Decimal(10, 2), data.price ?? null)
          .input('duration', sql.Int, data.duration ?? null)
          .input('image', sql.NVarChar(500), data.image ?? null)
          .query(`
UPDATE dbo.Services
SET DepartmentId = COALESCE(@departmentId, DepartmentId),
    NameAr = COALESCE(@name, NameAr),
    NameEn = @nameEn,
    DescriptionAr = COALESCE(@description, DescriptionAr),
    Price = COALESCE(@price, Price),
    DurationMinutes = COALESCE(@duration, DurationMinutes),
    ImageUrl = COALESCE(@image, ImageUrl),
    UpdatedAt = SYSUTCDATETIME()
OUTPUT inserted.ServiceId, inserted.NameAr, inserted.NameEn, inserted.DescriptionAr, inserted.Price, inserted.DurationMinutes, inserted.ImageUrl
WHERE ServiceId = @id;
`);
        return NextResponse.json({ item: serviceRow(result.recordset[0], data.department) });
      }

      if (action === 'delete') {
        await pool.request().input('id', sql.Int, numericId(data.id)).query('UPDATE dbo.Services SET IsActive = 0, UpdatedAt = SYSUTCDATETIME() WHERE ServiceId = @id');
        return NextResponse.json({ ok: true });
      }
    }

    if (entity === 'product') {
      if (action === 'create') {
        const result = await pool.request()
          .input('name', sql.NVarChar(150), data.name)
          .input('description', sql.NVarChar(sql.MAX), data.description)
          .input('price', sql.Decimal(10, 2), data.price)
          .input('category', sql.NVarChar(100), data.category)
          .input('image', sql.NVarChar(500), data.image || '')
          .input('inStock', sql.Bit, data.inStock ? 1 : 0)
          .query(`
INSERT INTO dbo.Products (NameAr, DescriptionAr, Price, Category, ImageUrl, InStock)
OUTPUT inserted.ProductId, inserted.NameAr, inserted.DescriptionAr, inserted.Price, inserted.Category, inserted.ImageUrl, inserted.InStock
VALUES (@name, @description, @price, @category, @image, @inStock);
`);
        return NextResponse.json({ item: productRow(result.recordset[0]) });
      }

      if (action === 'update') {
        const result = await pool.request()
          .input('id', sql.Int, numericId(data.id))
          .input('name', sql.NVarChar(150), data.name ?? null)
          .input('description', sql.NVarChar(sql.MAX), data.description ?? null)
          .input('price', sql.Decimal(10, 2), data.price ?? null)
          .input('category', sql.NVarChar(100), data.category ?? null)
          .input('image', sql.NVarChar(500), data.image ?? null)
          .input('inStock', sql.Bit, data.inStock == null ? null : data.inStock ? 1 : 0)
          .query(`
UPDATE dbo.Products
SET NameAr = COALESCE(@name, NameAr),
    DescriptionAr = COALESCE(@description, DescriptionAr),
    Price = COALESCE(@price, Price),
    Category = COALESCE(@category, Category),
    ImageUrl = COALESCE(@image, ImageUrl),
    InStock = COALESCE(@inStock, InStock),
    UpdatedAt = SYSUTCDATETIME()
OUTPUT inserted.ProductId, inserted.NameAr, inserted.DescriptionAr, inserted.Price, inserted.Category, inserted.ImageUrl, inserted.InStock
WHERE ProductId = @id;
`);
        return NextResponse.json({ item: productRow(result.recordset[0]) });
      }

      if (action === 'delete') {
        await pool.request().input('id', sql.Int, numericId(data.id)).query('DELETE FROM dbo.Products WHERE ProductId = @id');
        return NextResponse.json({ ok: true });
      }
    }

    if (entity === 'appointment') {
      if (action === 'create') {
        const result = await pool.request()
          .input('patientId', sql.Int, numericId(data.patientId))
          .input('patientName', sql.NVarChar(150), data.patientName)
          .input('patientPhone', sql.NVarChar(30), data.patientPhone)
          .input('doctorId', sql.Int, numericId(data.doctorId))
          .input('serviceId', sql.Int, numericId(data.serviceId))
          .input('date', sql.Date, data.date)
          .input('time', sql.VarChar(8), data.time)
          .input('paymentStatus', sql.NVarChar(20), data.paymentStatus || 'unpaid')
          .input('paymentMethod', sql.NVarChar(20), data.paymentMethod || 'cash')
          .input('patientNotes', sql.NVarChar(sql.MAX), data.patientNotes || null)
          .input('isFollowUp', sql.Bit, data.isFollowUp ? 1 : 0)
          .query(`
INSERT INTO dbo.Appointments (PatientId, PatientName, PatientPhone, DoctorId, ServiceId, AppointmentDate, AppointmentTime, PaymentStatus, PaymentMethod, PatientNotes, IsFollowUp)
OUTPUT inserted.AppointmentId, inserted.PatientId, inserted.Status, inserted.PaymentStatus, inserted.CreatedAt
VALUES (@patientId, @patientName, @patientPhone, @doctorId, @serviceId, @date, @time, @paymentStatus, @paymentMethod, @patientNotes, @isFollowUp);
`);
        return NextResponse.json({ item: appointmentRow(result.recordset[0], data) });
      }

      if (action === 'status') {
        await pool.request()
          .input('id', sql.Int, numericId(data.id))
          .input('status', sql.NVarChar(20), data.status)
          .query('UPDATE dbo.Appointments SET Status = @status, UpdatedAt = SYSUTCDATETIME() WHERE AppointmentId = @id');
        return NextResponse.json({ ok: true });
      }

      if (action === 'payment') {
        await pool.request()
          .input('id', sql.Int, numericId(data.id))
          .input('paymentStatus', sql.NVarChar(20), data.paymentStatus)
          .query('UPDATE dbo.Appointments SET PaymentStatus = @paymentStatus, UpdatedAt = SYSUTCDATETIME() WHERE AppointmentId = @id');
        return NextResponse.json({ ok: true });
      }

      if (action === 'doctorReport') {
        await pool.request()
          .input('id', sql.Int, numericId(data.id))
          .input('report', sql.NVarChar(sql.MAX), data.report)
          .query('UPDATE dbo.Appointments SET DoctorReport = @report, Status = N\'completed\', UpdatedAt = SYSUTCDATETIME() WHERE AppointmentId = @id');
        return NextResponse.json({ ok: true });
      }

      if (action === 'delete') {
        await pool.request().input('id', sql.Int, numericId(data.id)).query('DELETE FROM dbo.Appointments WHERE AppointmentId = @id');
        return NextResponse.json({ ok: true });
      }
    }

    if (entity === 'booking') {
      if (action === 'create') {
        const result = await pool.request()
          .input('serviceId', sql.Int, numericId(data.serviceId))
          .input('serviceName', sql.NVarChar(150), data.serviceName)
          .input('customerName', sql.NVarChar(150), data.customerName)
          .input('customerPhone', sql.NVarChar(30), data.customerPhone)
          .input('date', sql.Date, data.date)
          .input('time', sql.VarChar(8), data.time)
          .query(`
INSERT INTO dbo.Bookings (ServiceId, ServiceName, CustomerName, CustomerPhone, BookingDate, BookingTime)
OUTPUT inserted.BookingId, inserted.ServiceId, inserted.Status, inserted.CreatedAt
VALUES (@serviceId, @serviceName, @customerName, @customerPhone, @date, @time);
`);
        return NextResponse.json({ item: bookingRow(result.recordset[0], data) });
      }

      if (action === 'status') {
        await pool.request()
          .input('id', sql.Int, numericId(data.id))
          .input('status', sql.NVarChar(20), data.status)
          .query('UPDATE dbo.Bookings SET Status = @status WHERE BookingId = @id');
        return NextResponse.json({ ok: true });
      }

      if (action === 'delete') {
        await pool.request().input('id', sql.Int, numericId(data.id)).query('DELETE FROM dbo.Bookings WHERE BookingId = @id');
        return NextResponse.json({ ok: true });
      }
    }

    if (entity === 'message') {
      if (action === 'create') {
        const result = await pool.request()
          .input('name', sql.NVarChar(150), data.name)
          .input('phone', sql.NVarChar(30), data.phone)
          .input('message', sql.NVarChar(sql.MAX), data.message)
          .query(`
INSERT INTO dbo.ContactMessages (FullName, Phone, MessageText)
OUTPUT inserted.MessageId, inserted.FullName, inserted.Phone, inserted.MessageText, inserted.IsRead, inserted.CreatedAt
VALUES (@name, @phone, @message);
`);
        return NextResponse.json({ item: messageRow(result.recordset[0]) });
      }

      if (action === 'read') {
        await pool.request().input('id', sql.Int, numericId(data.id)).query('UPDATE dbo.ContactMessages SET IsRead = 1 WHERE MessageId = @id');
        return NextResponse.json({ ok: true });
      }

      if (action === 'delete') {
        await pool.request().input('id', sql.Int, numericId(data.id)).query('DELETE FROM dbo.ContactMessages WHERE MessageId = @id');
        return NextResponse.json({ ok: true });
      }
    }

    if (entity === 'order') {
      if (action === 'create') {
        const orderNumber = data.orderNumber || `SMH-${Date.now()}`;
        const result = await pool.request()
          .input('orderNumber', sql.NVarChar(40), orderNumber)
          .input('customerName', sql.NVarChar(150), data.customerName)
          .input('customerPhone', sql.NVarChar(30), data.customerPhone)
          .input('customerAddress', sql.NVarChar(300), data.customerAddress)
          .input('totalPrice', sql.Decimal(10, 2), data.totalPrice)
          .input('paymentMethod', sql.NVarChar(20), data.paymentMethod || 'manual')
          .input('paymentStatus', sql.NVarChar(20), data.paymentStatus || 'unpaid')
          .query(`
INSERT INTO dbo.Orders (OrderNumber, CustomerName, CustomerPhone, CustomerAddress, TotalPrice, PaymentMethod, PaymentStatus)
OUTPUT inserted.OrderId, inserted.OrderNumber, inserted.Status, inserted.PaymentStatus, inserted.CreatedAt
VALUES (@orderNumber, @customerName, @customerPhone, @customerAddress, @totalPrice, @paymentMethod, @paymentStatus);
`);
        const orderId = result.recordset[0].OrderId;

        for (const item of data.items || []) {
          const productId = numericId(item.product.id);
          if (!productId) continue;
          await pool.request()
            .input('orderId', sql.Int, orderId)
            .input('productId', sql.Int, productId)
            .input('productName', sql.NVarChar(150), item.product.name)
            .input('unitPrice', sql.Decimal(10, 2), item.product.price)
            .input('quantity', sql.Int, item.quantity)
            .query(`
INSERT INTO dbo.OrderItems (OrderId, ProductId, ProductName, UnitPrice, Quantity)
VALUES (@orderId, @productId, @productName, @unitPrice, @quantity);
`);
        }

        return NextResponse.json({ item: orderRow(result.recordset[0], { ...data, orderNumber }) });
      }

      if (action === 'status') {
        await pool.request()
          .input('id', sql.Int, numericId(data.id))
          .input('status', sql.NVarChar(20), data.status)
          .query('UPDATE dbo.Orders SET Status = @status, UpdatedAt = SYSUTCDATETIME() WHERE OrderId = @id');
        return NextResponse.json({ ok: true });
      }
    }

    if (entity === 'report' && action === 'create') {
      const result = await pool.request()
        .input('appointmentId', sql.Int, numericId(data.appointmentId))
        .input('patientId', sql.Int, numericId(data.patientId))
        .input('doctorId', sql.Int, numericId(data.doctorId))
        .input('serviceId', sql.Int, numericId(data.serviceId))
        .input('report', sql.NVarChar(sql.MAX), data.report)
        .input('date', sql.Date, data.date)
        .query(`
INSERT INTO dbo.PatientReports (AppointmentId, PatientId, DoctorId, ServiceId, ReportText, ReportDate)
OUTPUT inserted.ReportId, inserted.CreatedAt
VALUES (@appointmentId, @patientId, @doctorId, @serviceId, @report, @date);
`);
      return NextResponse.json({ item: reportRow(result.recordset[0], data) });
    }

    if (entity === 'doctorAvailability' && action === 'update') {
      const doctorId = numericId(data.doctorId);
      await pool.request().input('doctorId', sql.Int, doctorId).query('DELETE FROM dbo.DoctorAvailability WHERE DoctorId = @doctorId');
      for (const availability of data.availability || []) {
        await pool.request()
          .input('doctorId', sql.Int, doctorId)
          .input('dayOfWeek', sql.TinyInt, availability.dayOfWeek)
          .input('startTime', sql.VarChar(8), availability.startTime)
          .input('endTime', sql.VarChar(8), availability.endTime)
          .query('INSERT INTO dbo.DoctorAvailability (DoctorId, DayOfWeek, StartTime, EndTime) VALUES (@doctorId, @dayOfWeek, @startTime, @endTime)');
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'UNKNOWN_OPERATION' }, { status: 400 });
  } catch (error) {
    console.error('Sync API error:', error);
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 });
  }
}
