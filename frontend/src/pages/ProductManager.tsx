import { useEffect, useState } from 'react';
import api from '../api';
import { imageUrl } from '../config';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Trash2,
    Edit3,
    Plus,
    X,
    Package,
    Image as ImageIcon,
    CheckCircle2,
    Layers,
    Tag,
    Scale
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// ==========================================
// INTERFACES
// ==========================================
interface Product {
    id: string;
    farmName: string;
    farmBadge?: string;
    category: string;
    strains: string[];
    prices: { weight: string, price: number }[];
    stock: number;
    imageUrl?: string;
}

export default function ProductManager() {
    const [products, setProducts] = useState<Product[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/products');
            setProducts(res.data.products || res.data);
        } catch (error) {
            toast.error("Impossible de charger l'inventaire");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { fetchProducts(); }, []);

    const handleDelete = async (id: string) => {
        if (window.confirm("Supprimer définitivement cette carte ? L'action est irréversible.")) {
            const toastId = toast.loading("Suppression...");
            try {
                await api.delete(`/products/${id}`);
                toast.success("Produit supprimé avec succès", { id: toastId });
                fetchProducts();
            } catch (error) {
                toast.error("Erreur lors de la suppression", { id: toastId });
            }
        }
    };

    return (
        <div className="text-white font-sans selection:bg-red-600">
            <Toaster position="top-right" toastOptions={{ style: { background: '#18181b', color: '#fff', border: '1px solid #27272a' } }} />

            {/* HEADER DASHBOARD */}
            <div className="max-w-7xl mx-auto mb-16 flex flex-col md:flex-row md:justify-between md:items-end gap-6">
                <div>
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 mb-4 text-red-600">
                        <Package size={20} className="drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]" />
                        <span className="text-[11px] font-black uppercase tracking-[0.4em]">Gestion Stock</span>
                    </motion.div>
                    <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-6xl md:text-7xl font-black tracking-tighter uppercase italic text-white leading-none drop-shadow-2xl">
                        Inventaire
                    </motion.h1>
                </div>

                <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
                    className="cursor-pointer bg-white text-black px-8 py-5 rounded-[25px] text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-[0_15px_30px_rgba(255,255,255,0.15)] hover:shadow-[0_20px_40px_rgba(255,255,255,0.25)] transition-all"
                >
                    <Plus size={18} /> Ajouter une Carte
                </motion.button>
            </div>

            {/* LOADER */}
            {isLoading && (
                <div className="flex flex-col items-center justify-center py-20 opacity-50 pointer-events-none">
                    <Package size={40} className="animate-bounce mb-4 text-zinc-500" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Chargement des données...</span>
                </div>
            )}

            {/* GRILLE DE PRODUITS */}
            {!isLoading && (
                <motion.div
                    layout
                    className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                >
                    <AnimatePresence mode="popLayout">
                        {products.length === 0 ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-full py-20 text-center border border-dashed border-zinc-800 rounded-[40px] bg-zinc-900/20">
                                <p className="text-zinc-500 font-black uppercase text-xs tracking-[0.3em]">Votre inventaire est vide.</p>
                            </motion.div>
                        ) : (
                            products.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    onEdit={(p) => { setEditingProduct(p); setIsModalOpen(true); }}
                                    onDelete={handleDelete}
                                />
                            ))
                        )}
                    </AnimatePresence>
                </motion.div>
            )}

            {/* MODAL DE FORMULAIRE */}
            <AnimatePresence>
                {isModalOpen && (
                    <ProductForm
                        product={editingProduct}
                        onClose={() => setIsModalOpen(false)}
                        onSuccess={() => { fetchProducts(); setIsModalOpen(false); }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

// ==========================================
// SOUS-COMPOSANT : CARTE PRODUIT (COMPACT & ELITE)
// ==========================================
function ProductCard({ product, onEdit, onDelete }: { product: Product, onEdit: (p: Product) => void, onDelete: (id: string) => void }) {
    const isOutOfStock = product.stock <= 0;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
            className="group bg-[#0a0a0a] border border-white/5 rounded-[40px] overflow-hidden hover:border-red-600/30 transition-all duration-500 flex flex-col shadow-2xl relative"
        >
            {/* OVERLAY RUPTURE DE STOCK */}
            {isOutOfStock && (
                <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
                    <div className="bg-red-600 text-white px-6 py-2 rounded-full font-black uppercase tracking-[0.3em] text-[10px] shadow-2xl rotate-[-12deg]">
                        Rupture de stock
                    </div>
                </div>
            )}

            {/* Zone Image */}
            <div className="relative h-56 overflow-hidden bg-black flex items-center justify-center border-b border-white/5">
                <img
                    src={product.imageUrl ? imageUrl(product.imageUrl) : '/nblg-logo.png'}
                    className="w-full h-full object-cover opacity-50 group-hover:opacity-80 group-hover:scale-110 transition-all duration-1000 ease-out"
                    alt={product.farmName}
                    onError={(e) => { e.currentTarget.src = '/nblg-logo.png'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/50 to-transparent pointer-events-none" />

                {product.farmBadge && (
                    <span className="absolute top-5 left-5 bg-red-600 text-white text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-xl pointer-events-none">
                        {product.farmBadge}
                    </span>
                )}

                {/* Bulle de Stock */}
                <div className="absolute top-5 right-5 flex flex-col items-end pointer-events-none">
                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg border backdrop-blur-md ${isOutOfStock ? 'bg-red-900/80 text-red-200 border-red-500/30' : 'bg-emerald-900/80 text-emerald-200 border-emerald-500/30'}`}>
                        {product.stock} PCS
                    </span>
                </div>
            </div>

            {/* Contenu Infos */}
            <div className="p-8 flex-1 flex flex-col relative z-10">
                <div className="mb-6">
                    <h3 className="font-black text-2xl uppercase tracking-tighter text-white italic mb-2 leading-none">
                        {product.farmName}
                    </h3>
                    <div className="inline-block px-3 py-1 rounded-full bg-white/5 border border-white/10">
                        <span className="font-bold text-red-500 uppercase text-[9px] tracking-[0.3em]">
                            {product.category}
                        </span>
                    </div>
                </div>

                <div className="space-y-4 mb-8 flex-1">
                    <div>
                        <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Layers size={10} /> Variétés ({product.strains.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {product.strains.slice(0, 3).map(s => (
                                <span key={s} className="bg-white/5 border border-white/10 text-zinc-300 text-[9px] px-2 py-1 rounded-md font-bold uppercase tracking-wider">
                                    {s}
                                </span>
                            ))}
                            {product.strains.length > 3 && (
                                <span className="bg-white/5 border border-white/10 text-zinc-500 text-[9px] px-2 py-1 rounded-md font-bold uppercase">
                                    +{product.strains.length - 3}
                                </span>
                            )}
                        </div>
                    </div>

                    <div>
                        <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Tag size={10} /> Tarifs ({product.prices.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {product.prices.slice(0, 3).map(p => (
                                <span key={p.weight} className="text-zinc-400 text-[10px] font-bold bg-black px-2 py-1 rounded-md border border-zinc-900">
                                    {p.weight}: <span className="text-white">{p.price}€</span>
                                </span>
                            ))}
                            {product.prices.length > 3 && (
                                <span className="text-zinc-600 text-[10px] font-bold">...</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 relative z-30">
                    <button
                        onClick={() => onEdit(product)}
                        className="cursor-pointer flex-1 bg-white/5 hover:bg-white hover:text-black text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 border border-white/10 hover:shadow-xl active:scale-95"
                    >
                        <Edit3 size={14} /> Modifier
                    </button>
                    <button
                        onClick={() => onDelete(product.id)}
                        className="cursor-pointer w-14 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded-2xl flex items-center justify-center transition-all border border-red-600/20 active:scale-95 hover:shadow-[0_0_20px_rgba(220,38,38,0.4)]"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

// ==========================================
// SOUS-COMPOSANT : FORMULAIRE (MODAL ELITE & RESPONSIVE)
// ==========================================
function ProductForm({ product, onClose, onSuccess }: { product: Product | null, onClose: () => void, onSuccess: () => void }) {
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);

    const [farmName, setFarmName] = useState(product?.farmName || '');
    const [farmBadge, setFarmBadge] = useState(product?.farmBadge || '');
    const [category, setCategory] = useState(product?.category || '');
    const [stock, setStock] = useState(product?.stock || 0);
    const [strains, setStrains] = useState<string[]>(product?.strains?.length ? [...product.strains] : ['']);
    const [prices, setPrices] = useState<{ weight: string, price: number }[]>(
        product?.prices?.length ? [...product.prices] : [{ weight: '', price: 0 }]
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (farmName.trim() === '' || category.trim() === '') {
            return toast.error("Le nom de la ferme et la catégorie sont obligatoires.");
        }

        setLoading(true);
        const toastId = toast.loading("Enregistrement en cours...");

        const formData = new FormData();
        formData.append('farmName', farmName);
        formData.append('farmBadge', farmBadge);
        formData.append('category', category);
        formData.append('stock', stock.toString());
        formData.append('strains', JSON.stringify(strains.filter(s => s.trim() !== '')));
        formData.append('prices', JSON.stringify(prices.filter(p => p.weight.trim() !== '' && p.price > 0)));

        if (file) formData.append('image', file);

        try {
            if (product) {
                await api.patch(`/products/${product.id}`, formData);
                toast.success("Carte mise à jour avec succès", { id: toastId });
            } else {
                await api.post('/products', formData);
                toast.success("Nouvelle carte créée", { id: toastId });
            }
            onSuccess();
        } catch (error) {
            toast.error("Échec de l'opération. Vérifiez les données.", { id: toastId });
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-end sm:items-center justify-center p-0 sm:p-4 z-[100]"
        >
            {/* Clic à l'extérieur pour fermer */}
            <div className="cursor-pointer absolute inset-0" onClick={onClose} />

            <motion.form
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                onSubmit={handleSubmit}
                className="bg-[#080808] border-t sm:border border-white/10 w-full max-w-3xl h-[90vh] sm:h-auto sm:max-h-[90vh] rounded-t-[40px] sm:rounded-[40px] shadow-[0_-20px_60px_rgba(0,0,0,0.8)] relative z-10 flex flex-col"
            >
                {/* Header Modal (Fixe) */}
                <div className="p-6 sm:p-10 border-b border-white/5 flex items-center justify-between bg-[#080808] rounded-t-[40px] z-20">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter italic flex items-center gap-3 text-white">
                            {product ? 'Éditer' : 'Ajouter'}
                        </h2>
                        <p className="text-zinc-500 text-[9px] font-bold uppercase tracking-widest mt-1">Configurez la carte</p>
                    </div>
                    <button type="button" onClick={onClose} className="cursor-pointer w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-red-600 transition-all">
                        <X size={20} />
                    </button>
                </div>

                {/* Contenu Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-8 scroll-smooth no-scrollbar">

                    {/* Section : Identité */}
                    <div className="space-y-4">
                        <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.3em] mb-2 flex items-center gap-2"><Tag size={14} /> 1. Identité</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2 ml-2">Nom Producteur *</label>
                                <input type="text" placeholder="Ex: FLYFARM" value={farmName} onChange={e => setFarmName(e.target.value)} required className="w-full bg-black border border-white/10 p-4 rounded-2xl outline-none focus:bg-white/5 focus:border-red-600 transition-all font-black uppercase text-sm placeholder:text-zinc-700" />
                            </div>
                            <div>
                                <label className="block text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2 ml-2">Qualité / Catégorie *</label>
                                <input type="text" placeholder="Ex: STATIC SIFT" value={category} onChange={e => setCategory(e.target.value)} required className="w-full bg-black border border-white/10 p-4 rounded-2xl outline-none focus:bg-white/5 focus:border-red-600 transition-all font-black uppercase text-sm placeholder:text-zinc-700" />
                            </div>
                        </div>
                    </div>

                    {/* Section : Variétés */}
                    <div className="bg-[#0c0c0c] p-5 rounded-[30px] border border-white/5">
                        <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.3em] mb-4 flex items-center gap-2"><Layers size={14} /> 2. Variétés</p>
                        <div className="space-y-3">
                            {strains.map((s, i) => (
                                <div key={i} className="flex gap-2">
                                    <input type="text" placeholder="Nom de la variété" value={s} onChange={e => {
                                        const n = [...strains]; n[i] = e.target.value; setStrains(n);
                                    }} className="flex-1 bg-black border border-white/10 p-4 rounded-2xl text-sm uppercase font-bold outline-none focus:border-red-500 transition-colors placeholder:text-zinc-700" />
                                    {strains.length > 1 && (
                                        <button type="button" onClick={() => setStrains(strains.filter((_, idx) => idx !== i))} className="cursor-pointer w-12 flex items-center justify-center bg-black border border-white/10 rounded-2xl text-zinc-500 hover:text-red-500 transition-all"><X size={18} /></button>
                                    )}
                                </div>
                            ))}
                            <button type="button" onClick={() => setStrains([...strains, ''])} className="cursor-pointer w-full py-4 bg-white/5 hover:bg-white/10 border border-dashed border-white/10 rounded-2xl text-[10px] font-black text-white transition-all uppercase tracking-widest mt-2 flex items-center justify-center gap-2"><Plus size={14} /> Ajouter une variété</button>
                        </div>
                    </div>

                    {/* Section : Prix (Responsive) */}
                    <div className="bg-[#0c0c0c] p-5 rounded-[30px] border border-white/5">
                        <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.3em] mb-4 flex items-center gap-2"><Scale size={14} /> 3. Tarifs</p>
                        <div className="space-y-3">
                            {prices.map((p, i) => (
                                <div key={i} className="flex gap-2 items-center">
                                    <input type="text" placeholder="Poids" value={p.weight} onChange={e => {
                                        const n = [...prices]; n[i].weight = e.target.value; setPrices(n);
                                    }} className="w-24 bg-black border border-white/10 p-4 rounded-2xl text-sm text-center font-bold uppercase outline-none focus:border-red-500 transition-colors placeholder:text-zinc-700" />

                                    <div className="relative flex-1">
                                        <input type="number" placeholder="Prix" value={p.price || ''} onChange={e => {
                                            const n = [...prices]; n[i].price = parseFloat(e.target.value); setPrices(n);
                                        }} className="w-full bg-black border border-white/10 p-4 pl-8 rounded-2xl text-sm font-bold outline-none focus:border-red-500 transition-colors placeholder:text-zinc-700" />
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold text-xs">€</span>
                                    </div>

                                    <button type="button" onClick={() => setPrices(prices.filter((_, idx) => idx !== i))} className="cursor-pointer w-12 h-[54px] flex items-center justify-center bg-black border border-white/10 rounded-2xl text-zinc-500 hover:text-red-500 transition-all"><X size={18} /></button>
                                </div>
                            ))}
                            <button type="button" onClick={() => setPrices([...prices, { weight: '', price: 0 }])} className="cursor-pointer w-full py-4 bg-white/5 hover:bg-white/10 border border-dashed border-white/10 rounded-2xl text-[10px] font-black text-white transition-all uppercase tracking-widest mt-2 flex items-center justify-center gap-2"><Plus size={14} /> Ajouter un tarif</button>
                        </div>
                    </div>

                    {/* Section : Stock & Badge */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2 ml-2">Stock (PCS)</label>
                            <input type="number" min="0" value={stock} onChange={e => setStock(parseInt(e.target.value) || 0)} className="w-full bg-black border border-white/10 p-4 rounded-2xl text-center font-black text-xl text-white outline-none focus:border-red-600 transition-colors" />
                        </div>
                        <div>
                            <label className="block text-[9px] font-black text-zinc-500 uppercase tracking-widest mb-2 ml-2">Badge (Option)</label>
                            <input type="text" placeholder="Ex: TOP" value={farmBadge} onChange={e => setFarmBadge(e.target.value)} className="w-full bg-black border border-white/10 p-4 rounded-2xl text-center font-black text-sm uppercase text-white outline-none focus:border-red-600 transition-colors placeholder:text-zinc-800" />
                        </div>
                    </div>

                    {/* Upload Image */}
                    <div>
                        <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" id="file-upload" />
                        <label htmlFor="file-upload" className="cursor-pointer flex items-center justify-center gap-4 w-full h-[72px] bg-black border border-dashed border-white/20 hover:border-red-500 hover:bg-red-500/5 rounded-2xl transition-all group">
                            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-colors shadow-lg">
                                <ImageIcon size={18} className={file ? 'text-emerald-500 group-hover:text-white' : 'text-zinc-400 group-hover:text-white'} />
                            </div>
                            <span className="text-xs font-black uppercase text-white">{file ? file.name : "Ajouter une photo"}</span>
                        </label>
                    </div>

                </div>

                {/* Footer Modal (Fixe en bas) */}
                <div className="p-6 sm:p-10 border-t border-white/5 bg-[#080808] rounded-b-[40px] z-20">
                    <motion.button
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={loading}
                        className="cursor-pointer w-full py-5 bg-red-600 text-white rounded-[20px] font-black uppercase tracking-[0.2em] text-xs shadow-[0_10px_30px_rgba(220,38,38,0.3)] hover:bg-red-500 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        {loading ? 'Sauvegarde...' : <><CheckCircle2 size={18} /> Enregistrer la carte</>}
                    </motion.button>
                </div>
            </motion.form>
        </motion.div>
    );
}