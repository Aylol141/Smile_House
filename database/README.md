# Smile House SQL Server Database

هذه الملفات مخصصة للتشغيل من خلال SQL Server Management Studio (SSMS).

## طريقة التشغيل

1. افتحي SSMS واتصلي بالسيرفر المحلي أو السيرفر المطلوب.
2. افتحي الملف `01_create_database.sql`.
3. نفذي الملف كاملًا. هذا الملف يحذف قاعدة `SmileHouseDB` إذا كانت موجودة ثم ينشئها من جديد.
4. افتحي الملف `02_seed_data.sql`.
5. نفذي الملف لإضافة بيانات تجريبية أولية.

## محتوى القاعدة

- `Departments`: الأقسام.
- `Users`: حسابات الأدمن، السكرتيرة، الطبيب، والمريض.
- `Services`: الخدمات الطبية/التجميلية.
- `Doctors`: بيانات الأطباء.
- `DoctorServices`: ربط الأطباء بالخدمات.
- `DoctorAvailability`: أوقات دوام الأطباء.
- `Appointments`: المواعيد والحجوزات.
- `PatientReports`: تقارير المرضى.
- `Products`: المنتجات.
- `Orders` و `OrderItems`: طلبات المتجر.
- `ContactMessages`: رسائل التواصل.

## ملاحظة

تم حذف إعدادات Prisma القديمة من المشروع حتى تكون قاعدة البيانات الجديدة SQL Server واضحة ومباشرة عبر SSMS.
