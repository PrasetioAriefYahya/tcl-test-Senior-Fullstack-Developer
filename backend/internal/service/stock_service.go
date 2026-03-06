package service

import (
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/theofilus/smart-inventory/internal/model"
	"github.com/theofilus/smart-inventory/internal/repository"
	"gorm.io/gorm"
)

type StockService struct {
	db            *gorm.DB
	inventoryRepo *repository.InventoryRepository
	stockInRepo   *repository.StockInRepository
	stockOutRepo  *repository.StockOutRepository
	logRepo       *repository.LogRepository
}

func NewStockService(
	db *gorm.DB,
	inventoryRepo *repository.InventoryRepository,
	stockInRepo *repository.StockInRepository,
	stockOutRepo *repository.StockOutRepository,
	logRepo *repository.LogRepository,
) *StockService {
	return &StockService{
		db:            db,
		inventoryRepo: inventoryRepo,
		stockInRepo:   stockInRepo,
		stockOutRepo:  stockOutRepo,
		logRepo:       logRepo,
	}
}

// --- Stock Adjustment ---
func (s *StockService) AdjustStock(productID uuid.UUID, newPhysicalStock int, newAvailableStock int, note string) error {
	return s.db.Transaction(func(tx *gorm.DB) error {
		inventory, err := s.inventoryRepo.GetByID(productID)
		if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
			return err
		}

		if errors.Is(err, gorm.ErrRecordNotFound) {
			// Create record if not found
			if err := tx.Create(&model.Inventory{
				ProductID:      productID,
				PhysicalStock:  newPhysicalStock,
				AvailableStock: newAvailableStock,
			}).Error; err != nil {
				return err
			}
		} else {
			// Calculate diff and update if exists
			diffPhysical := newPhysicalStock - inventory.PhysicalStock
			diffAvailable := newAvailableStock - inventory.AvailableStock

			if err := s.inventoryRepo.UpdateStock(tx, productID, diffPhysical, diffAvailable); err != nil {
				return err
			}
		}

		return s.logRepo.Create(tx, &model.StockLog{
			TransactionID:   uuid.New(), // Random UUID for adjustment transaction
			TransactionType: "ADJUSTMENT",
			ProductID:       productID,
			FromStatus:      "N/A",
			ToStatus:        "ADJUSTED",
			Note:            note,
		})
	})
}

// --- Stock In ---

func (s *StockService) CreateStockIn(productID uuid.UUID, quantity int) (*model.StockIn, error) {
	stockIn := &model.StockIn{
		ProductID: productID,
		Quantity:  quantity,
		Status:    model.StockInCreated,
	}
	if err := s.stockInRepo.Create(stockIn); err != nil {
		return nil, err
	}

	// Initial log
	s.logRepo.Create(s.db, &model.StockLog{
		TransactionID:   stockIn.ID,
		TransactionType: "STOCK_IN",
		ProductID:       productID,
		ToStatus:        string(model.StockInCreated),
		Note:            fmt.Sprintf("Created stock in for %d units", quantity),
	})

	return stockIn, nil
}

func (s *StockService) UpdateStockInStatus(id uuid.UUID, nextStatus model.StockInStatus) error {
	return s.db.Transaction(func(tx *gorm.DB) error {
		stockIn, err := s.stockInRepo.GetByID(id)
		if err != nil {
			return err
		}

		if stockIn.Status == model.StockInDone {
			return errors.New("cannot change status of a completed transaction")
		}

		if nextStatus == model.StockInCancelled && stockIn.Status == model.StockInDone {
			return errors.New("cannot cancel a completed transaction")
		}

		// When DONE, increase inventory
		if nextStatus == model.StockInDone && stockIn.Status != model.StockInDone {
			if err := s.inventoryRepo.UpdateStock(tx, stockIn.ProductID, stockIn.Quantity, stockIn.Quantity); err != nil {
				return err
			}
		}

		oldStatus := stockIn.Status
		if err := s.stockInRepo.UpdateStatus(tx, id, nextStatus); err != nil {
			return err
		}

		// Build note based on status
		var product model.Product
		tx.First(&product, "id = ?", stockIn.ProductID)
		note := ""
		switch nextStatus {
		case model.StockInInProgress:
			note = fmt.Sprintf("Processing: %s, qty: %d units incoming", product.Name, stockIn.Quantity)
		case model.StockInDone:
			note = fmt.Sprintf("Received: %s, qty: %d units added to warehouse", product.Name, stockIn.Quantity)
		case model.StockInCancelled:
			note = fmt.Sprintf("Cancelled: incoming shipment of %d units of %s", stockIn.Quantity, product.Name)
		}

		// Log change
		return s.logRepo.Create(tx, &model.StockLog{
			TransactionID:   stockIn.ID,
			TransactionType: "STOCK_IN",
			ProductID:       stockIn.ProductID,
			FromStatus:      string(oldStatus),
			ToStatus:        string(nextStatus),
			Note:            note,
		})
	})
}

