import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, X, Trash2, CheckCircle2 } from 'lucide-react';

// On exporte l'interface pour pouvoir l'utiliser dans Store.tsx
export interface CartItem {
    cartId: string;
    id: string;
    farmName: string;
    category: string;
    selectedStrain: string;
    selectedWeight: string;
    price: number;
    quantity: number;
    imageUrl?: string;
}

interface CartSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    cart: CartItem[];
    updateQuantity: (cartId: string, delta: number) => void;
    removeFromCart: (cartId: string) => void;
    clearCart: () => void;
    cartTotal: number;
    handleCheckout: () => void;
    checkoutLoading?: boolean;
}

export default function CartSidebar({
    isOpen,
    onClose,
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    handleCheckout,
    checkoutLoading = false
}: CartSidebarProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex justify-end">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="cursor-pointer absolute inset-0 bg-black/80 backdrop-blur-md"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 30, stiffness: 300 }}
                        className="relative w-full max-w-lg bg-[#080808] h-full flex flex-col p-8 md:p-10 border-l border-white/5 shadow-2xl"
                    >
                        <div className="flex justify-between items-center mb-10">
                            <h2 className="text-4xl font-black uppercase italic tracking-tighter">Panier</h2>
                            <button onClick={onClose} className="cursor-pointer w-12 h-12 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center opacity-20 pointer-events-none">
                                    <ShoppingBag size={80} className="mb-6" />
                                    <p className="font-black uppercase tracking-[0.3em] text-[10px]">Le panier est vide</p>
                                </div>
                            ) : (
                                cart.map(item => (
                                    <div key={item.cartId} className="bg-white/5 p-5 rounded-[25px] flex items-center gap-4 border border-white/5">
                                        <div className="flex-1">
                                            <h4 className="font-black text-red-600 uppercase text-[9px] tracking-widest mb-1">{item.farmName}</h4>
                                            <p className="font-black text-sm uppercase tracking-tight leading-none">{item.selectedStrain}</p>
                                            <div className="flex items-center gap-3 mt-3">
                                                <div className="flex items-center bg-black/50 rounded-full border border-white/10 p-1">
                                                    <button onClick={() => updateQuantity(item.cartId, -1)} className="cursor-pointer w-6 h-6 flex items-center justify-center hover:text-red-500 transition-colors text-xs">-</button>
                                                    <span className="w-6 text-center text-[10px] font-black">{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.cartId, 1)} className="cursor-pointer w-6 h-6 flex items-center justify-center hover:text-red-500 transition-colors text-xs">+</button>
                                                </div>
                                                <span className="text-zinc-500 text-[9px] font-black uppercase">{item.selectedWeight}</span>
                                            </div>
                                        </div>
                                        <div className="text-right flex flex-col items-end gap-2">
                                            <p className="font-black text-xl">{(item.price * item.quantity).toFixed(0)}€</p>
                                            <button onClick={() => removeFromCart(item.cartId)} className="cursor-pointer text-zinc-600 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="pt-8 border-t border-white/5 mt-4">
                            <div className="flex justify-between items-end mb-6">
                                <span className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.2em]">Total</span>
                                <span className="text-4xl font-black italic text-white">{cartTotal}€</span>
                            </div>
                            <button
                                onClick={handleCheckout}
                                disabled={cart.length === 0 || checkoutLoading}
                                className="cursor-pointer w-full bg-red-600 py-6 rounded-[25px] font-black text-[11px] uppercase tracking-[0.3em] shadow-[0_20px_40px_rgba(220,38,38,0.3)] hover:bg-red-700 transition-all active:scale-95 disabled:opacity-20 flex items-center justify-center gap-3"
                            >
                                {checkoutLoading ? 'Chargement...' : <><CheckCircle2 size={20} /> Valider Snap</>}
                            </button>
                            {cart.length > 0 && <button onClick={clearCart} className="cursor-pointer w-full mt-4 py-3 text-[9px] font-black uppercase text-zinc-600 hover:text-white transition-colors tracking-[0.2em]">Vider le panier</button>}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}