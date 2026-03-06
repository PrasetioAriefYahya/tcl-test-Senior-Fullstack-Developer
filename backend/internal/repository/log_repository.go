package repository

import (
	"github.com/theofilus/smart-inventory/internal/model"
	"gorm.io/gorm"
)

type LogRepository struct {
	db *gorm.DB
}

func NewLogRepository(db *gorm.DB) *LogRepository {
	return &LogRepository{db: db}
}

func (r *LogRepository) Create(tx *gorm.DB, log *model.StockLog) error {
	return tx.Create(log).Error
}

func (r *LogRepository) GetLogsByTransactionID(transactionID string) ([]model.StockLog, error) {
	var logs []model.StockLog
	if err := r.db.Where("transaction_id = ?", transactionID).Order("created_at asc").Find(&logs).Error; err != nil {
		return nil, err
	}
	return logs, nil
}

func (r *LogRepository) GetAll() ([]model.StockLog, error) {
	var logs []model.StockLog
	if err := r.db.Preload("Product").Order("created_at desc").Find(&logs).Error; err != nil {
		return nil, err
	}
	return logs, nil
}
