import { useEffect, useState, useRef, useMemo } from 'react';
import api from '../api';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ShoppingCart, LogOut, Send, ShieldCheck, ChevronDown, Volume2, VolumeX, Search, X } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// 💎 IMPORTS ATOMIQUES
import ProductCard, { type Product } from '../components/ProductCard';
import CartSidebar, { type CartItem } from '../components/CartSidebar';
import AnimatedBackground from '../components/AnimatedBackground';

export default function Store() {
    // --- ÉTATS ---
    const [products, setProducts] = useState<Product[]>([]);
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Audio, Filtres & Recherche
    const [isPlaying, setIsPlaying] = useState(false);
    const [audioError, setAudioError] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const [activeFarm, setActiveFarm] = useState<string>('');
    const [activeCategory, setActiveCategory] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const [isFarmMenuOpen, setIsFarmMenuOpen] = useState(false);
    const [isCatMenuOpen, setIsCatMenuOpen] = useState(false);

    const navigate = useNavigate();
    const { scrollY } = useScroll();

    // 🛡️ SÉCURITÉ : VÉRIFICATION DU TOKEN
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) navigate('/');
        if (localStorage.getItem('role') === 'ADMIN') setIsAdmin(true);
    }, [navigate]);

    // --- AUDIO & MÉDIA ---
    useEffect(() => {
        const initAudio = async () => {
            if (audioRef.current) {
                audioRef.current.volume = 0.2;
                if ('mediaSession' in navigator) {
                    navigator.mediaSession.metadata = new MediaMetadata({
                        title: 'Ambiance Lounge',
                        artist: 'NBLG. Social Club',
                        artwork: [{ src: '/nblg-logo.png', sizes: '512x512', type: 'image/png' }]
                    });
                }
                try { await audioRef.current.play(); setIsPlaying(true); } catch { setAudioError(true); }
            }
        };
        initAudio();
    }, []);

    // 🔄 CHARGEMENT INTELLIGENT
    useEffect(() => {
        const fetchProducts = async () => {
            setIsLoading(true);
            try {
                const params = {
                    farm: activeFarm || undefined,
                    category: activeCategory || undefined,
                    search: searchQuery || undefined
                };

                const res = await api.get('/products', { params });
                const data = res.data.products || res.data;

                setProducts(data);

                if (allProducts.length === 0 && !activeFarm && !activeCategory && !searchQuery) {
                    setAllProducts(data);
                }
            } catch (err: any) {
                console.error(err);
            } finally { setIsLoading(false); }
        };

        const delayDebounce = setTimeout(() => {
            fetchProducts();
        }, 300);

        return () => clearTimeout(delayDebounce);
    }, [activeFarm, activeCategory, searchQuery, allProducts.length]);

    // --- LOGIQUE METIER ---
    const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    const filterOptions = useMemo(() => {
        const source = allProducts.length > 0 ? allProducts : products;
        const getUnique = (items: string[]) => Array.from(new Set(items.map(i => i.trim().toUpperCase())));
        return {
            farms: getUnique(source.map(p => p.farmName)),
            categories: getUnique(source.map(p => p.category))
        };
    }, [allProducts, products]);

    const addToCart = (product: Product, strain: string, priceObj: { weight: string, price: number }) => {
        const cartId = `${product.id}-${strain}-${priceObj.weight}`;
        setCart(prev => {
            const existing = prev.find(i => i.cartId === cartId);
            if (existing) return prev.map(i => i.cartId === cartId ? { ...i, quantity: i.quantity + 1 } : i);
            return [...prev, {
                cartId, id: product.id, farmName: product.farmName, category: product.category,
                selectedStrain: strain, selectedWeight: priceObj.weight, price: priceObj.price, quantity: 1, imageUrl: product.imageUrl
            }];
        });
        setIsCartOpen(true);
    };

    const updateQuantity = (cartId: string, delta: number) => {
        setCart(prev => prev.map(item => item.cartId === cartId ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
    };

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        const toastId = toast.loading('Validation...');
        try {
            const orderItems = cart.map(item => ({
                productId: item.id,
                name: `${item.farmName} - ${item.selectedStrain} (${item.selectedWeight})`,
                quantity: item.quantity,
                selectedWeight: item.selectedWeight,
                selectedStrain: item.selectedStrain,
                price: item.price
            }));

            const response = await api.post('/orders/checkout', { items: orderItems, total: cartTotal });
            window.open(response.data.snapURL, '_blank');
            setCart([]); setIsCartOpen(false); toast.success('Direction Snap !', { id: toastId });
        } catch { toast.error("Erreur commande", { id: toastId }); }
    };

    const toggleMusic = () => {
        if (!audioRef.current) return;
        isPlaying ? audioRef.current.pause() : (audioRef.current.play(), setAudioError(false));
        setIsPlaying(!isPlaying);
    };

    // ✅ ANIMATIONS AJUSTÉES POUR LE SCROLL PLUS LONG (jusqu'à 800px au lieu de 500px)
    const heroOpacity = useTransform(scrollY, [0, 800], [1, 0]);
    const heroScale = useTransform(scrollY, [0, 800], [1, 0.8]);
    const navBackground = useTransform(scrollY, [0, 800], ['rgba(5,5,5,0)', 'rgba(5,5,5,0.98)']);

    return (
        <div className="min-h-screen text-white font-sans relative bg-[#050505] selection:bg-red-600">
            <AnimatedBackground />
            <Toaster position="top-center" />
            <audio ref={audioRef} src="/nblg-track.mp3" loop />

            {/* 👑 HERO : LOGO FIXE AU FOND - ✅ HAUTEUR AUGMENTÉE À 130dvh */}
            <motion.section
                style={{ opacity: heroOpacity, scale: heroScale }}
                className="h-[130dvh] w-full flex flex-col items-center justify-center fixed top-0 z-0 pointer-events-none"
            >
                <div className="w-[50vw] h-[50vw] bg-red-600/10 blur-[120px] rounded-full absolute" />
                <img src="/nblg-logo.png" className="w-[300px] md:w-[500px] relative z-10 drop-shadow-[0_0_50px_rgba(220,38,38,0.3)]" alt="NBLG" />

                {/* Indicateur de scroll */}
                <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute bottom-20 md:bottom-10"
                >
                    <ChevronDown className="text-red-600 w-6 h-6" />
                </motion.div>
            </motion.section>

            {/* 🧭 NAVBAR */}
            <motion.nav style={{ backgroundColor: navBackground }} className="fixed top-0 w-full h-[80px] z-[70] border-b border-white/5 backdrop-blur-2xl flex items-center transition-all">
                <div className="w-full max-w-[1600px] mx-auto px-6 flex justify-between items-center relative">
                    <div className="flex items-center gap-4 md:gap-8 flex-1">
                        <Link to="/" className={`text-3xl font-black italic uppercase tracking-tighter hover:text-red-600 transition-colors ${isSearchOpen ? 'hidden md:block' : 'block'}`}>NBLG.</Link>

                        {/* SEARCH */}
                        <div className={`relative transition-all duration-300 ${isSearchOpen ? 'w-full' : 'w-auto'}`}>
                            <div className={`flex items-center bg-white/5 rounded-full border border-white/10 overflow-hidden transition-all ${isSearchOpen || searchQuery ? 'w-full md:w-64 pl-4 pr-2 bg-black/50' : 'w-10 h-10 md:w-64 md:pl-4 md:pr-2 cursor-pointer md:bg-white/5'} justify-center md:justify-start`}>
                                <Search size={16} className={`text-zinc-400 min-w-[16px] ${isSearchOpen ? '' : 'md:mr-2'}`} onClick={() => setIsSearchOpen(true)} />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="RECHERCHER..."
                                    className={`bg-transparent border-none outline-none text-xs font-black text-white placeholder:text-zinc-600 w-full h-10 uppercase tracking-wider ${isSearchOpen ? 'block' : 'hidden md:block'}`}
                                    onBlur={() => !searchQuery && setIsSearchOpen(false)}
                                    autoFocus={isSearchOpen}
                                />
                                {(searchQuery || isSearchOpen) && (
                                    <button onClick={() => { setSearchQuery(''); setIsSearchOpen(false); }} className="md:hidden p-2 text-zinc-500"><X size={14} /></button>
                                )}
                            </div>
                        </div>

                        {/* FILTRES PC */}
                        <div className={`hidden md:flex items-center gap-4 ${isSearchOpen ? 'opacity-0' : 'opacity-100'} transition-opacity`}>
                            {['Fermes', 'Qualités'].map((label) => (
                                <div key={label} className="relative" onMouseLeave={() => label === 'Fermes' ? setIsFarmMenuOpen(false) : setIsCatMenuOpen(false)}>
                                    <button onMouseEnter={() => label === 'Fermes' ? setIsFarmMenuOpen(true) : setIsCatMenuOpen(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-white/5 hover:bg-white/10 transition-all">
                                        {label === 'Fermes' ? (activeFarm || label) : (activeCategory || label)} <ChevronDown size={14} />
                                    </button>
                                    <AnimatePresence>
                                        {(label === 'Fermes' ? isFarmMenuOpen : isCatMenuOpen) && (
                                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-full left-0 mt-2 w-48 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl py-2">
                                                <button onClick={() => label === 'Fermes' ? setActiveFarm('') : setActiveCategory('')} className="w-full text-left px-4 py-3 text-[10px] font-black uppercase hover:bg-white/5">Toutes</button>
                                                {(label === 'Fermes' ? filterOptions.farms : filterOptions.categories).map(opt => (
                                                    <button key={opt} onClick={() => label === 'Fermes' ? setActiveFarm(opt) : setActiveCategory(opt)} className="w-full text-left px-4 py-3 text-[10px] font-black uppercase hover:bg-white/5">{opt}</button>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={`flex items-center gap-3 md:gap-6 ${isSearchOpen ? 'hidden md:flex' : 'flex'}`}>
                        {isAdmin && <Link to="/admin/inventory" className="hidden sm:flex items-center gap-2 bg-red-600/10 text-red-500 px-4 py-2 rounded-full text-[9px] font-black uppercase hover:bg-red-600 hover:text-white transition-all"><ShieldCheck size={12} /> Dashboard</Link>}
                        <button onClick={() => { localStorage.clear(); navigate('/'); }} className="w-10 h-10 md:w-auto md:px-4 md:py-2 rounded-full md:rounded-full bg-white/5 flex items-center justify-center gap-2 text-zinc-400 hover:text-white active:scale-95 transition-all"><LogOut size={16} /><span className="hidden md:inline text-[10px] font-black uppercase">Quitter</span></button>
                        <button onClick={() => setIsCartOpen(true)} className="bg-white text-black px-4 py-3 rounded-full font-black text-[10px] uppercase flex items-center gap-3 shadow hover:scale-105 transition-transform"><ShoppingCart size={16} /> <span className="hidden sm:inline">Panier</span> {cart.reduce((acc, i) => acc + i.quantity, 0) > 0 && <span className="bg-red-600 text-white px-2 py-0.5 rounded-full">{cart.reduce((acc, i) => acc + i.quantity, 0)}</span>}</button>
                    </div>
                </div>
                {isLoading && <motion.div className="absolute bottom-0 left-0 h-[1px] bg-red-600 w-full" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, repeat: Infinity }} />}
            </motion.nav>

            {/* 🛍️ CATALOGUE : Commence après le Hero - ✅ MARGE AUGMENTÉE À mt-[130dvh] */}
            <div className="relative z-10 mt-[130dvh] bg-[#050505] min-h-screen rounded-t-[40px] md:rounded-t-[60px] shadow-[0_-30px_60px_rgba(0,0,0,0.9)] border-t border-white/5 pt-20">
                <header className="pb-16 text-center px-6">
                    <h1 className="text-5xl md:text-7xl font-black uppercase italic tracking-tighter mb-4 drop-shadow-lg">
                        {searchQuery ? `Recherche: "${searchQuery}"` : 'La Sélection'}
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-red-500">
                        {products.length} Résultats • {activeFarm || activeCategory || 'Club Privé'}
                    </p>
                </header>

                <main className="
                    max-w-7xl mx-auto px-6 pb-20
                    flex gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar 
                    md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-10 md:overflow-visible
                ">
                    <AnimatePresence mode="popLayout">
                        {products.map(p => (
                            <motion.div
                                layout
                                key={p.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.4 }}
                                className="min-w-[85vw] snap-center md:min-w-0"
                            >
                                <ProductCard product={p} onAdd={addToCart} />
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {products.length === 0 && !isLoading && (
                        <div className="w-full text-center py-20 opacity-50 md:col-span-full">
                            <p className="font-black uppercase tracking-widest text-xs">Aucun produit trouvé</p>
                        </div>
                    )}
                </main>
            </div>

            <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} cart={cart} updateQuantity={updateQuantity} removeFromCart={(id) => setCart(prev => prev.filter(i => i.cartId !== id))} clearCart={() => setCart([])} cartTotal={cartTotal} handleCheckout={handleCheckout} />

            <div className="fixed bottom-6 left-6 z-[80] flex flex-col gap-3">
                <a href="https://t.me/nblgboyzz87" target="_blank" className="w-12 h-12 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all"><Send size={18} /></a>
                <button onClick={toggleMusic} className="w-12 h-12 rounded-full bg-[#0a0a0a] backdrop-blur-xl border border-white/10 flex items-center justify-center hover:bg-zinc-900 transition-all">{isPlaying ? <Volume2 size={18} /> : <VolumeX size={18} className={audioError ? 'text-red-500' : ''} />}</button>
            </div>
        </div>
    );
}