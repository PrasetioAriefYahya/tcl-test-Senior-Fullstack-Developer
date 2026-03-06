import { create } from 'zustand';
import axios from 'axios';
import type { Product, StockIn, StockOut, TransactionReport } from '../types';

interface AppState {
    products: Product[];
    stockIns: StockIn[];
    stockOuts: StockOut[];
    reports: TransactionReport[];
    loading: boolean;
    error: string | null;

    fetchProducts: (search?: string) => Promise<void>;
    fetchStockIns: () => Promise<void>;
    fetchStockOuts: () => Promise<void>;
    fetchReports: () => Promise<void>;

    createStockIn: (productId: string, quantity: number) => Promise<void>;
    updateStockInStatus: (id: string, status: string) => Promise<void>;

    allocateStockOut: (productId: string, quantity: number) => Promise<void>;
    updateStockOutStatus: (id: string, status: string) => Promise<void>;

    adjustStock: (productId: string, physicalStock: number, availableStock: number, note: string) => Promise<void>;
}

const API_URL = 'http://localhost:8081/api';

export const useStore = create<AppState>((set, get) => ({
    products: [],
    stockIns: [],
    stockOuts: [],
    reports: [],
    loading: false,
    error: null,

    fetchProducts: async (search) => {
        set({ loading: true });
        try {
            const response = await axios.get(`${API_URL}/inventory${search ? `?search=${search}` : ''}`);
            set({ products: response.data, loading: false });
        } catch (error: any) {
            set({ error: error.message, loading: false });
        }
    },

    fetchStockIns: async () => {
        set({ loading: true });
        try {
            const response = await axios.get(`${API_URL}/stock-in`);
            set({ stockIns: response.data, loading: false });
        } catch (error: any) {
            set({ error: error.message, loading: false });
        }
    },

    fetchStockOuts: async () => {
        set({ loading: true });
        try {
            const response = await axios.get(`${API_URL}/stock-out`);
            set({ stockOuts: response.data, loading: false });
        } catch (error: any) {
            set({ error: error.message, loading: false });
        }
    },

    fetchReports: async () => {
        set({ loading: true });
        try {
            const response = await axios.get(`${API_URL}/reports`);
            set({ reports: response.data, loading: false });
        } catch (error: any) {
            set({ error: error.message, loading: false });
        }
    },

    createStockIn: async (productId, quantity) => {
        try {
            await axios.post(`${API_URL}/stock-in`, { product_id: productId, quantity });
            get().fetchStockIns();
            get().fetchProducts();
        } catch (error: any) {
            set({ error: error.message });
        }
    },

    updateStockInStatus: async (id, status) => {
        try {
            await axios.put(`${API_URL}/stock-in/${id}/status`, { status });
            get().fetchStockIns();
            get().fetchProducts();
        } catch (error: any) {
            set({ error: error.message });
        }
    },

    allocateStockOut: async (productId, quantity) => {
        try {
            await axios.post(`${API_URL}/stock-out`, { product_id: productId, quantity });
            get().fetchStockOuts();
            get().fetchProducts();
        } catch (error: any) {
            set({ error: error.message });
            throw error;
        }
    },

    updateStockOutStatus: async (id, status) => {
        try {
            await axios.put(`${API_URL}/stock-out/${id}/status`, { status });
            get().fetchStockOuts();
            get().fetchProducts();
        } catch (error: any) {
            set({ error: error.message });
        }
    },

    adjustStock: async (productId, physicalStock, availableStock, note) => {
        try {
            await axios.put(`${API_URL}/inventory/${productId}/adjust`, {
                physical_stock: physicalStock,
                available_stock: availableStock,
                note
            });
            get().fetchProducts();
            get().fetchReports();
        } catch (error: any) {
            set({ error: error.message });
            throw error;
        }
    },
}));
