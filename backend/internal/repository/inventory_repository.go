package repository

import (
	"errors"

	"github.com/google/uuid"
	"github.com/theofilus/smart-inventory/internal/model"
	"gorm.io/gorm"
)

type InventoryRepository struct {
	db *gorm.DB
}

func NewInventoryRepository(db *gorm.DB) *InventoryRepository {
	return &InventoryRepository{db: db}
}

func (r *InventoryRepository) GetByID(productID uuid.UUID) (*model.Inventory, error) {
	var inventory model.Inventory
	if err := r.db.First(&inventory, "product_id = ?", productID).Error; err != nil {
		return nil, err
	}
	return &inventory, nil
}

func (r *InventoryRepository) GetAll(filter string) ([]model.Product, error) {
	var products []model.Product
	query := r.db.Preload("Inventory")
	if filter != "" {
		query = query.Where("sku ILIKE ? OR name ILIKE ? OR customer ILIKE ?", "%"+filter+"%", "%"+filter+"%", "%"+filter+"%")
	}
	if err := query.Find(&products).Error; err != nil {
		return nil, err
	}
	return products, nil
}

func (r *InventoryRepository) UpdateStock(tx *gorm.DB, productID uuid.UUID, physicalChange, availableChange int) error {
	result := tx.Model(&model.Inventory{}).
		Where("product_id = ?", productID).
		Updates(map[string]interface{}{
			"physical_stock":  gorm.Expr("physical_stock + ?", physicalChange),
			"available_stock": gorm.Expr("available_stock + ?", availableChange),
		})
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return errors.New("inventory not found")
	}
	return nil
}
