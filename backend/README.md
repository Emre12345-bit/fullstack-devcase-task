# Users Dashboard Backend API

Express.js, PostgreSQL ve Sequelize ile geliştirilmiş REST API.

## Özellikler

- **Kimlik Doğrulama**: JWT tabanlı authentication (access & refresh token)
- **Kullanıcı Yönetimi**: Tam CRUD operasyonları
- **Hiyerarşik Yapı**: Parent-child kullanıcı ilişkileri
- **Sayfalama & Filtreleme**: Sıralama ve arama özellikleri
- **Validasyon**: Zod ile request doğrulama
- **Güvenlik**: bcrypt password hash, JWT, CORS

## Teknolojiler

- **Backend**: Node.js + Express.js + TypeScript
- **Database**: PostgreSQL + Sequelize ORM
- **Auth**: JWT + bcrypt
- **Validation**: Zod

## Gereksinimler

- Node.js >= 18
- PostgreSQL >= 13 (Yerel kurulum)
- npm veya pnpm

## Kurulum

### 1. **Bağımlılıkları yükle:**
```bash
npm install
```

### 2. **PostgreSQL Kurulumu ve Veritabanı:**

PostgreSQL'i kurun ve `users_dashboard` isimli bir veritabanı oluşturun.

**pgAdmin 4** veya **command line** kullanarak `users_dashboard` veritabanını oluşturabilirsiniz.


### 3. **`.env` Dosyası Oluştur:**

`.env.example` dosyasını `.env` olarak kopyalayın:

```bash
# Windows:
copy .env.example .env

# Linux/Mac:
cp .env.example .env
```

`.env` dosyasını açın ve yapılandırın:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=users_dashboard
DB_USER=postgres
DB_PASSWORD=emre
JWT_SECRET=your-super-secret-jwt
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh
JWT_REFRESH_EXPIRES_IN=7d
PORT=3001
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3000
```



### 4. **Build ve Migration:**
```bash
npm run build
npm run migrate
npm run seed
```

## Çalıştırma

**Development:**
```bash
npm run dev
```

API: `http://localhost:3001/api`

## API Endpoint'leri

### 🔐 Authentication (Kimlik Doğrulama)

```http
POST /api/auth/register    # Yeni kullanıcı kaydı
POST /api/auth/login       # Giriş yap
POST /api/auth/refresh     # Token yenile
POST /api/auth/logout      # Çıkış yap
```

**Register Örneği:**
```json
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "Password123!",
  "firstName": "Ahmet",
  "lastName": "Yılmaz"
}
```

**Login Örneği:**
```json
POST /api/auth/login
{
  "email": "admin@example.com",
  "password": "Admin123!"
}
```

### 👥 Users (Kullanıcı Yönetimi)

**Tüm endpoint'ler authentication gerektirir:**
```http
Authorization: Bearer your-access-token
```

#### Endpoint'ler:
```http
GET    /api/users           # Tüm kullanıcıları listele (Herkes)
GET    /api/users/:id       # Kullanıcı detayı (Herkes)
POST   /api/users           # Yeni kullanıcı (Sadece Admin)
PUT    /api/users/:id       # Kullanıcı güncelle (Sadece Admin)
DELETE /api/users/:id       # Kullanıcı sil (Sadece Admin)
```

#### Query Parametreleri (GET /api/users):
- `page` - Sayfa numarası (default: 1)
- `limit` - Sayfa başına kayıt (default: 10, max: 100)
- `sortBy` - Sıralama alanı (default: 'id')
- `sortOrder` - Sıralama yönü: 'asc' | 'desc'
- `search` - Arama (firstName, lastName, email)
- `role` - Rol filtresi: 'admin' | 'user'
- `status` - Durum filtresi: 'active' | 'inactive' | 'pending'
- `parentId` - Parent kullanıcı ID'si (UUID)

**Örnek:**
```http
GET /api/users?page=1&limit=10&search=ahmet&role=user&status=active
```

### 🔐 Roller ve Yetkiler

Sistemde iki rol bulunmaktadır:

