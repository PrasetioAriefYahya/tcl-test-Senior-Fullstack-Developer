package api

import (
	"github.com/gofiber/fiber/v2"
	"github.com/theofilus/smart-inventory/internal/model"
	"github.com/theofilus/smart-inventory/internal/repository"
)

type ReportHandler struct {
	logRepo      *repository.LogRepository
	stockInRepo  *repository.StockInRepository
	stockOutRepo *repository.StockOutRepository
}

func NewReportHandler(lr *repository.LogRepository, sir *repository.StockInRepository, sor *repository.StockOutRepository) *ReportHandler {
	return &ReportHandler{logRepo: lr, stockInRepo: sir, stockOutRepo: sor}
}

// TransactionReport is the unified view for a completed transaction with its log history
type TransactionReport struct {
	ID              string           `json:"id"`
	TransactionType string           `json:"transaction_type"` // STOCK_IN | STOCK_OUT
	ProductName     string           `json:"product_name"`
	ProductSKU      string           `json:"product_sku"`
	Quantity        int              `json:"quantity"`
	Status          string           `json:"status"`
	CompletedAt     string           `json:"completed_at"`
	Logs            []model.StockLog `json:"logs"`
}

func (h *ReportHandler) GetTransactions(c *fiber.Ctx) error {
	var reports []TransactionReport

	// 1. Get all completed Stock In
	stockIns, err := h.stockInRepo.GetDone()
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}
	for _, si := range stockIns {
		logs, _ := h.logRepo.GetLogsByTransactionID(si.ID.String())
		reports = append(reports, TransactionReport{
			ID:              si.ID.String(),
			TransactionType: "STOCK_IN",
			ProductName:     si.Product.Name,
			ProductSKU:      si.Product.SKU,
			Quantity:        si.Quantity,
			Status:          string(si.Status),
			CompletedAt:     si.UpdatedAt.Format("2006-01-02 15:04:05"),
			Logs:            logs,
		})
	}

	// 2. Get all completed Stock Out
	stockOuts, err := h.stockOutRepo.GetDone()
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}
	for _, so := range stockOuts {
		logs, _ := h.logRepo.GetLogsByTransactionID(so.ID.String())
		reports = append(reports, TransactionReport{
			ID:              so.ID.String(),
			TransactionType: "STOCK_OUT",
			ProductName:     so.Product.Name,
			ProductSKU:      so.Product.SKU,
			Quantity:        so.Quantity,
			Status:          string(so.Status),
			CompletedAt:     so.UpdatedAt.Format("2006-01-02 15:04:05"),
			Logs:            logs,
		})
	}

	// Sort by CompletedAt desc (simple since we're just returning them)
	return c.JSON(reports)
}

func (h *ReportHandler) GetStockIns(c *fiber.Ctx) error {
	data, err := h.stockInRepo.GetAll()
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(data)
}

func (h *ReportHandler) GetStockOuts(c *fiber.Ctx) error {
	data, err := h.stockOutRepo.GetAll()
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(data)
}
