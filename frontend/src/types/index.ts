export type StockInStatus = 'CREATED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';
export type StockOutStatus = 'DRAFT' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

export interface Product {
    id: string;
    sku: string;
    name: string;
    description: string;
    customer: string;
    created_at: string;
    updated_at: string;
    inventory?: Inventory;
}

export interface Inventory {
    product_id: string;
    physical_stock: number;
    available_stock: number;
    updated_at: string;
}

export interface StockIn {
    id: string;
    product_id: string;
    quantity: number;
    status: StockInStatus;
    created_at: string;
    updated_at: string;
    product: Product;
}

export interface StockOut {
    id: string;
    product_id: string;
    quantity: number;
    status: StockOutStatus;
    created_at: string;
    updated_at: string;
    product: Product;
}

export interface StockLog {
    id: string;
    transaction_id: string;
    transaction_type: 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT';
    product_id: string;
    product?: Product;
    from_status: string;
    to_status: string;
    note: string;
    created_at: string;
}

export interface TransactionReport {
    id: string;
    transaction_type: 'STOCK_IN' | 'STOCK_OUT';
    product_name: string;
    product_sku: string;
    quantity: number;
    status: string;
    completed_at: string;
    logs: StockLog[];
}
