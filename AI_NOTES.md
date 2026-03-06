# Laporan Penggunaan AI (AI_NOTES.md)

## 1. AI Tools yang Digunakan

- **Antigravity (Google Gemini 2.0)** — AI agent agentic yang digunakan sebagai asisten coding utama untuk scaffolding proyek, implementasi logika inti, desain UI, dan debugging.

---

## 2. Prompt Paling Kompleks

> *"Implement the Two-Phase Commitment logic for Stock Out in a Go service layer. Stage 1 (Allocation/DRAFT) must check available stock, create the draft record, and immediately decrease `available_stock` as a reservation inside a single database transaction. Stage 2 must handle three transitions: to IN_PROGRESS (status update only), to DONE (decrease `physical_stock`), and to CANCELLED (rollback `available_stock`). Each transition must write an audit log entry. Ensure everything is atomic — if the log write fails, the stock mutation must also rollback."*

---

## 3. Modifikasi Manual terhadap Kode AI

### a. Transaction Scoping (ACID Compliance)

AI awalnya menempatkan logika update inventory sepenuhnya di *Repository Layer*. Saya memindahkan koordinasi ini ke **Service Layer** dengan meneruskan objek transaksi `*gorm.DB` (`tx`) dari service ke repository yang berbeda.

**Alasan**: Ini memastikan atomicity. Jika penulisan `stock_logs` gagal, maka pemotongan stok di tabel `inventories` juga otomatis di-rollback dalam satu transaksi yang sama.

```go
// Service mengontrol transaksi, bukan repository
return s.db.Transaction(func(tx *gorm.DB) error {
    s.inventoryRepo.UpdateStock(tx, ...)  // pakai tx yang sama
    s.logRepo.Create(tx, ...)             // jika ini gagal, UpdateStock ikut rollback
})
```

### b. Type-Only Imports (TypeScript)

AI menghasilkan `import { Product } from '../types'` biasa. Saya mengubahnya menjadi `import type { Product }` agar kompatibel dengan konfigurasi `verbatimModuleSyntax` pada compiler Vite/TypeScript modern, yang menyebabkan build error jika tidak diperbaiki.

### c. State Transition Guard

AI tidak menangani *edge case* di mana transaksi yang sudah `DONE` dicoba untuk diubah statusnya lagi. Saya menambahkan validasi eksplisit di `UpdateStockInStatus` dan `UpdateStockOutStatus`:

```go
if stockIn.Status == model.StockInDone {
    return errors.New("cannot change status of a completed transaction")
}
```
