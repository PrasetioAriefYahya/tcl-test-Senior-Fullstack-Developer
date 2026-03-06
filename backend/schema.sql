-- Smart Inventory Schema

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    customer VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Inventory table (Physical vs Available stock)
CREATE TABLE IF NOT EXISTS inventories (
    product_id UUID PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    physical_stock INT NOT NULL DEFAULT 0,
    available_stock INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Stock In table
CREATE TYPE stock_in_status AS ENUM ('CREATED', 'IN_PROGRESS', 'DONE', 'CANCELLED');
CREATE TABLE IF NOT EXISTS stock_ins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id),
    quantity INT NOT NULL,
    status stock_in_status DEFAULT 'CREATED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Stock Out table (Two-Phase Commitment)
CREATE TYPE stock_out_status AS ENUM ('DRAFT', 'IN_PROGRESS', 'DONE', 'CANCELLED');
CREATE TABLE IF NOT EXISTS stock_outs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id),
    quantity INT NOT NULL,
    status stock_out_status DEFAULT 'DRAFT',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Transaction History / Logs
CREATE TABLE IF NOT EXISTS stock_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL, -- Refers to stock_in_id or stock_out_id
    transaction_type VARCHAR(20) NOT NULL, -- 'STOCK_IN' or 'STOCK_OUT'
    product_id UUID REFERENCES products(id),
    from_status VARCHAR(20),
    to_status VARCHAR(20) NOT NULL,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed some initial data
INSERT INTO products (sku, name, description, customer) VALUES 
('SKU001', 'Widget A', 'High quality widget', 'Customer X'),
('SKU002', 'Gadget B', 'Newest gadget', 'Customer Y')
ON CONFLICT (sku) DO NOTHING;

INSERT INTO inventories (product_id, physical_stock, available_stock)
SELECT id, 100, 100 FROM products ON CONFLICT (product_id) DO NOTHING;
