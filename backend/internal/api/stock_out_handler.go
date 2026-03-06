package api

import (
	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/theofilus/smart-inventory/internal/model"
	"github.com/theofilus/smart-inventory/internal/service"
)

type StockOutHandler struct {
	service *service.StockService
}

func NewStockOutHandler(s *service.StockService) *StockOutHandler {
	return &StockOutHandler{service: s}
}

func (h *StockOutHandler) Allocate(c *fiber.Ctx) error {
	var body struct {
		ProductID string `json:"product_id"`
		Quantity  int    `json:"quantity"`
	}
	if err := c.BodyParser(&body); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "invalid body"})
	}

	pID, _ := uuid.Parse(body.ProductID)
	stockOut, err := h.service.CreateStockOutDraft(pID, body.Quantity)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": err.Error()})
	}
	return c.Status(201).JSON(stockOut)
}

func (h *StockOutHandler) UpdateStatus(c *fiber.Ctx) error {
	id, _ := uuid.Parse(c.Params("id"))
	var body struct {
		Status string `json:"status"`
	}
	if err := c.BodyParser(&body); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "invalid body"})
	}

	err := h.service.UpdateStockOutStatus(id, model.StockOutStatus(body.Status))
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": err.Error()})
	}
	return c.SendStatus(204)
}