// --- Stock Out (Two-Phase Commitment) ---

func (s *StockService) CreateStockOutDraft(productID uuid.UUID, quantity int) (*model.StockOut, error) {
	var stockOut *model.StockOut
	err := s.db.Transaction(func(tx *gorm.DB) error {
		// Stage 1: Allocation
		inventory, err := s.inventoryRepo.GetByID(productID)
		if err != nil {
			return err
		}

		if inventory.AvailableStock < quantity {
			return errors.New("insufficient available stock")
		}

		// Create Draft
		stockOut = &model.StockOut{
			ProductID: productID,
			Quantity:  quantity,
			Status:    model.StockOutDraft,
		}
		if err := tx.Create(stockOut).Error; err != nil {
			return err
		}

		// Decrease AVAILABLE stock immediately (Reservation)
		if err := s.inventoryRepo.UpdateStock(tx, productID, 0, -quantity); err != nil {
			return err
		}

		// Log
		return s.logRepo.Create(tx, &model.StockLog{
			TransactionID:   stockOut.ID,
			TransactionType: "STOCK_OUT",
			ProductID:       productID,
			ToStatus:        string(model.StockOutDraft),
			Note:            fmt.Sprintf("Allocated %d units", quantity),
		})
	})

	return stockOut, err
}

func (s *StockService) UpdateStockOutStatus(id uuid.UUID, nextStatus model.StockOutStatus) error {
	return s.db.Transaction(func(tx *gorm.DB) error {
		stockOut, err := s.stockOutRepo.GetByID(id)
		if err != nil {
			return err
		}

		if stockOut.Status == model.StockOutDone {
			return errors.New("cannot change status of a completed transaction")
		}

		oldStatus := stockOut.Status

		// Handle Logic for transitions
		switch nextStatus {
		case model.StockOutInProgress:
			// Just update status, stock already allocated in DRAFT
		case model.StockOutDone:
			// Decrease PHYSICAL stock now
			if err := s.inventoryRepo.UpdateStock(tx, stockOut.ProductID, -stockOut.Quantity, 0); err != nil {
				return err
			}
		case model.StockOutCancelled:
			// ROLLBACK: Return stock to AVAILABLE
			if err := s.inventoryRepo.UpdateStock(tx, stockOut.ProductID, 0, stockOut.Quantity); err != nil {
				return err
			}
		}

		if err := s.stockOutRepo.UpdateStatus(tx, id, nextStatus); err != nil {
			return err
		}

		// Build note based on status
		note := ""
		var product model.Product
		tx.First(&product, "id = ?", stockOut.ProductID)

		switch nextStatus {
		case model.StockOutDone:
			note = fmt.Sprintf("Delivered: %s, qty: %d units out of warehouse", product.Name, stockOut.Quantity)
		case model.StockOutCancelled:
			note = fmt.Sprintf("Cancelled: %d units of %s returned to available stock", stockOut.Quantity, product.Name)
		case model.StockOutInProgress:
			note = fmt.Sprintf("Packing: %s, qty: %d units", product.Name, stockOut.Quantity)
		}

		// Log
		return s.logRepo.Create(tx, &model.StockLog{
			TransactionID:   stockOut.ID,
			TransactionType: "STOCK_OUT",
			ProductID:       stockOut.ProductID,
			FromStatus:      string(oldStatus),
			ToStatus:        string(nextStatus),
			Note:            note,
		})
	})
}
