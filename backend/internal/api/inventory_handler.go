package api

import (
	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/theofilus/smart-inventory/internal/repository"
	"github.com/theofilus/smart-inventory/internal/service"
)

type InventoryHandler struct {
	repo         *repository.InventoryRepository
	stockService *service.StockService
}

func NewInventoryHandler(repo *repository.InventoryRepository, stockService *service.StockService) *InventoryHandler {
	return &InventoryHandler{repo: repo, stockService: stockService}
}

func (h *InventoryHandler) GetInventory(c *fiber.Ctx) error {
	filter := c.Query("search")
	products, err := h.repo.GetAll(filter)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(products)
}

func (h *InventoryHandler) GetProducts(c *fiber.Ctx) error {
	products, err := h.repo.GetAll("")
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(products)
}

type AdjustStockRequest struct {
	PhysicalStock  int    `json:"physical_stock"`
	AvailableStock int    `json:"available_stock"`
	Note           string `json:"note"`
}

func (h *InventoryHandler) AdjustStock(c *fiber.Ctx) error {
	idParam := c.Params("id")
	productID, err := uuid.Parse(idParam)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "invalid product id"})
	}

	var req AdjustStockRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": err.Error()})
	}

	if err := h.stockService.AdjustStock(productID, req.PhysicalStock, req.AvailableStock, req.Note); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"message": "stock adjusted successfully"})
}
