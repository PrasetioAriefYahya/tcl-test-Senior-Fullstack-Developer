import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Clock, CheckCircle2, XCircle, ArrowUpRight, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const StockOut: React.FC = () => {
    const { products, stockOuts, fetchProducts, fetchStockOuts, allocateStockOut, updateStockOutStatus } = useStore();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState('');
    const [quantity, setQuantity] = useState(0);

    useEffect(() => {
        fetchProducts();
        fetchStockOuts();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct || quantity <= 0) {
            toast.error('Please select a product and enter valid quantity');
            return;
        }

        try {
            await allocateStockOut(selectedProduct, quantity);
            toast.success('Stock allocated (DRAFT created)');
            setIsModalOpen(false);
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to allocate stock');
        }
    };

    const handleStatusUpdate = async (id: string, status: string) => {
        await updateStockOutStatus(id, status);
        toast.success(`Status updated to ${status}`);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Stock Out (2PC Flow)</h2>
                    <p className="text-slate-500 text-sm">Manage stock allocations and packing execution.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg shadow-rose-200 transition-all font-semibold"
                >
                    <Plus size={20} /> New Stock Out (Allocate)
                </button>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-start gap-3">
                <AlertCircle className="text-amber-600 shrink-0" size={20} />
                <div>
                    <p className="text-sm font-semibold text-amber-900">Two-Phase Commitment Rule</p>
                    <p className="text-xs text-amber-700">Allocation (DRAFT) reserves stock immediately. "Available Stock" decreases, but "Physical Stock" only decreases when marked as DONE. Cancellation during IN_PROGRESS rolls back available stock.</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-200">
                            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Product</th>
                            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Quantity</th>
                            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-center">Status</th>
                            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Date</th>
                            <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {stockOuts.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-rose-50 p-2 rounded-lg text-rose-600">
                                            <ArrowUpRight size={16} />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-900">{item.product.name}</p>
                                            <p className="text-xs text-slate-500">{item.product.sku}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right font-bold text-slate-800">{item.quantity}</td>
                                <td className="px-6 py-4">
                                    <div className="flex justify-center">
                                        <StatusBadge status={item.status} />
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right text-sm text-slate-500">
                                    {new Date(item.created_at).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex justify-center gap-2">
                                        {item.status === 'DRAFT' && (
                                            <>
                                                <ActionButton icon={<Clock size={14} />} label="Pack" onClick={() => handleStatusUpdate(item.id, 'IN_PROGRESS')} color="blue" />
                                                <ActionButton icon={<XCircle size={14} />} label="Cancel" onClick={() => handleStatusUpdate(item.id, 'CANCELLED')} color="rose" />
                                            </>
                                        )}
                                        {item.status === 'IN_PROGRESS' && (
                                            <>
                                                <ActionButton icon={<CheckCircle2 size={14} />} label="Deliver" onClick={() => handleStatusUpdate(item.id, 'DONE')} color="emerald" />
                                                <ActionButton icon={<XCircle size={14} />} label="Cancel" onClick={() => handleStatusUpdate(item.id, 'CANCELLED')} color="rose" />
                                            </>
                                        )}
                                        {(item.status === 'DONE' || item.status === 'CANCELLED') && (
                                            <span className="text-xs text-slate-900 font-bold italic">Historical Record</span>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Allocation Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-8">
                            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                                <ArrowUpRight className="text-rose-600" /> Allocate Stock
                            </h3>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Select Product</label>
                                    <select
                                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition-all"
                                        value={selectedProduct}
                                        onChange={(e) => setSelectedProduct(e.target.value)}
                                    >
                                        <option value="">Choose product...</option>
                                        {products.map(p => (
                                            <option key={p.id} value={p.id} disabled={(p.inventory?.available_stock || 0) <= 0}>
                                                {p.name} ({p.inventory?.available_stock} avail)
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Quantity</label>
                                    <input
                                        type="number"
                                        min="1"
                                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition-all"
                                        value={quantity}
                                        onChange={(e) => setQuantity(parseInt(e.target.value))}
                                    />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2.5 bg-rose-600 text-white font-semibold rounded-xl hover:bg-rose-700 shadow-lg shadow-rose-100 transition-all"
                                    >
                                        Allocate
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

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const styles: Record<string, string> = {
        DRAFT: 'bg-indigo-50 text-indigo-600 border-indigo-100',
        IN_PROGRESS: 'bg-blue-50 text-blue-600 border-blue-100',
        DONE: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        CANCELLED: 'bg-rose-50 text-rose-600 border-rose-100',
    };
    return (
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${styles[status]}`}>
            {status}
        </span>
    );
};

const ActionButton: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void; color: string }> = ({ icon, label, onClick, color }) => {
    const styles: Record<string, string> = {
        blue: 'text-blue-600 hover:bg-blue-50 border-blue-100',
        rose: 'text-rose-600 hover:bg-rose-50 border-rose-100',
        emerald: 'text-emerald-600 hover:bg-emerald-50 border-emerald-100',
        indigo: 'text-indigo-600 hover:bg-indigo-50 border-indigo-100',
    };
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${styles[color]}`}
        >
            {icon} {label}
        </button>
    );
};

export default StockOut;
