import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Package, LogOut, ChevronRight, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function AdminLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isAuthorized, setIsAuthorized] = useState(false);

    // 🛡️ SÉCURITÉ
    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');

        if (!token || role !== 'ADMIN') {
            setIsAuthorized(false);
            navigate('/');
            toast.error("Accès Interdit ⛔", { style: { background: '#000', color: '#fff' } });
        } else {
            setIsAuthorized(true);
        }
    }, [navigate]);

    useEffect(() => { setIsMobileMenuOpen(false); }, [location.pathname]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/');
    };

    // ✅ CORRECTION ICI : "Commandes" a maintenant sa propre route '/admin/orders'
    const menuItems = [
        { path: '/admin/inventory', name: 'Inventaire', icon: Package },
        { path: '/admin/orders', name: 'Commandes', icon: ShoppingCart },
    ];

    if (!isAuthorized) return <div className="min-h-screen bg-[#050505]" />;

    return (
        <div className="min-h-screen bg-[#050505] text-white font-sans flex flex-col md:flex-row selection:bg-red-600 selection:text-white">
            {/* HEADER MOBILE */}
            <div className="md:hidden fixed top-0 w-full z-40 bg-[#080808]/90 backdrop-blur-md border-b border-white/5 px-6 h-[70px] flex items-center justify-between">
                <span className="text-xl font-black italic tracking-tighter uppercase">NBLG<span className="text-red-600">.</span> Admin</span>
                <button onClick={() => setIsMobileMenuOpen(true)} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full"><Menu size={20} /></button>
            </div>

            {/* SIDEBAR */}
            <AnimatePresence>
                {(isMobileMenuOpen || window.innerWidth >= 768) && (
                    <motion.aside
                        initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
                        className={`fixed md:sticky top-0 h-screen z-50 w-[280px] bg-[#080808] border-r border-zinc-900 flex flex-col shadow-[20px_0_60px_rgba(0,0,0,0.5)] ${isMobileMenuOpen ? 'block' : 'hidden md:flex'}`}
                    >
                        <div className="p-8 flex items-center justify-between">
                            <h1 className="text-2xl font-black italic tracking-tighter uppercase text-white">NBLG<span className="text-red-600">.</span> Admin</h1>
                            <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden p-2"><X size={20} /></button>
                        </div>

                        <nav className="flex-1 px-4 space-y-2 mt-4">
                            {menuItems.map((item) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link key={item.path} to={item.path} className="block relative group">
                                        {isActive && <motion.div layoutId="sidebar-active-tab" className="absolute inset-0 bg-red-600 shadow-[0_0_30px_rgba(220,38,38,0.2)] rounded-2xl" />}
                                        <div className="relative z-10 flex items-center justify-between p-4">
                                            <div className="flex items-center gap-3">
                                                <item.icon size={20} className={isActive ? 'text-white' : 'text-zinc-500 group-hover:text-white'} />
                                                <span className={`text-sm font-bold uppercase tracking-widest ${isActive ? 'text-white' : 'text-zinc-500 group-hover:text-white'}`}>{item.name}</span>
                                            </div>
                                            {isActive && <ChevronRight size={16} className="text-white" />}
                                        </div>
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="p-6 border-t border-zinc-900">
                            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-3 p-4 rounded-2xl text-zinc-500 hover:bg-red-600/10 hover:text-red-500 transition-all">
                                <LogOut size={18} /><span className="text-[10px] font-black uppercase tracking-[0.2em]">Déconnexion</span>
                            </button>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* CONTENU */}
            <main className="flex-1 bg-zinc-900/5 min-h-screen w-full p-6 pt-[90px] md:p-12 md:pt-12">
                <Outlet />
            </main>
        </div>
    );
}