import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { FileText, ArrowDownLeft, ArrowUpRight, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import type { TransactionReport } from '../types';

const Reports: React.FC = () => {
    const { reports, fetchReports, loading } = useStore();
    const [expandedId, setExpandedId] = useState<string | null>(null);

    useEffect(() => {
        fetchReports();
    }, []);

    const toggle = (id: string) => setExpandedId(prev => (prev === id ? null : id));

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Transaction Reports</h2>
                    <p className="text-slate-500 text-sm">Completed transactions (DONE) — stock in & stock out.</p>
                </div>
                <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <CheckCircle2 size={16} className="text-emerald-500" /> {reports?.length ?? 0} Completed
                </div>
            </div>

            {loading && <div className="p-12 text-center text-slate-500">Loading reports...</div>}

            {!loading && (!reports || reports.length === 0) && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-20 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
                        <FileText size={32} className="text-slate-300" />
                    </div>
                    <p className="text-slate-700 font-semibold">No completed transactions yet</p>
                    <p className="text-slate-400 text-sm mt-1">Reports appear here once a transaction is marked as DONE.</p>
                </div>
            )}

            <div className="space-y-3">
                {reports?.map((report) => (
                    <ReportCard
                        key={report.id}
                        report={report}
                        isExpanded={expandedId === report.id}
                        onToggle={() => toggle(report.id)}
                    />
                ))}
            </div>
        </div>
    );
};

const ReportCard: React.FC<{
    report: TransactionReport;
    isExpanded: boolean;
    onToggle: () => void;
}> = ({ report, isExpanded, onToggle }) => {
    const isIn = report.transaction_type === 'STOCK_IN';

    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
            {/* Header Row - clickable */}
            <button
                onClick={onToggle}
                className="w-full text-left px-6 py-4 flex items-center gap-4 hover:bg-slate-50/60 transition-colors"
            >
                {/* Type icon */}
                <div className={`p-2.5 rounded-xl shrink-0 ${isIn ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'}`}>
                    {isIn ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                </div>

                {/* Product Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900">{report.product_name}</span>
                        <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">{report.product_sku}</span>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${isIn ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                            {isIn ? 'STOCK IN' : 'STOCK OUT'}
                        </span>
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">Completed: {report.completed_at}</p>
                </div>

                {/* Quantity */}
                <div className="text-right shrink-0 mr-4">
                    <p className="text-2xl font-black text-slate-900">{report.quantity}</p>
                    <p className="text-xs text-slate-400 font-medium">units</p>
                </div>

                {/* Status badge */}
                <span className="hidden sm:flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-full text-xs font-bold shrink-0">
                    <CheckCircle2 size={12} /> DONE
                </span>

                {/* Expand chevron */}
                <div className="text-slate-400 shrink-0">
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
            </button>

            {/* Expanded Log Detail */}
            {isExpanded && (
                <div className="border-t border-slate-100 bg-slate-50/40 px-6 py-4">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Transaction History</p>
                    <div className="relative pl-5 space-y-3">
                        {/* Timeline line */}
                        <div className="absolute left-1.5 top-2 bottom-2 w-px bg-slate-200" />

                        {report.logs?.map((log, idx) => (
                            <div key={log.id} className="relative flex items-start gap-3">
                                {/* Dot */}
                                <div className={`absolute -left-3.5 mt-1 w-3 h-3 rounded-full border-2 ${idx === report.logs.length - 1 ? 'bg-emerald-500 border-emerald-200' : 'bg-white border-slate-300'}`} />
                                <div className="pl-1 flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        {log.from_status && (
                                            <>
                                                <StatusPill status={log.from_status} />
                                                <span className="text-slate-900 font-bold text-xs">→</span>
                                            </>
                                        )}
                                        <StatusPill status={log.to_status} />
                                        <span className="text-xs text-slate-400 ml-auto">{new Date(log.created_at).toLocaleString()}</span>
                                    </div>
                                    {log.note && (
                                        <p className="text-xs text-slate-700 font-medium mt-1">{log.note}</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

const StatusPill: React.FC<{ status: string }> = ({ status }) => {
    const styles: Record<string, string> = {
        CREATED: 'text-indigo-700  bg-indigo-50  border-indigo-200',
        DRAFT: 'text-indigo-700  bg-indigo-50  border-indigo-200',
        IN_PROGRESS: 'text-blue-700    bg-blue-50    border-blue-200',
        DONE: 'text-emerald-700 bg-emerald-50 border-emerald-200',
        CANCELLED: 'text-rose-700    bg-rose-50    border-rose-200',
        ADJUSTED: 'text-slate-900   bg-slate-100  border-slate-300',
        'N/A': 'text-slate-500   bg-slate-50   border-slate-200',
    };
    return (
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${styles[status] ?? 'text-slate-700 bg-slate-100 border-slate-200'}`}>
            {status}
        </span>
    );
};

export default Reports;
