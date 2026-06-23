/*
  Extra demo data for SmileHouseDB.
  Safe to run more than once. It only inserts missing records.
*/

USE SmileHouseDB;
GO

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Username = N'dr.lina')
    INSERT INTO dbo.Users (Username, PasswordHash, FullName, Phone, Role)
    VALUES (N'dr.lina', N'123', N'د. لينا خالد', N'0922222222', N'doctor');

IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Username = N'dr.nour')
    INSERT INTO dbo.Users (Username, PasswordHash, FullName, Phone, Role)
    VALUES (N'dr.nour', N'123', N'د. نور حسن', N'0933333333', N'doctor');

IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Username = N'dr.hala')
    INSERT INTO dbo.Users (Username, PasswordHash, FullName, Phone, Role)
    VALUES (N'dr.hala', N'123', N'الأخصائية هالة يوسف', N'0944444444', N'doctor');
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Services WHERE NameAr = N'ليزر الوجه')
    INSERT INTO dbo.Services (DepartmentId, NameAr, NameEn, DescriptionAr, Price, DurationMinutes, ImageUrl)
    SELECT DepartmentId, N'ليزر الوجه', N'Face Laser',
           N'جلسة لطيفة وسريعة لإزالة شعر الوجه مع عناية بعد الجلسة.', 180.00, 30,
           N'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=400&h=300&fit=crop'
    FROM dbo.Departments WHERE Code = N'laser';

IF NOT EXISTS (SELECT 1 FROM dbo.Services WHERE NameAr = N'تنظيف بشرة عميق')
    INSERT INTO dbo.Services (DepartmentId, NameAr, NameEn, DescriptionAr, Price, DurationMinutes, ImageUrl)
    SELECT DepartmentId, N'تنظيف بشرة عميق', N'Deep Facial Cleaning',
           N'تنظيف عميق للبشرة مع بخار وإزالة شوائب وماسك ترطيب مناسب.', 220.00, 45,
           N'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=300&fit=crop'
    FROM dbo.Departments WHERE Code = N'skincare';

IF NOT EXISTS (SELECT 1 FROM dbo.Services WHERE NameAr = N'جلسة هيدرافيشل')
    INSERT INTO dbo.Services (DepartmentId, NameAr, NameEn, DescriptionAr, Price, DurationMinutes, ImageUrl)
    SELECT DepartmentId, N'جلسة هيدرافيشل', N'Hydrafacial',
           N'ترطيب وتنقية للبشرة للحصول على نضارة فورية ومظهر صحي.', 350.00, 50,
           N'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=400&h=300&fit=crop'
    FROM dbo.Departments WHERE Code = N'skincare';

IF NOT EXISTS (SELECT 1 FROM dbo.Services WHERE NameAr = N'علاج حب الشباب')
    INSERT INTO dbo.Services (DepartmentId, NameAr, NameEn, DescriptionAr, Price, DurationMinutes, ImageUrl)
    SELECT DepartmentId, N'علاج حب الشباب', N'Acne Treatment',
           N'خطة علاجية بإشراف طبي لتخفيف الحبوب وآثارها حسب حالة البشرة.', 300.00, 40,
           N'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=400&h=300&fit=crop'
    FROM dbo.Departments WHERE Code = N'dermatology';

IF NOT EXISTS (SELECT 1 FROM dbo.Services WHERE NameAr = N'استشارة بوتوكس وفيلر')
    INSERT INTO dbo.Services (DepartmentId, NameAr, NameEn, DescriptionAr, Price, DurationMinutes, ImageUrl)
    SELECT DepartmentId, N'استشارة بوتوكس وفيلر', N'Botox and Filler Consultation',
           N'استشارة تجميلية لتحديد الاحتياج الأنسب للوجه بطريقة طبيعية ومتوازنة.', 150.00, 30,
           N'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400&h=300&fit=crop'
    FROM dbo.Departments WHERE Code = N'cosmetic';

IF NOT EXISTS (SELECT 1 FROM dbo.Services WHERE NameAr = N'تبييض الأسنان')
    INSERT INTO dbo.Services (DepartmentId, NameAr, NameEn, DescriptionAr, Price, DurationMinutes, ImageUrl)
    SELECT DepartmentId, N'تبييض الأسنان', N'Teeth Whitening',
           N'جلسة تبييض أسنان احترافية للحصول على ابتسامة أكثر إشراقا.', 450.00, 60,
           N'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?w=400&h=300&fit=crop'
    FROM dbo.Departments WHERE Code = N'dental';

IF NOT EXISTS (SELECT 1 FROM dbo.Services WHERE NameAr = N'مساج استرخاء')
    INSERT INTO dbo.Services (DepartmentId, NameAr, NameEn, DescriptionAr, Price, DurationMinutes, ImageUrl)
    SELECT DepartmentId, N'مساج استرخاء', N'Relaxing Massage',
           N'جلسة مساج تساعد على الاسترخاء وتخفيف التوتر العضلي.', 180.00, 45,
           N'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop'
    FROM dbo.Departments WHERE Code = N'hijama-massage';

