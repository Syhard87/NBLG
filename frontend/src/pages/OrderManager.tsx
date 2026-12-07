import { useEffect, useState } from 'react';
import api from '../api';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import {
    Check,
    X,
    User,
    ShoppingCart,
    Calendar,
    ChevronRight,
    Activity,
    Clock,
    Trash2
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// ==========================================
// INTERFACES
// ==========================================
interface OrderItem {
    name: string;
    quantity: number;
    price: number;
}

interface Order {
    id: string;
    customerName: string;
    total: number;
    status: 'PENDING' | 'VALIDATED' | 'CANCELLED' | 'REDIRECTED';
    items: OrderItem[];
    createdAt: string;
}

export default function OrderManager() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            const res = await api.get('/orders');
            const data = res.data.orders || res.data;
            const safeData = Array.isArray(data) ? data : [];
            setOrders(safeData.sort((a: Order, b: Order) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            ));
        } catch (error) {
            console.error("Erreur chargement");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchOrders(); }, []);

    const updateStatus = async (id: string, newStatus: string) => {
        const toastId = toast.loading("Mise à jour...");
        try {
            await api.patch(`/orders/${id}/status`, { status: newStatus });
            toast.success(`Statut mis à jour`, { id: toastId });
            fetchOrders();
        } catch (error) {
            toast.error("Erreur", { id: toastId });
        }
    };

    // 🗑️ FONCTION NETTOYAGE (MODE SILENCIEUX)
    const handleDeleteAll = async () => {
        if (orders.length === 0) return;

        // Confirmation simple (Navigateur) pour éviter les accidents
        if (!window.confirm("Tout supprimer définitivement ?")) return;

        try {
            // Suppression côté serveur
            await api.delete('/orders');

            // Mise à jour instantanée de l'interface (Sans Toast)
            setOrders([]);

        } catch (error) {
            // Fallback manuel si la route delete global échoue
            try {
                await Promise.all(orders.map(o => api.delete(`/orders/${o.id}`)));
                setOrders([]);
            } catch (err) {
                toast.error("Erreur lors de la suppression");
            }
        }
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'REDIRECTED': return { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/20', label: 'Snapchat' };
            case 'VALIDATED': return { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/20', label: 'Validé' };
            case 'CANCELLED': return { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/20', label: 'Annulé' };
            default: return { bg: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500/20', label: 'En attente' };
        }
    };

    // Animations
    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0.3 } }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-[60vh] opacity-50 pointer-events-none">
            <ShoppingCart size={40} className="animate-pulse mb-4 text-zinc-500" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Chargement...</span>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto font-sans selection:bg-red-600 pb-20">
            <Toaster position="top-right" toastOptions={{ style: { background: '#18181b', color: '#fff', border: '1px solid #27272a' } }} />

            {/* HEADER */}
            <div className="mb-8 md:mb-12 flex flex-col md:flex-row md:justify-between md:items-end gap-6">
                <div>
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 mb-2 md:mb-4 text-red-600">
                        <ShoppingCart size={20} className="drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]" />
                        <span className="text-[11px] font-black uppercase tracking-[0.4em]">Flux Direct</span>
                    </motion.div>
                    <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-4xl md:text-7xl font-black tracking-tighter uppercase italic text-white leading-none drop-shadow-2xl">
                        Commandes
                    </motion.h1>
                </div>

                <div className="flex items-center gap-4">
                    {/* BOUTON RESET (POUBELLE) */}
                    {orders.length > 0 && (
                        <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            onClick={handleDeleteAll}
                            className="bg-red-600/10 border border-red-600/20 text-red-500 px-4 py-4 rounded-3xl flex items-center justify-center gap-2 hover:bg-red-600 hover:text-white transition-all active:scale-95"
                            title="Tout supprimer"
                        >
                            <Trash2 size={20} />
                            <span className="hidden md:inline text-[10px] font-black uppercase tracking-widest">Reset</span>
                        </motion.button>
                    )}

                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#0a0a0a] border border-white/5 px-6 py-4 rounded-3xl flex items-center gap-4 shadow-2xl">
                        <Activity size={16} className="text-zinc-400" />
                        <div>
                            <p className="text-[9px] font-black uppercase text-zinc-500 tracking-widest">Total</p>
                            <p className="text-xl font-black text-white">{orders.length}</p>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* 📱 VUE MOBILE (CARTES) */}
            <div className="md:hidden space-y-4">
                <AnimatePresence>
                    {orders.length === 0 ? (
                        <div className="p-10 text-center text-zinc-600 uppercase text-[10px] font-black tracking-widest bg-[#0a0a0a] rounded-3xl border border-white/5">
                            Aucune commande
                        </div>
                    ) : (
                        orders.map((order) => {
                            const statusConf = getStatusConfig(order.status);
                            return (
                                <motion.div
                                    key={order.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="bg-[#0a0a0a] border border-white/5 rounded-[30px] p-6 shadow-xl relative overflow-hidden"
                                >
                                    {/* En-tête Carte */}
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-zinc-400">
                                                <User size={18} />
                                            </div>
                                            <div>
                                                <div className="font-black text-sm text-white uppercase">Client VIP</div>
                                                <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-bold mt-1">
                                                    <Clock size={10} />
                                                    {new Date(order.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>
                                        <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${statusConf.bg} ${statusConf.text} ${statusConf.border}`}>
                                            {statusConf.label}
                                        </span>
                                    </div>

                                    {/* Liste Articles Mobile */}
                                    <div className="bg-black/40 rounded-2xl p-4 mb-6 border border-white/5 space-y-3">
                                        {order.items.map((item, idx) => (
                                            <div key={idx} className="flex items-center justify-between text-xs">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-red-500 font-black bg-red-900/20 px-2 py-1 rounded border border-red-500/20">x{item.quantity}</span>
                                                    <span className="font-bold text-zinc-300 uppercase tracking-wide">{item.name}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Footer Carte */}
                                    <div className="flex items-center justify-between border-t border-white/5 pt-5">
                                        <div>
                                            <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest block mb-1">Montant</span>
                                            <span className="text-2xl font-black text-white italic tracking-tighter">{(order.total ?? 0).toFixed(0)}€</span>
                                        </div>

                                        {/* Actions Mobile */}
                                        {order.status === 'REDIRECTED' && (
                                            <div className="flex gap-3">
                                                <button onClick={() => updateStatus(order.id, 'CANCELLED')} className="w-12 h-12 rounded-2xl bg-red-600/10 border border-red-600/20 flex items-center justify-center text-red-500 active:scale-95 transition-transform">
                                                    <X size={20} />
                                                </button>
                                                <button onClick={() => updateStatus(order.id, 'VALIDATED')} className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 active:scale-95 transition-transform">
                                                    <Check size={20} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </AnimatePresence>
            </div>

            {/* 🖥️ VUE PC (TABLEAU) - Cachée sur mobile */}
            <div className="hidden md:block bg-[#0a0a0a] border border-white/5 rounded-[40px] shadow-[0_20px_60px_rgba(0,0,0,0.5)] overflow-hidden">
                <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-left border-collapse min-w-[900px]">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                                <th className="p-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Informations Client</th>
                                <th className="p-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Détails Panier</th>
                                <th className="p-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-right">Total</th>
                                <th className="p-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">Statut</th>
                                <th className="p-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-right">Actions</th>
                            </tr>
                        </thead>

                        <motion.tbody variants={containerVariants} initial="hidden" animate="show" className="divide-y divide-white/5">
                            <AnimatePresence>
                                {orders.length === 0 ? (
                                    <tr><td colSpan={5} className="p-20 text-center text-zinc-600 uppercase text-[10px] font-black tracking-widest">Aucune commande</td></tr>
                                ) : (
                                    orders.map((order) => {
                                        const statusConf = getStatusConfig(order.status);
                                        return (
                                            <motion.tr variants={itemVariants} key={order.id} className="hover:bg-white/[0.02] transition-colors group">
                                                <td className="p-8">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-zinc-500"><User size={18} /></div>
                                                        <div>
                                                            <div className="font-black text-sm text-white uppercase">Client VIP</div>
                                                            <div className="flex items-center gap-2 text-[10px] text-zinc-500 mt-1 font-bold">
                                                                <Calendar size={12} />
                                                                {new Date(order.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-8">
                                                    <div className="space-y-1.5">
                                                        {(order.items || []).map((item, idx) => (
                                                            <div key={idx} className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                                                                <span className="text-red-600 font-black bg-red-600/10 px-2 py-0.5 rounded border border-red-600/20">x{item.quantity}</span>
                                                                <span className="uppercase text-[11px] font-bold">{item.name}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="p-8 text-right"><div className="font-black text-2xl text-white italic tracking-tighter">{(order.total ?? 0).toFixed(0)}€</div></td>
                                                <td className="p-8 text-center">
                                                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border ${statusConf.bg} ${statusConf.text} ${statusConf.border}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full bg-current ${order.status === 'REDIRECTED' ? 'animate-pulse' : ''}`} />
                                                        {statusConf.label}
                                                    </span>
                                                </td>
                                                <td className="p-8 text-right">
                                                    {order.status === 'REDIRECTED' ? (
                                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button onClick={() => updateStatus(order.id, 'VALIDATED')} className="cursor-pointer p-3 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all hover:scale-110 active:scale-95"><Check size={18} /></button>
                                                            <button onClick={() => updateStatus(order.id, 'CANCELLED')} className="cursor-pointer p-3 bg-red-600/10 text-red-600 rounded-xl border border-red-600/20 hover:bg-red-600 hover:text-white transition-all hover:scale-110 active:scale-95"><X size={18} /></button>
                                                        </div>
                                                    ) : (<div className="flex justify-end opacity-20 pointer-events-none"><ChevronRight size={16} className="text-zinc-600" /></div>)}
                                                </td>
                                            </motion.tr>
                                        );
                                    })
                                )}
                            </AnimatePresence>
                        </motion.tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}