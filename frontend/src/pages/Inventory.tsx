import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { Search, Package, ArrowRightLeft, ShieldCheck, AlertCircle, Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Product } from '../types';

const Inventory: React.FC = () => {
    const { products, loading, fetchProducts, adjustStock } = useStore();
    const [searchTerm, setSearchTerm] = useState('');

    // Modal state
    const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [physicalStock, setPhysicalStock] = useState(0);
    const [availableStock, setAvailableStock] = useState(0);
    const [note, setNote] = useState('');

    useEffect(() => {
        fetchProducts(searchTerm);
    }, [searchTerm]);

    const openAdjustModal = (product: Product) => {
        setSelectedProduct(product);
        setPhysicalStock(product.inventory?.physical_stock || 0);
        setAvailableStock(product.inventory?.available_stock || 0);
        setNote('Manual stock adjustment');
        setIsAdjustModalOpen(true);
    };

    const handleAdjustSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct) return;

        try {
            await adjustStock(selectedProduct.id, physicalStock, availableStock, note);
            toast.success('Stock adjusted successfully');
            setIsAdjustModalOpen(false);
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to adjust stock');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Inventory Overview</h2>
                    <p className="text-slate-500 text-sm">Monitor your current stock levels across all products.</p>
                </div>

                <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search by SKU, Name, or Customer..."
                        className="pl-10 pr-4 py-2 border border-slate-200 rounded-xl bg-white text-slate-900 w-full md:w-80 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <StatCard title="Total Products" value={products.length} icon={<Package className="text-blue-500" />} />
                <StatCard title="Low Stock Items" value={products.filter(p => (p.inventory?.available_stock || 0) < 10).length} icon={<AlertCircle className="text-amber-500" />} />
                <StatCard title="Total Physical" value={products.reduce((acc, p) => acc + (p.inventory?.physical_stock || 0), 0)} icon={<ShieldCheck className="text-emerald-500" />} />
                <StatCard title="In Progress" value={products.reduce((acc, p) => acc + ((p.inventory?.physical_stock || 0) - (p.inventory?.available_stock || 0)), 0)} icon={<ArrowRightLeft className="text-indigo-500" />} />
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
                {loading && <div className="p-8 text-center text-slate-500">Loading inventory...</div>}
                {!loading && products.length === 0 && (
                    <div className="p-12 text-center">
                        <Package size={48} className="mx-auto text-slate-300 mb-4" />
                        <p className="text-slate-500 font-medium">No products found</p>
                    </div>
                )}
                {!loading && products.length > 0 && (
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-200">
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Product Info</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">SKU</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Physical Stock</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Available Stock</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
                                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {products.map((product) => (
                                <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-slate-900">{product.name}</span>
                                            <span className="text-xs text-slate-500 truncate max-w-[200px]">{product.description}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-mono font-medium border border-slate-200">{product.sku}</span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 font-medium">{product.customer}</td>
                                    <td className="px-6 py-4 text-right">
                                        <span className="text-slate-900 font-bold text-lg">{product.inventory?.physical_stock || 0}</span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <span className={`font-bold text-lg ${(product.inventory?.available_stock || 0) < 10 ? 'text-rose-600' : 'text-emerald-600'
                                            }`}>
                                            {product.inventory?.available_stock || 0}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex justify-center">
                                            {(product.inventory?.available_stock || 0) > 20 ? (
                                                <span className="bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full text-xs font-bold border border-emerald-100">Healthy</span>
                                            ) : (product.inventory?.available_stock || 0) > 0 ? (
                                                <span className="bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full text-xs font-bold border border-amber-100">Low Stock</span>
                                            ) : (
                                                <span className="bg-rose-50 text-rose-600 px-2.5 py-1 rounded-full text-xs font-bold border border-rose-100">Out of Stock</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex justify-center">
                                            <button
                                                onClick={() => openAdjustModal(product)}
                                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                title="Adjust Stock"
                                            >
                                                <Edit3 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Adjustment Modal */}
            {isAdjustModalOpen && selectedProduct && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-8">
                            <h3 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
                                <Edit3 className="text-indigo-600" /> Adjust Stock
                            </h3>
                            <p className="text-slate-500 text-sm mb-6">Manually adjust stock for {selectedProduct.name}</p>

                            <form onSubmit={handleAdjustSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">Physical Stock</label>
                                        <input
                                            type="number"
                                            min="0"
                                            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                            value={physicalStock}
                                            onChange={(e) => setPhysicalStock(parseInt(e.target.value) || 0)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">Available Stock</label>
                                        <input
                                            type="number"
                                            min="0"
                                            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                            value={availableStock}
                                            onChange={(e) => setAvailableStock(parseInt(e.target.value) || 0)}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Note (Reason)</label>
                                    <input
                                        type="text"
                                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                        value={note}
                                        onChange={(e) => setNote(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsAdjustModalOpen(false)}
                                        className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const StatCard: React.FC<{ title: string; value: number | string; icon: React.ReactNode }> = ({ title, value, icon }) => {
    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 transition-transform hover:-translate-y-1 duration-300 cursor-default">
            <div className={`p-3 rounded-xl bg-slate-50 border border-slate-100 shadow-inner`}>
                {icon}
            </div>
            <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
                <p className="text-2xl font-bold text-slate-900">{value}</p>
            </div>
        </div>
    );
};

export default Inventory;