#### **Admin Rolü**
Admin rolüne sahip kullanıcılar **tüm işlemleri** yapabilir:
- ✅ Kullanıcıları listeleme (GET /api/users)
- ✅ Kullanıcı detaylarını görüntüleme (GET /api/users/:id)
- ✅ Yeni kullanıcı oluşturma (POST /api/users)
- ✅ Kullanıcı güncelleme (PUT /api/users/:id)
- ✅ Kullanıcı silme (DELETE /api/users/:id)
- ✅ Parent-child ilişkileri yönetme
- ✅ Rol ve durum değiştirme

#### **User Rolü**
User rolüne sahip kullanıcılar **sadece okuma** işlemlerini yapabilir:
- ✅ Kullanıcıları listeleme (GET /api/users)
- ✅ Kullanıcı detaylarını görüntüleme (GET /api/users/:id)
- ❌ Kullanıcı oluşturma (POST) - **Yetkisiz**
- ❌ Kullanıcı güncelleme (PUT/PATCH) - **Yetkisiz**
- ❌ Kullanıcı silme (DELETE) - **Yetkisiz**

**Not:** Yetkisiz işlem denemelerinde `403 Forbidden` hatası döner.

### 🏥 Health Check
```http
GET /api/health    # API durumu
GET /               # API bilgisi
```

## Proje Yapısı

```
backend/
├── src/
│   ├── config/           # Konfigürasyon
│   ├── models/           # Veritabanı modelleri (User, RefreshToken)
│   ├── repositories/     # Data access katmanı
│   ├── services/         # Business logic katmanı
│   ├── controllers/      # HTTP request handlers
│   ├── middleware/       # Auth, error, validation middleware
│   ├── validators/       # Zod validation şemaları
│   ├── routes/           # Route tanımları
│   ├── migrations/       # Database migration'ları
│   ├── scripts/          # migrate.ts, seed.ts
│   └── index.ts          # Uygulama giriş noktası
└── .env.example
```

## Veritabanı Şeması

### Users (Kullanıcılar)
- `id` (UUID) - Primary key
- `email` (String) - Unique
- `password` (String) - Hashed (bcrypt)
- `firstName`, `lastName` (String)
- `avatar` (String, optional) - Profil resmi URL
- `role` ('admin' | 'user') - Kullanıcı rolü
- `status` ('active' | 'inactive' | 'pending')
- `parentId` (UUID, optional) - Parent kullanıcı referansı
- `createdAt`, `updatedAt` (Timestamp)

### Refresh Tokens
- `id` (UUID) - Primary key
- `userId` (UUID) - Foreign key → users
- `token` (String) - JWT refresh token
- `expiresAt` (Timestamp)

## Validasyon Kuralları

**Şifre:**
- Min 8 karakter
- En az 1 büyük harf
- En az 1 küçük harf
- En az 1 rakam

**Email:** Geçerli email formatı

## Güvenlik

- bcrypt ile şifre hash (10 rounds)
- JWT access & refresh token
- Protected routes (auth middleware)
- Request validation (Zod)
- CORS konfigürasyonu
- SQL injection koruması (Sequelize)

## Hata Yanıtları

```json
{
  "success": false,
  "message": "Hata mesajı",
  "errors": []
}
```

**HTTP Kodları:** 200 (Success), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 404 (Not Found), 500 (Server Error)

## Test Kullanıcısı (Seed sonrası)

```
Email: admin@example.com
Şifre: Admin123!
Rol: Admin (CRUD yetkisi var)
```

Normal kullanıcılar:
- john@example.com / Admin123!
- jane@example.com / Admin123!

## Komutlar

```bash
npm run dev        # Development server
npm run build      # TypeScript build
npm run start      # Production server
npm run migrate    # Migration'ları çalıştır
npm run seed       # Test verisi ekle
```

## Notlar

- Development'ta hot-reload aktif
- TypeScript strict mode açık
- JWT token'lar `Authorization: Bearer <token>` header'ında gönderilir
- Admin kullanıcılar CRUD yapabilir, normal user'lar sadece okuyabilir
- API test için Postman Collection kullanabilirsiniz

