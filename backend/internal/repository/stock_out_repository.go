package repository

import (
	"github.com/google/uuid"
	"github.com/theofilus/smart-inventory/internal/model"
	"gorm.io/gorm"
)

type StockOutRepository struct {
	db *gorm.DB
}

func NewStockOutRepository(db *gorm.DB) *StockOutRepository {
	return &StockOutRepository{db: db}
}

func (r *StockOutRepository) Create(stockOut *model.StockOut) error {
	return r.db.Create(stockOut).Error
}

func (r *StockOutRepository) GetByID(id uuid.UUID) (*model.StockOut, error) {
	var stockOut model.StockOut
	if err := r.db.Preload("Product").First(&stockOut, "id = ?", id).Error; err != nil {
		return nil, err
	}
	return &stockOut, nil
}

func (r *StockOutRepository) UpdateStatus(tx *gorm.DB, id uuid.UUID, status model.StockOutStatus) error {
	return tx.Model(&model.StockOut{}).Where("id = ?", id).Update("status", status).Error
}

func (r *StockOutRepository) GetAll() ([]model.StockOut, error) {
	var stockOuts []model.StockOut
	if err := r.db.Preload("Product").Order("created_at desc").Find(&stockOuts).Error; err != nil {
		return nil, err
	}
	return stockOuts, nil
}

func (r *StockOutRepository) GetDone() ([]model.StockOut, error) {
	var stockOuts []model.StockOut
	if err := r.db.Preload("Product").Where("status = ?", model.StockOutDone).Order("updated_at desc").Find(&stockOuts).Error; err != nil {
		return nil, err
	}
	return stockOuts, nil
}
