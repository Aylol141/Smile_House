# SmileHouseDB ERD

هذا مخطط علاقات قاعدة البيانات الخاصة بمشروع سمايل هاوس. يمكن عرضه مباشرة في GitHub أو أي محرر يدعم Mermaid.

```mermaid
erDiagram
    Departments ||--o{ Services : contains
    Departments ||--o{ Doctors : has
    Users ||--o| Doctors : doctor_account
    Users ||--o{ Appointments : patient
    Doctors ||--o{ DoctorServices : provides
    Services ||--o{ DoctorServices : assigned_to
    Doctors ||--o{ DoctorAvailability : available_at
    Doctors ||--o{ Appointments : receives
    Services ||--o{ Appointments : booked_for
    Appointments ||--o{ PatientReports : has
    Users ||--o{ PatientReports : patient
    Doctors ||--o{ PatientReports : writes
    Services ||--o{ PatientReports : related_service
    Orders ||--o{ OrderItems : contains
    Products ||--o{ OrderItems : ordered_product

    Departments {
        int DepartmentId PK
        nvarchar Code UK
        nvarchar NameAr
        datetime2 CreatedAt
    }

    Users {
        int UserId PK
        nvarchar Username UK
        nvarchar PasswordHash
        nvarchar FullName
        nvarchar Phone UK
        nvarchar Role
        bit IsActive
        datetime2 CreatedAt
        datetime2 UpdatedAt
    }

    Services {
        int ServiceId PK
        int DepartmentId FK
        nvarchar NameAr
        nvarchar NameEn
        nvarchar DescriptionAr
        decimal Price
        int DurationMinutes
        nvarchar ImageUrl
        bit IsActive
        datetime2 CreatedAt
        datetime2 UpdatedAt
    }

    Doctors {
        int DoctorId PK
        int UserId FK
        int DepartmentId FK
        nvarchar FullName
        nvarchar Phone
        nvarchar Specialization
        nvarchar ImageUrl
        bit IsActive
        datetime2 CreatedAt
        datetime2 UpdatedAt
    }

    DoctorServices {
        int DoctorId PK, FK
        int ServiceId PK, FK
    }

    DoctorAvailability {
        int AvailabilityId PK
        int DoctorId FK
        tinyint DayOfWeek
        time StartTime
        time EndTime
    }

    Appointments {
        int AppointmentId PK
        int PatientId FK
        nvarchar PatientName
        nvarchar PatientPhone
        int DoctorId FK
        int ServiceId FK
        date AppointmentDate
        time AppointmentTime
        nvarchar Status
        nvarchar PaymentStatus
        nvarchar PaymentMethod
        nvarchar PatientNotes
        nvarchar DoctorReport
        bit IsFollowUp
        datetime2 CreatedAt
        datetime2 UpdatedAt
    }

    PatientReports {
        int ReportId PK
        int AppointmentId FK
        int PatientId FK
        int DoctorId FK
        int ServiceId FK
        nvarchar ReportText
        date ReportDate
        datetime2 CreatedAt
    }

    Products {
        int ProductId PK
        nvarchar NameAr
        nvarchar DescriptionAr
        decimal Price
        nvarchar Category
        nvarchar ImageUrl
        bit InStock
        datetime2 CreatedAt
        datetime2 UpdatedAt
    }

    Orders {
        int OrderId PK
        nvarchar OrderNumber UK
        nvarchar CustomerName
        nvarchar CustomerPhone
        nvarchar CustomerAddress
        decimal TotalPrice
        nvarchar PaymentMethod
        nvarchar PaymentStatus
        nvarchar Status
        datetime2 CreatedAt
        datetime2 UpdatedAt
    }

    OrderItems {
        int OrderItemId PK
        int OrderId FK
        int ProductId FK
        nvarchar ProductName
        decimal UnitPrice
        int Quantity
    }

    ContactMessages {
        int MessageId PK
        nvarchar FullName
        nvarchar Phone
        nvarchar MessageText
        bit IsRead
        datetime2 CreatedAt
    }
```

## العلاقات الأساسية

- كل قسم يحتوي عدة خدمات وعدة أطباء.
- الطبيب يمكن أن يقدم أكثر من خدمة، والخدمة يمكن أن يقدمها أكثر من طبيب، لذلك يوجد جدول ربط `DoctorServices`.
- كل طبيب له أوقات دوام في `DoctorAvailability`.
- كل موعد يرتبط بمريض، طبيب، وخدمة.
- كل تقرير طبي يرتبط بموعد ومريض وطبيب وخدمة.
- كل طلب متجر يحتوي عدة عناصر في `OrderItems`.
- كل عنصر طلب يرتبط بمنتج من جدول `Products`.

