package repository

import (
	"github.com/google/uuid"
	"github.com/theofilus/smart-inventory/internal/model"
	"gorm.io/gorm"
)

type StockInRepository struct {
	db *gorm.DB
}

func NewStockInRepository(db *gorm.DB) *StockInRepository {
	return &StockInRepository{db: db}
}

func (r *StockInRepository) Create(stockIn *model.StockIn) error {
	return r.db.Create(stockIn).Error
}

func (r *StockInRepository) GetByID(id uuid.UUID) (*model.StockIn, error) {
	var stockIn model.StockIn
	if err := r.db.Preload("Product").First(&stockIn, "id = ?", id).Error; err != nil {
		return nil, err
	}
	return &stockIn, nil
}

func (r *StockInRepository) UpdateStatus(tx *gorm.DB, id uuid.UUID, status model.StockInStatus) error {
	return tx.Model(&model.StockIn{}).Where("id = ?", id).Update("status", status).Error
}

func (r *StockInRepository) GetAll() ([]model.StockIn, error) {
	var stockIns []model.StockIn
	if err := r.db.Preload("Product").Order("created_at desc").Find(&stockIns).Error; err != nil {
		return nil, err
	}
	return stockIns, nil
}

func (r *StockInRepository) GetDone() ([]model.StockIn, error) {
	var stockIns []model.StockIn
	if err := r.db.Preload("Product").Where("status = ?", model.StockInDone).Order("updated_at desc").Find(&stockIns).Error; err != nil {
		return nil, err
	}
	return stockIns, nil
}
