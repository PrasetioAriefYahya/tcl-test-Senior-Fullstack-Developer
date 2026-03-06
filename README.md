# SmartStock — Smart Inventory Core System

Sistem manajemen stok berbasis Go (backend) dan React (frontend) dengan fitur Stock In, Stock Out (Two-Phase Commitment), Inventory Management, dan Transaction Reports.

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| Backend | Go, Fiber, GORM |
| Frontend | React, Vite, Zustand, Tailwind CSS |
| Database | PostgreSQL |

---

## Cara Menjalankan

### 1. Prasyarat
- Go 1.21+
- Node.js 18+
- PostgreSQL 14+

### 2. Setup Database

```sql
-- Buat database
CREATE DATABASE smart_inventory;
```

Atau jalankan `backend/schema.sql` untuk membuat tabel secara manual.

### 3. Setup Backend

```bash
cd backend

# Salin dan sesuaikan konfigurasi
# Edit file .env sesuai environment Anda:
# DB_HOST=localhost
# DB_USER=postgres
# DB_PASSWORD=your_password
# DB_NAME=smart_inventory
# DB_PORT=5432
# PORT=8081

go mod tidy
go run main.go
```

Backend akan berjalan di `http://localhost:8081`. Migrasi tabel dilakukan otomatis saat startup.

### 4. Setup Frontend

```bash
cd frontend

npm install
npm run dev
```

Frontend akan berjalan di `http://localhost:5173`.

---

## Arsitektur

Proyek ini menggunakan **Clean Architecture** pada backend dengan pemisahan tanggung jawab yang jelas:

```
backend/
├── main.go                  # Entry point, dependency injection, routing
└── internal/
    ├── model/               # GORM models (Product, Inventory, StockIn, StockOut, StockLog)
    ├── database/            # Koneksi PostgreSQL & auto-migration
    ├── repository/          # Data access layer (query ke DB)
    ├── service/             # Business logic layer
    └── api/                 # HTTP handlers (Fiber)

frontend/
└── src/
    ├── store/useStore.ts    # Global state management (Zustand)
    ├── pages/               # Page components (Inventory, StockIn, StockOut, Reports)
    ├── types/               # TypeScript interfaces
    └── App.tsx              # Routing
```

### Konsep Utama

- **Two-Phase Commitment (Stock Out)**: Alokasi stok (DRAFT) mengurangi `available_stock` secara langsung. Stok fisik (`physical_stock`) baru berkurang saat status `DONE`. Cancel rollback available stock.
- **Dependency Injection**: Repository → Service → Handler. Semua dibuat di `main.go` dan disuntikkan, memudahkan testing dan penggantian implementasi.
- **ACID Transaction**: Setiap perubahan status yang melibatkan mutasi inventory dan penulisan log dibungkus dalam satu database transaction GORM.

---

## API Endpoints

| Method | Endpoint | Deskripsi |
|---|---|---|
| GET | `/api/inventory` | Daftar produk + stok (dengan filter) |
| PUT | `/api/inventory/:id/adjust` | Stock Adjustment |
| GET | `/api/stock-in` | Daftar Stock In |
| POST | `/api/stock-in` | Buat Stock In baru |
| PUT | `/api/stock-in/:id/status` | Update status Stock In |
| GET | `/api/stock-out` | Daftar Stock Out |
| POST | `/api/stock-out` | Alokasi Stock Out (DRAFT) |
| PUT | `/api/stock-out/:id/status` | Update status Stock Out |
| GET | `/api/reports` | Laporan transaksi selesai (DONE only) |
