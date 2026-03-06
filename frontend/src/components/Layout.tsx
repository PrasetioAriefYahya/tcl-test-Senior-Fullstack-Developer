import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ArrowDownLeft, ArrowUpRight, FileText, Package } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed inset-y-0 shadow-sm z-10 transition-all">
                <div className="p-6 border-b border-slate-200">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-indigo-200 shadow-lg">
                            <Package size={24} />
                        </div>
                        <span className="font-bold text-xl text-slate-800 tracking-tight">SmartStock</span>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    <NavItem to="/" icon={<LayoutDashboard size={20} />} label="Inventory" />
                    <NavItem to="/stock-in" icon={<ArrowDownLeft size={20} />} label="Stock In" />
                    <NavItem to="/stock-out" icon={<ArrowUpRight size={20} />} label="Stock Out" />
                    <NavItem to="/reports" icon={<FileText size={20} />} label="Reports" />
                </nav>

                <div className="p-4 border-t border-slate-200">
                    <div className="bg-slate-50 rounded-xl p-3 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-400 flex items-center justify-center text-white font-medium">JD</div>
                        <div>
                            <p className="text-sm font-semibold text-slate-800">John Doe</p>
                            <p className="text-xs text-slate-500">Warehouse Manager</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 min-h-screen">
                <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-[5] px-8 py-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-bold text-slate-800">Dashboard</h1>
                        <div className="flex items-center gap-4">
                            <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">System Online</div>
                        </div>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
                    {children}
                </div>
            </main>

            <Toaster position="top-right" />
        </div>
    );
};

const NavItem: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm font-semibold ring-1 ring-indigo-200/50'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`
            }
        >
            <span className="transition-transform group-hover:scale-110 duration-200">{icon}</span>
            <span className="text-sm">{label}</span>
        </NavLink>
    );
};

export default Layout;