IF NOT EXISTS (SELECT 1 FROM dbo.Services WHERE NameAr = N'جل أظافر')
    INSERT INTO dbo.Services (DepartmentId, NameAr, NameEn, DescriptionAr, Price, DurationMinutes, ImageUrl)
    SELECT DepartmentId, N'جل أظافر', N'Gel Nails',
           N'تركيب جل أظافر بتصاميم أنيقة وثبات عالي.', 160.00, 50,
           N'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=300&fit=crop'
    FROM dbo.Departments WHERE Code = N'nails';
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Doctors WHERE FullName = N'د. لينا خالد')
    INSERT INTO dbo.Doctors (UserId, DepartmentId, FullName, Phone, Specialization, ImageUrl)
    SELECT u.UserId, d.DepartmentId, N'د. لينا خالد', N'0922222222', N'تجميل وبشرة',
           N'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=400&fit=crop'
    FROM dbo.Users u CROSS JOIN dbo.Departments d
    WHERE u.Username = N'dr.lina' AND d.Code = N'cosmetic';

IF NOT EXISTS (SELECT 1 FROM dbo.Doctors WHERE FullName = N'د. نور حسن')
    INSERT INTO dbo.Doctors (UserId, DepartmentId, FullName, Phone, Specialization, ImageUrl)
    SELECT u.UserId, d.DepartmentId, N'د. نور حسن', N'0933333333', N'أسنان تجميلية',
           N'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=400&fit=crop'
    FROM dbo.Users u CROSS JOIN dbo.Departments d
    WHERE u.Username = N'dr.nour' AND d.Code = N'dental';

IF NOT EXISTS (SELECT 1 FROM dbo.Doctors WHERE FullName = N'الأخصائية هالة يوسف')
    INSERT INTO dbo.Doctors (UserId, DepartmentId, FullName, Phone, Specialization, ImageUrl)
    SELECT u.UserId, d.DepartmentId, N'الأخصائية هالة يوسف', N'0944444444', N'مساج وأظافر',
           N'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=400&h=400&fit=crop'
    FROM dbo.Users u CROSS JOIN dbo.Departments d
    WHERE u.Username = N'dr.hala' AND d.Code = N'hijama-massage';
GO

INSERT INTO dbo.DoctorServices (DoctorId, ServiceId)
SELECT doc.DoctorId, svc.ServiceId
FROM dbo.Doctors doc
JOIN dbo.Services svc ON
    (doc.FullName = N'د. سارة أحمد' AND svc.NameAr IN (N'ليزر إزالة الشعر', N'ليزر الوجه', N'علاج البشرة', N'علاج حب الشباب', N'جلسة هيدرافيشل'))
 OR (doc.FullName = N'د. لينا خالد' AND svc.NameAr IN (N'تنظيف بشرة عميق', N'جلسة هيدرافيشل', N'استشارة بوتوكس وفيلر'))
 OR (doc.FullName = N'د. نور حسن' AND svc.NameAr IN (N'تبييض الأسنان'))
 OR (doc.FullName = N'الأخصائية هالة يوسف' AND svc.NameAr IN (N'مساج استرخاء', N'جل أظافر'))
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.DoctorServices existing
    WHERE existing.DoctorId = doc.DoctorId AND existing.ServiceId = svc.ServiceId
);
GO

INSERT INTO dbo.DoctorAvailability (DoctorId, DayOfWeek, StartTime, EndTime)
SELECT doc.DoctorId, days.DayOfWeek, days.StartTime, days.EndTime
FROM dbo.Doctors doc
CROSS APPLY (
    SELECT 0 AS DayOfWeek, CAST('09:00' AS TIME) AS StartTime, CAST('15:00' AS TIME) AS EndTime UNION ALL
    SELECT 1, CAST('09:00' AS TIME), CAST('15:00' AS TIME) UNION ALL
    SELECT 2, CAST('09:00' AS TIME), CAST('15:00' AS TIME) UNION ALL
    SELECT 3, CAST('15:00' AS TIME), CAST('21:00' AS TIME) UNION ALL
    SELECT 4, CAST('15:00' AS TIME), CAST('21:00' AS TIME)
) days
WHERE doc.FullName IN (N'د. لينا خالد', N'د. نور حسن', N'الأخصائية هالة يوسف')
  AND NOT EXISTS (
      SELECT 1 FROM dbo.DoctorAvailability a
      WHERE a.DoctorId = doc.DoctorId
        AND a.DayOfWeek = days.DayOfWeek
        AND a.StartTime = days.StartTime
        AND a.EndTime = days.EndTime
  );
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE NameAr = N'واقي شمس SPF 50')
    INSERT INTO dbo.Products (NameAr, DescriptionAr, Price, Category, ImageUrl, InStock)
    VALUES (N'واقي شمس SPF 50', N'حماية عالية من الشمس بملمس لطيف على البشرة.', 110.00, N'العناية بالبشرة',
            N'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=300&fit=crop', 1);

IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE NameAr = N'ماسك ترميم الشعر')
    INSERT INTO dbo.Products (NameAr, DescriptionAr, Price, Category, ImageUrl, InStock)
    VALUES (N'ماسك ترميم الشعر', N'ماسك مغذ للشعر الجاف والمتعب.', 140.00, N'العناية بالشعر',
            N'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=400&h=300&fit=crop', 1);

IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE NameAr = N'زيت عناية بالأظافر')
    INSERT INTO dbo.Products (NameAr, DescriptionAr, Price, Category, ImageUrl, InStock)
    VALUES (N'زيت عناية بالأظافر', N'زيت مرطب يساعد على تقوية الأظافر والجلد المحيط بها.', 55.00, N'الأظافر',
            N'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=300&fit=crop', 1);
GO
