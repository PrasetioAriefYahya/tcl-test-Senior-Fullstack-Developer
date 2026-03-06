package main

import (
	"log"
	"os"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/theofilus/smart-inventory/internal/api"
	"github.com/theofilus/smart-inventory/internal/database"
	"github.com/theofilus/smart-inventory/internal/repository"
	"github.com/theofilus/smart-inventory/internal/service"
)

func main() {
	// 1. Database Connection
	database.Connect()

	// 2. Initialize Repositories
	invRepo := repository.NewInventoryRepository(database.DB)
	siRepo := repository.NewStockInRepository(database.DB)
	soRepo := repository.NewStockOutRepository(database.DB)
	logRepo := repository.NewLogRepository(database.DB)

	// 3. Initialize Services
	stockService := service.NewStockService(database.DB, invRepo, siRepo, soRepo, logRepo)

	// 4. Initialize Handlers
	invHandler := api.NewInventoryHandler(invRepo, stockService)
	siHandler := api.NewStockInHandler(stockService)
	soHandler := api.NewStockOutHandler(stockService)
	reportHandler := api.NewReportHandler(logRepo, siRepo, soRepo)

	// 5. Initialize Fiber App
	app := fiber.New()
	app.Use(cors.New())

	// 6. Routes
	apiGroup := app.Group("/api")

	// Inventory
	apiGroup.Get("/inventory", invHandler.GetInventory)
	apiGroup.Get("/products", invHandler.GetProducts)
	apiGroup.Put("/inventory/:id/adjust", invHandler.AdjustStock)

	// Stock In
	apiGroup.Get("/stock-in", reportHandler.GetStockIns)
	apiGroup.Post("/stock-in", siHandler.Create)
	apiGroup.Put("/stock-in/:id/status", siHandler.UpdateStatus)

	// Stock Out
	apiGroup.Get("/stock-out", reportHandler.GetStockOuts)
	apiGroup.Post("/stock-out", soHandler.Allocate)
	apiGroup.Put("/stock-out/:id/status", soHandler.UpdateStatus)

	// Reports
	apiGroup.Get("/reports", reportHandler.GetTransactions)

	// 7. Start Server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Fatal(app.Listen(":" + port))
}
