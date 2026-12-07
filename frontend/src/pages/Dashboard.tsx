import { useEffect, useState } from 'react';
import api from '../api';
import { motion, AnimatePresence, type Variants } from 'framer-motion'; // 🚨 LE FIX EST ICI (ajout de "type")
import { Check, X, Activity, Clock, ShoppingBag, ChevronRight } from 'lucide-react';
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
    items: OrderItem[];
    totalAmount: number;
    status: 'PENDING' | 'VALIDATED' | 'CANCELLED' | 'REDIRECTED';
    createdAt: string;
}

export default function Dashboard() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            const res = await api.get('/orders');
            const data = res.data.orders || res.data;
            const safeData = Array.isArray(data) ? data : [];
            setOrders(safeData.sort((a: Order, b: Order) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        } catch (err) {
            toast.error("Impossible de charger les commandes");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchOrders(); }, []);

    const updateOrderStatus = async (id: string, newStatus: string) => {
        const toastId = toast.loading("Mise à jour...");
        try {
            await api.patch(`/orders/${id}/status`, { status: newStatus });
            toast.success("Statut mis à jour", { id: toastId });
            fetchOrders();
        } catch (err) {
            toast.error("Erreur de mise à jour", { id: toastId });
        }
    };

    // Configuration des badges de statut
    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'REDIRECTED': return { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/20', label: 'Snapchat' };
            case 'VALIDATED': return { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/20', label: 'Validé' };
            case 'CANCELLED': return { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/20', label: 'Annulé' };
            default: return { bg: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500/20', label: 'En attente' };
        }
    };

    // Configuration des animations (Typé strictement avec Variants)
    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0.3 } }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-[60vh] opacity-50 pointer-events-none">
            <Activity size={40} className="animate-pulse mb-4 text-zinc-500" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Synchronisation...</span>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto font-sans selection:bg-red-600">
            <Toaster position="top-right" toastOptions={{ style: { background: '#18181b', color: '#fff', border: '1px solid #27272a' } }} />

            {/* HEADER DASHBOARD */}
            <div className="mb-12 flex flex-col md:flex-row md:justify-between md:items-end gap-6">
                <div>
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 mb-4 text-red-600">
                        <Activity size={20} className="drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]" />
                        <span className="text-[11px] font-black uppercase tracking-[0.4em]">Vue d'ensemble</span>
                    </motion.div>
                    <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-5xl md:text-7xl font-black tracking-tighter uppercase italic text-white leading-none drop-shadow-2xl">
                        Dashboard
                    </motion.h1>
                </div>

                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0a0a0a] border border-white/5 px-6 py-4 rounded-3xl flex items-center gap-4 shadow-2xl">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                        <ShoppingBag size={16} className="text-zinc-400" />
                    </div>
                    <div>
                        <p className="text-[9px] font-black uppercase text-zinc-500 tracking-widest">Volume Global</p>
                        <p className="text-2xl font-black text-white">{orders.length}</p>
                    </div>
                </motion.div>
            </div>

            {/* TABLEAU PREMIUM */}
            <div className="bg-[#0a0a0a] border border-white/5 rounded-[40px] shadow-[0_20px_60px_rgba(0,0,0,0.5)] overflow-hidden">
                <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                                <th className="p-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Horodatage</th>
                                <th className="p-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Contenu (Détails)</th>
                                <th className="p-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Valorisation</th>
                                <th className="p-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">État Actuel</th>
                                <th className="p-8 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-right">Contrôles</th>
                            </tr>
                        </thead>

                        <motion.tbody
                            variants={containerVariants}
                            initial="hidden"
                            animate="show"
                            className="divide-y divide-white/5"
                        >
                            <AnimatePresence>
                                {orders.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-20 text-center text-zinc-600 uppercase text-[10px] font-black tracking-widest">
                                            Aucune transaction enregistrée
                                        </td>
                                    </tr>
                                ) : (
                                    orders.map((order) => {
                                        const statusConf = getStatusConfig(order.status);
                                        return (
                                            <motion.tr
                                                variants={itemVariants}
                                                key={order.id}
                                                className="hover:bg-white/[0.02] transition-colors group"
                                            >
                                                {/* DATE */}
                                                <td className="p-8">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-500">
                                                            <Clock size={12} />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-black text-white">
                                                                {new Date(order.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                                                            </span>
                                                            <span className="text-[10px] font-bold text-zinc-500 tracking-widest">
                                                                {new Date(order.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* CONTENU PANIER */}
                                                <td className="p-8">
                                                    <div className="flex flex-col gap-2">
                                                        {(order.items || []).map((item, idx) => (
                                                            <div key={idx} className="flex items-center gap-2 text-xs font-medium">
                                                                <span className="text-red-600 font-black tracking-tighter bg-red-600/10 px-2 py-0.5 rounded-md border border-red-600/20">
                                                                    x{item.quantity}
                                                                </span>
                                                                <span className="uppercase text-[11px] font-bold text-zinc-300 tracking-wider">
                                                                    {item.name}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </td>

                                                {/* TOTAL */}
                                                <td className="p-8">
                                                    <div className="font-black text-2xl text-white italic tracking-tighter">
                                                        {(order.totalAmount ?? 0).toFixed(0)}€
                                                    </div>
                                                </td>

                                                {/* STATUT */}
                                                <td className="p-8 text-center">
                                                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border ${statusConf.bg} ${statusConf.text} ${statusConf.border}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full bg-current ${order.status === 'REDIRECTED' ? 'animate-pulse' : ''}`} />
                                                        {statusConf.label}
                                                    </span>
                                                </td>

                                                {/* ACTIONS */}
                                                <td className="p-8 text-right">
                                                    {order.status === 'REDIRECTED' ? (
                                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button
                                                                onClick={() => updateOrderStatus(order.id, 'VALIDATED')}
                                                                className="cursor-pointer w-10 h-10 flex items-center justify-center bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all hover:scale-110 active:scale-95 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                                                                title="Valider la commande"
                                                            >
                                                                <Check size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => updateOrderStatus(order.id, 'CANCELLED')}
                                                                className="cursor-pointer w-10 h-10 flex items-center justify-center bg-red-600/10 text-red-600 rounded-xl border border-red-600/20 hover:bg-red-600 hover:text-white transition-all hover:scale-110 active:scale-95 shadow-[0_0_15px_rgba(220,38,38,0.1)]"
                                                                title="Annuler"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex justify-end opacity-20 pointer-events-none">
                                                            <ChevronRight size={16} className="text-zinc-600" />
                                                        </div>
                                                    )}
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