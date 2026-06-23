// @ts-nocheck
import sql from 'mssql/msnodesqlv8';

const SQL_SERVER = process.env.SQLSERVER_HOST || '.';
const SQL_DATABASE = process.env.SQLSERVER_DATABASE || 'SmileHouseDB';

const connectionString =
  process.env.SQLSERVER_CONNECTION_STRING ||
  `Driver={SQL Server Native Client 11.0};Server=${SQL_SERVER};Database=${SQL_DATABASE};Trusted_Connection=Yes;TrustServerCertificate=Yes;`;

let poolPromise: Promise<sql.ConnectionPool> | null = null;

export type SqlUser = {
  id: string;
  username: string;
  password: string;
  name: string;
  phone: string;
  role: 'patient' | 'doctor' | 'secretary' | 'admin';
  createdAt: string;
};

export { sql };

export function dbId(prefix: string, value: number | string | null | undefined) {
  return value == null ? '' : `${prefix}-${value}`;
}

export function numericId(value: string | number | null | undefined) {
  if (value == null) return null;
  if (typeof value === 'number') return value;
  const match = value.match(/\d+$/);
  return match ? Number(match[0]) : null;
}

export async function getPool() {
  if (!poolPromise) {
    poolPromise = sql.connect({ connectionString });
  }

  return poolPromise;
}

export async function ensureExtraTables() {
  const pool = await getPool();
  await pool.request().query(`
IF OBJECT_ID(N'dbo.Bookings', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.Bookings (
    BookingId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Bookings PRIMARY KEY,
    ServiceId INT NULL,
    ServiceName NVARCHAR(150) NOT NULL,
    CustomerName NVARCHAR(150) NOT NULL,
    CustomerPhone NVARCHAR(30) NOT NULL,
    BookingDate DATE NOT NULL,
    BookingTime TIME(0) NOT NULL,
    Status NVARCHAR(20) NOT NULL CONSTRAINT DF_Bookings_Status DEFAULT N'pending',
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Bookings_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Bookings_Services FOREIGN KEY (ServiceId) REFERENCES dbo.Services(ServiceId),
    CONSTRAINT CK_Bookings_Status CHECK (Status IN (N'pending', N'confirmed', N'cancelled'))
  );
END
`);
}

export async function createPatientUser(input: {
  username: string;
  password: string;
  name: string;
  phone: string;
}) {
  const pool = await getPool();

  const duplicate = await pool.request()
    .input('username', sql.NVarChar(80), input.username.trim())
    .input('phone', sql.NVarChar(30), input.phone.trim())
    .query(`
SELECT
  UsernameExists = MAX(CASE WHEN Username = @username THEN 1 ELSE 0 END),
  PhoneExists = MAX(CASE WHEN Phone = @phone THEN 1 ELSE 0 END)
FROM dbo.Users
WHERE Username = @username OR Phone = @phone;
`);

  const row = duplicate.recordset[0];
  if (row?.UsernameExists) return { error: 'DUPLICATE_USERNAME' };
  if (row?.PhoneExists) return { error: 'DUPLICATE_PHONE' };

  const result = await pool.request()
    .input('username', sql.NVarChar(80), input.username.trim())
    .input('password', sql.NVarChar(255), input.password)
    .input('name', sql.NVarChar(150), input.name.trim())
    .input('phone', sql.NVarChar(30), input.phone.trim())
    .query(`
INSERT INTO dbo.Users (Username, PasswordHash, FullName, Phone, Role)
OUTPUT inserted.UserId, inserted.Username, inserted.PasswordHash, inserted.FullName, ISNULL(inserted.Phone, N'') AS Phone, inserted.Role, inserted.CreatedAt
VALUES (@username, @password, @name, @phone, N'patient');
`);

  return { user: mapUser(result.recordset[0]) };
}

export async function findUserByCredentials(username: string, password: string) {
  const pool = await getPool();
  const result = await pool.request()
    .input('username', sql.NVarChar(80), username.trim())
    .input('password', sql.NVarChar(255), password)
    .query(`
SELECT TOP (1)
  UserId, Username, PasswordHash, FullName, ISNULL(Phone, N'') AS Phone, Role, CreatedAt
FROM dbo.Users
WHERE Username = @username AND PasswordHash = @password AND IsActive = 1;
`);

  return result.recordset[0] ? mapUser(result.recordset[0]) : null;
}

export function mapUser(row: any): SqlUser {
  return {
    id: dbId('db', row.UserId),
    username: row.Username,
    password: row.PasswordHash,
    name: row.FullName,
    phone: row.Phone || '',
    role: row.Role,
    createdAt: new Date(row.CreatedAt).toISOString(),
  };
}
