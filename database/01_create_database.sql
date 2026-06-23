/*
  Smile House database schema for Microsoft SQL Server.
  Run this file in SQL Server Management Studio (SSMS).

  It creates a fresh, organized database named SmileHouseDB.
  If you already have important data in SmileHouseDB, back it up before running.
*/

USE master;
GO

IF DB_ID(N'SmileHouseDB') IS NOT NULL
BEGIN
    ALTER DATABASE SmileHouseDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE SmileHouseDB;
END
GO

CREATE DATABASE SmileHouseDB;
GO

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

CREATE TABLE dbo.Departments (
    DepartmentId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Departments PRIMARY KEY,
    Code NVARCHAR(50) NOT NULL CONSTRAINT UQ_Departments_Code UNIQUE,
    NameAr NVARCHAR(100) NOT NULL,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Departments_CreatedAt DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE dbo.Users (
    UserId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Users PRIMARY KEY,
    Username NVARCHAR(80) NOT NULL CONSTRAINT UQ_Users_Username UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    FullName NVARCHAR(150) NOT NULL,
    Phone NVARCHAR(30) NULL,
    Role NVARCHAR(20) NOT NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_Users_IsActive DEFAULT 1,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2(0) NULL,
    CONSTRAINT CK_Users_Role CHECK (Role IN (N'admin', N'doctor', N'secretary', N'patient'))
);
GO

CREATE TABLE dbo.Services (
    ServiceId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Services PRIMARY KEY,
    DepartmentId INT NOT NULL,
    NameAr NVARCHAR(150) NOT NULL,
    NameEn NVARCHAR(150) NULL,
    DescriptionAr NVARCHAR(MAX) NOT NULL,
    Price DECIMAL(10,2) NOT NULL,
    DurationMinutes INT NOT NULL,
    ImageUrl NVARCHAR(500) NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_Services_IsActive DEFAULT 1,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Services_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2(0) NULL,
    CONSTRAINT FK_Services_Departments FOREIGN KEY (DepartmentId) REFERENCES dbo.Departments(DepartmentId),
    CONSTRAINT CK_Services_Price CHECK (Price >= 0),
    CONSTRAINT CK_Services_Duration CHECK (DurationMinutes > 0)
);
GO

CREATE TABLE dbo.Doctors (
    DoctorId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Doctors PRIMARY KEY,
    UserId INT NULL CONSTRAINT UQ_Doctors_UserId UNIQUE,
    DepartmentId INT NOT NULL,
    FullName NVARCHAR(150) NOT NULL,
    Phone NVARCHAR(30) NULL,
    Specialization NVARCHAR(150) NOT NULL,
    ImageUrl NVARCHAR(500) NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_Doctors_IsActive DEFAULT 1,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Doctors_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2(0) NULL,
    CONSTRAINT FK_Doctors_Users FOREIGN KEY (UserId) REFERENCES dbo.Users(UserId),
    CONSTRAINT FK_Doctors_Departments FOREIGN KEY (DepartmentId) REFERENCES dbo.Departments(DepartmentId)
);
GO

CREATE TABLE dbo.DoctorServices (
    DoctorId INT NOT NULL,
    ServiceId INT NOT NULL,
    CONSTRAINT PK_DoctorServices PRIMARY KEY (DoctorId, ServiceId),
    CONSTRAINT FK_DoctorServices_Doctors FOREIGN KEY (DoctorId) REFERENCES dbo.Doctors(DoctorId) ON DELETE CASCADE,
    CONSTRAINT FK_DoctorServices_Services FOREIGN KEY (ServiceId) REFERENCES dbo.Services(ServiceId) ON DELETE CASCADE
);
GO

CREATE TABLE dbo.DoctorAvailability (
    AvailabilityId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_DoctorAvailability PRIMARY KEY,
    DoctorId INT NOT NULL,
    DayOfWeek TINYINT NOT NULL,
    StartTime TIME(0) NOT NULL,
    EndTime TIME(0) NOT NULL,
    CONSTRAINT FK_DoctorAvailability_Doctors FOREIGN KEY (DoctorId) REFERENCES dbo.Doctors(DoctorId) ON DELETE CASCADE,
    CONSTRAINT CK_DoctorAvailability_Day CHECK (DayOfWeek BETWEEN 0 AND 6),
    CONSTRAINT CK_DoctorAvailability_Time CHECK (StartTime < EndTime)
);
GO

CREATE TABLE dbo.Appointments (
    AppointmentId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Appointments PRIMARY KEY,
    PatientId INT NULL,
    PatientName NVARCHAR(150) NOT NULL,
    PatientPhone NVARCHAR(30) NOT NULL,
    DoctorId INT NOT NULL,
    ServiceId INT NOT NULL,
    AppointmentDate DATE NOT NULL,
    AppointmentTime TIME(0) NOT NULL,
    Status NVARCHAR(20) NOT NULL CONSTRAINT DF_Appointments_Status DEFAULT N'pending',
    PaymentStatus NVARCHAR(20) NOT NULL CONSTRAINT DF_Appointments_PaymentStatus DEFAULT N'unpaid',
    PaymentMethod NVARCHAR(20) NOT NULL,
    PatientNotes NVARCHAR(MAX) NULL,
    DoctorReport NVARCHAR(MAX) NULL,
    IsFollowUp BIT NOT NULL CONSTRAINT DF_Appointments_IsFollowUp DEFAULT 0,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Appointments_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2(0) NULL,
    CONSTRAINT FK_Appointments_Patients FOREIGN KEY (PatientId) REFERENCES dbo.Users(UserId),
    CONSTRAINT FK_Appointments_Doctors FOREIGN KEY (DoctorId) REFERENCES dbo.Doctors(DoctorId),
    CONSTRAINT FK_Appointments_Services FOREIGN KEY (ServiceId) REFERENCES dbo.Services(ServiceId),
    CONSTRAINT CK_Appointments_Status CHECK (Status IN (N'pending', N'confirmed', N'completed', N'cancelled')),
    CONSTRAINT CK_Appointments_PaymentStatus CHECK (PaymentStatus IN (N'paid', N'unpaid')),
    CONSTRAINT CK_Appointments_PaymentMethod CHECK (PaymentMethod IN (N'electronic', N'cash'))
);
GO

CREATE TABLE dbo.PatientReports (
    ReportId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_PatientReports PRIMARY KEY,
    AppointmentId INT NOT NULL,
    PatientId INT NULL,
    DoctorId INT NOT NULL,
    ServiceId INT NOT NULL,
    ReportText NVARCHAR(MAX) NOT NULL,
    ReportDate DATE NOT NULL,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_PatientReports_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_PatientReports_Appointments FOREIGN KEY (AppointmentId) REFERENCES dbo.Appointments(AppointmentId),
    CONSTRAINT FK_PatientReports_Patients FOREIGN KEY (PatientId) REFERENCES dbo.Users(UserId),
    CONSTRAINT FK_PatientReports_Doctors FOREIGN KEY (DoctorId) REFERENCES dbo.Doctors(DoctorId),
    CONSTRAINT FK_PatientReports_Services FOREIGN KEY (ServiceId) REFERENCES dbo.Services(ServiceId)
);
GO

CREATE TABLE dbo.Products (
    ProductId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Products PRIMARY KEY,
    NameAr NVARCHAR(150) NOT NULL,
    DescriptionAr NVARCHAR(MAX) NOT NULL,
    Price DECIMAL(10,2) NOT NULL,
    Category NVARCHAR(100) NOT NULL,
    ImageUrl NVARCHAR(500) NULL,
    InStock BIT NOT NULL CONSTRAINT DF_Products_InStock DEFAULT 1,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Products_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2(0) NULL,
    CONSTRAINT CK_Products_Price CHECK (Price >= 0)
);
GO

CREATE TABLE dbo.Orders (
    OrderId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Orders PRIMARY KEY,
    OrderNumber NVARCHAR(40) NOT NULL CONSTRAINT UQ_Orders_OrderNumber UNIQUE,
    CustomerName NVARCHAR(150) NOT NULL,
    CustomerPhone NVARCHAR(30) NOT NULL,
    CustomerAddress NVARCHAR(300) NOT NULL,
    TotalPrice DECIMAL(10,2) NOT NULL,
    PaymentMethod NVARCHAR(20) NOT NULL,
    PaymentStatus NVARCHAR(20) NOT NULL CONSTRAINT DF_Orders_PaymentStatus DEFAULT N'unpaid',
    Status NVARCHAR(20) NOT NULL CONSTRAINT DF_Orders_Status DEFAULT N'pending',
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Orders_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2(0) NULL,
    CONSTRAINT CK_Orders_TotalPrice CHECK (TotalPrice >= 0),
    CONSTRAINT CK_Orders_PaymentMethod CHECK (PaymentMethod IN (N'manual', N'electronic')),
    CONSTRAINT CK_Orders_PaymentStatus CHECK (PaymentStatus IN (N'paid', N'unpaid')),
    CONSTRAINT CK_Orders_Status CHECK (Status IN (N'pending', N'confirmed', N'shipped', N'delivered', N'cancelled'))
);
GO

CREATE TABLE dbo.OrderItems (
    OrderItemId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_OrderItems PRIMARY KEY,
    OrderId INT NOT NULL,
    ProductId INT NOT NULL,
    ProductName NVARCHAR(150) NOT NULL,
    UnitPrice DECIMAL(10,2) NOT NULL,
    Quantity INT NOT NULL,
    CONSTRAINT FK_OrderItems_Orders FOREIGN KEY (OrderId) REFERENCES dbo.Orders(OrderId) ON DELETE CASCADE,
    CONSTRAINT FK_OrderItems_Products FOREIGN KEY (ProductId) REFERENCES dbo.Products(ProductId),
    CONSTRAINT CK_OrderItems_UnitPrice CHECK (UnitPrice >= 0),
    CONSTRAINT CK_OrderItems_Quantity CHECK (Quantity > 0)
);
GO

CREATE TABLE dbo.ContactMessages (
    MessageId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_ContactMessages PRIMARY KEY,
    FullName NVARCHAR(150) NOT NULL,
    Phone NVARCHAR(30) NOT NULL,
    MessageText NVARCHAR(MAX) NOT NULL,
    IsRead BIT NOT NULL CONSTRAINT DF_ContactMessages_IsRead DEFAULT 0,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_ContactMessages_CreatedAt DEFAULT SYSUTCDATETIME()
);
GO

CREATE INDEX IX_Users_Role ON dbo.Users(Role);
CREATE UNIQUE INDEX UX_Users_Phone_NotNull ON dbo.Users(Phone) WHERE Phone IS NOT NULL;
CREATE INDEX IX_Services_DepartmentId ON dbo.Services(DepartmentId);
CREATE INDEX IX_Doctors_DepartmentId ON dbo.Doctors(DepartmentId);
CREATE INDEX IX_Appointments_Date ON dbo.Appointments(AppointmentDate, AppointmentTime);
CREATE INDEX IX_Appointments_Doctor ON dbo.Appointments(DoctorId, AppointmentDate);
CREATE INDEX IX_Appointments_PatientPhone ON dbo.Appointments(PatientPhone);
CREATE INDEX IX_Orders_Status ON dbo.Orders(Status);
CREATE INDEX IX_ContactMessages_IsRead ON dbo.ContactMessages(IsRead);
GO
