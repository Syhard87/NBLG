// 💎 Fichier : src/components/ProductCard.tsx
import { useState, memo } from 'react';
import { ShoppingBag } from 'lucide-react';

export interface Product {
    id: string;
    farmName: string;
    farmBadge?: string;
    category: string;
    strains: string[];
    prices: { weight: string, price: number }[];
    stock: number;
    imageUrl?: string;
}

interface ProductCardProps {
    product: Product;
    onAdd: (product: Product, strain: string, priceObj: { weight: string, price: number }) => void;
}

const ProductCard = memo(({ product, onAdd }: ProductCardProps) => {
    const [selectedStrain, setSelectedStrain] = useState(product.strains[0] || '');
    const [selectedPrice, setSelectedPrice] = useState(product.prices[0] || { weight: '', price: 0 });

    const imageSrc = product.imageUrl
        ? `http://192.168.1.81:3000${product.imageUrl}` // Adapte l'IP si besoin ou utilise une variable d'env
        : '/nblg-logo.png';

    return (
        <div className="bg-[#080808]/80 backdrop-blur-md rounded-[30px] md:rounded-[40px] overflow-hidden border border-white/5 flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.5)] group hover:border-white/20 transition-all duration-700 h-full">

            {/* 1. IMAGE : Moins haute sur mobile (220px) pour laisser de la place au contenu */}
            <div className="relative h-[220px] md:h-[380px] overflow-hidden bg-black shrink-0">
                <img
                    src={imageSrc}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-90 group-hover:scale-105 transition-all duration-1000 ease-out"
                    alt={product.farmName}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/30 to-transparent pointer-events-none" />

                {product.farmBadge && (
                    <div className="absolute top-4 left-4 md:top-6 md:left-6 bg-red-600 text-white text-[8px] md:text-[9px] font-black px-3 py-1.5 md:px-4 md:py-2 rounded-full uppercase tracking-widest shadow-[0_10px_20px_rgba(220,38,38,0.5)] border border-red-500/50 pointer-events-none">
                        {product.farmBadge}
                    </div>
                )}

                <div className="absolute bottom-4 left-0 w-full text-center px-4 pointer-events-none">
                    <h3 className="text-2xl md:text-3xl font-black text-white uppercase italic tracking-tighter leading-none mb-2 md:mb-3 drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]">
                        {product.farmName}
                    </h3>
                    <div className="inline-block px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
                        <span className="text-red-500 text-[8px] md:text-[9px] font-black uppercase tracking-[0.3em]">
                            {product.category}
                        </span>
                    </div>
                </div>
            </div>

            {/* 2. CONTENU : Padding réduit sur mobile (p-5 vs p-8) */}
            <div className="p-5 md:p-8 flex-1 flex flex-col">

                {/* SÉLECTEUR DE VARIÉTÉS (Hybrid Layout) */}
                {/* Mobile : Scroll Horizontal (Chips) | PC : Liste Verticale */}
                <div className="
                    flex gap-3 overflow-x-auto pb-2 mb-4 no-scrollbar snap-x 
                    md:flex-col md:overflow-visible md:pb-0 md:mb-8 md:gap-2
                ">
                    {product.strains.map(s => {
                        const isS = selectedStrain === s;
                        return (
                            <button
                                key={s}
                                onClick={() => setSelectedStrain(s)}
                                className={`
                                    cursor-pointer rounded-xl md:rounded-2xl 
                                    text-[10px] md:text-[11px] font-black uppercase transition-all flex-shrink-0 snap-center
                                    px-4 py-3 md:w-full md:p-4 md:flex md:items-center md:justify-between
                                    ${isS
                                        ? 'bg-red-600 text-white shadow-[0_5px_15px_rgba(220,38,38,0.4)] scale-105 md:scale-100'
                                        : 'bg-white/5 text-zinc-500 hover:text-white border border-transparent hover:border-white/10'
                                    }
                                `}
                            >
                                <span className="tracking-widest whitespace-nowrap">{s}</span>
                                {/* Point indicateur (Visible uniquement sur PC pour le style) */}
                                <div className={`hidden md:block w-2 h-2 rounded-full ${isS ? 'bg-white shadow-[0_0_10px_white]' : 'bg-zinc-800'}`} />
                            </button>
                        );
                    })}
                </div>

                {/* PRIX (Reste en grille) */}
                <div className="grid grid-cols-3 gap-2 mb-6 md:mb-8 mt-auto">
                    {product.prices.map(p => {
                        const isP = selectedPrice.weight === p.weight;
                        return (
                            <button
                                key={p.weight}
                                onClick={() => setSelectedPrice(p)}
                                className={`
                                    cursor-pointer py-3 md:py-4 rounded-[14px] md:rounded-[18px] flex flex-col items-center justify-center transition-all 
                                    ${isP ? 'bg-white text-black shadow-[0_10px_20px_rgba(255,255,255,0.2)] scale-105' : 'bg-white/5 text-white border border-transparent hover:border-white/10'}
                                `}
                            >
                                <span className="text-[7px] md:text-[8px] font-black uppercase mb-0.5 opacity-50">{p.weight}</span>
                                <span className="text-xs md:text-sm font-black">{p.price}€</span>
                            </button>
                        );
                    })}
                </div>

                {/* BOUTON AJOUTER */}
                <button
                    onClick={() => onAdd(product, selectedStrain, selectedPrice)}
                    className="
                        cursor-pointer w-full py-4 md:py-5 
                        bg-white/10 text-white rounded-full md:rounded-[25px] 
                        text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] 
                        hover:bg-white hover:text-black active:scale-95 transition-all 
                        flex items-center justify-center gap-2 md:gap-3 border border-white/5 hover:border-transparent
                    "
                >
                    <ShoppingBag size={14} className="md:w-4 md:h-4" /> Ajouter
                </button>
            </div>
        </div>
    );
});

export default ProductCard;