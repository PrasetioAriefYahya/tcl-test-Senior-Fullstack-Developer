package model

import (
	"time"

	"github.com/google/uuid"
)

type Product struct {
	ID          uuid.UUID  `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	SKU         string     `gorm:"unique;not null" json:"sku"`
	Name        string     `gorm:"not null" json:"name"`
	Description string     `json:"description"`
	Customer    string     `json:"customer"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
	Inventory   *Inventory `gorm:"foreignKey:ProductID" json:"inventory,omitempty"`
}

type Inventory struct {
	ProductID      uuid.UUID `gorm:"primaryKey;type:uuid" json:"product_id"`
	PhysicalStock  int       `gorm:"default:0" json:"physical_stock"`
	AvailableStock int       `gorm:"default:0" json:"available_stock"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type StockInStatus string

const (
	StockInCreated    StockInStatus = "CREATED"
	StockInInProgress StockInStatus = "IN_PROGRESS"
	StockInDone       StockInStatus = "DONE"
	StockInCancelled  StockInStatus = "CANCELLED"
)

type StockIn struct {
	ID        uuid.UUID     `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	ProductID uuid.UUID     `gorm:"type:uuid;not null" json:"product_id"`
	Quantity  int           `gorm:"not null" json:"quantity"`
	Status    StockInStatus `gorm:"type:stock_in_status;default:'CREATED'" json:"status"`
	CreatedAt time.Time     `json:"created_at"`
	UpdatedAt time.Time     `json:"updated_at"`
	Product   Product       `gorm:"foreignKey:ProductID" json:"product"`
}

type StockOutStatus string

const (
	StockOutDraft      StockOutStatus = "DRAFT"
	StockOutInProgress StockOutStatus = "IN_PROGRESS"
	StockOutDone       StockOutStatus = "DONE"
	StockOutCancelled  StockOutStatus = "CANCELLED"
)

type StockOut struct {
	ID        uuid.UUID      `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	ProductID uuid.UUID      `gorm:"type:uuid;not null" json:"product_id"`
	Quantity  int            `gorm:"not null" json:"quantity"`
	Status    StockOutStatus `gorm:"type:stock_out_status;default:'DRAFT'" json:"status"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	Product   Product        `gorm:"foreignKey:ProductID" json:"product"`
}

type StockLog struct {
	ID              uuid.UUID `gorm:"type:uuid;primaryKey;default:gen_random_uuid()" json:"id"`
	TransactionID   uuid.UUID `gorm:"type:uuid;not null" json:"transaction_id"`
	TransactionType string    `gorm:"not null" json:"transaction_type"` // STOCK_IN/STOCK_OUT
	ProductID       uuid.UUID `gorm:"type:uuid;not null" json:"product_id"`
	Product         *Product  `gorm:"foreignKey:ProductID" json:"product,omitempty"`
	FromStatus      string    `json:"from_status"`
	ToStatus        string    `gorm:"not null" json:"to_status"`
	Note            string    `json:"note"`
	CreatedAt       time.Time `json:"created_at"`
}

func (Product) TableName() string {
	return "products"
}

func (Inventory) TableName() string {
	return "inventories"
}

func (StockIn) TableName() string {
	return "stock_ins"
}

func (StockOut) TableName() string {
	return "stock_outs"
}

func (StockLog) TableName() string {
	return "stock_logs"
}
