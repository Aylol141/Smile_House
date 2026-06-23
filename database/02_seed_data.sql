/*
  Optional starter data for SmileHouseDB.
  Run after 01_create_database.sql in SSMS.

  Demo passwords are plain text only for graduation/demo use.
  In a real system, store a secure password hash instead.
*/

USE SmileHouseDB;
GO

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET ARITHABORT ON;
SET NUMERIC_ROUNDABORT OFF;
GO

INSERT INTO dbo.Departments (Code, NameAr)
VALUES
    (N'laser', N'قسم الليزر'),
    (N'dermatology', N'قسم الجلدية'),
    (N'cosmetic', N'قسم التجميل'),
    (N'dental', N'قسم الأسنان'),
    (N'hijama-massage', N'قسم الحجامة والمساج'),
    (N'nails', N'قسم الأظافر'),
    (N'skincare', N'قسم العناية بالبشرة');
GO

INSERT INTO dbo.Users (Username, PasswordHash, FullName, Phone, Role)
VALUES
    (N'admin', N'123', N'مدير النظام', N'0900000000', N'admin'),
    (N'secretary', N'123', N'سكرتيرة المركز', N'0911111111', N'secretary'),
    (N'dr.sara', N'123', N'د. سارة أحمد', N'0912345678', N'doctor');
GO

INSERT INTO dbo.Services (DepartmentId, NameAr, NameEn, DescriptionAr, Price, DurationMinutes, ImageUrl)
SELECT DepartmentId, N'ليزر إزالة الشعر', N'Laser Hair Removal',
       N'جلسة ليزر متقدمة لإزالة الشعر باستخدام أحدث الأجهزة.', 500.00, 60,
       N'https://images.unsplash.com/photo-1598524374912-6b0b0bde3288?w=400&h=300&fit=crop'
FROM dbo.Departments WHERE Code = N'laser';

INSERT INTO dbo.Services (DepartmentId, NameAr, NameEn, DescriptionAr, Price, DurationMinutes, ImageUrl)
SELECT DepartmentId, N'علاج البشرة', N'Skin Treatment',
       N'علاج متكامل لمشاكل البشرة المختلفة.', 350.00, 45,
       N'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=300&fit=crop'
FROM dbo.Departments WHERE Code = N'dermatology';
GO

INSERT INTO dbo.Doctors (UserId, DepartmentId, FullName, Phone, Specialization, ImageUrl)
SELECT u.UserId, d.DepartmentId, N'د. سارة أحمد', N'0912345678', N'جلدية وتجميل',
       N'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop'
FROM dbo.Users u
CROSS JOIN dbo.Departments d
WHERE u.Username = N'dr.sara' AND d.Code = N'dermatology';
GO

INSERT INTO dbo.DoctorServices (DoctorId, ServiceId)
SELECT doc.DoctorId, svc.ServiceId
FROM dbo.Doctors doc
CROSS JOIN dbo.Services svc
WHERE doc.FullName = N'د. سارة أحمد';
GO

INSERT INTO dbo.DoctorAvailability (DoctorId, DayOfWeek, StartTime, EndTime)
SELECT DoctorId, 0, '09:00', '15:00' FROM dbo.Doctors WHERE FullName = N'د. سارة أحمد'
UNION ALL
SELECT DoctorId, 1, '09:00', '15:00' FROM dbo.Doctors WHERE FullName = N'د. سارة أحمد'
UNION ALL
SELECT DoctorId, 2, '09:00', '15:00' FROM dbo.Doctors WHERE FullName = N'د. سارة أحمد'
UNION ALL
SELECT DoctorId, 3, '09:00', '15:00' FROM dbo.Doctors WHERE FullName = N'د. سارة أحمد'
UNION ALL
SELECT DoctorId, 4, '09:00', '15:00' FROM dbo.Doctors WHERE FullName = N'د. سارة أحمد';
GO

INSERT INTO dbo.Products (NameAr, DescriptionAr, Price, Category, ImageUrl, InStock)
VALUES
    (N'سيروم فيتامين C', N'سيروم للعناية بالبشرة وتوحيد اللون.', 120.00, N'العناية بالبشرة',
     N'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=300&fit=crop', 1),
    (N'كريم ترطيب', N'كريم ترطيب يومي مناسب لمعظم أنواع البشرة.', 95.00, N'العناية بالبشرة',
     N'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&h=300&fit=crop', 1);
GO
