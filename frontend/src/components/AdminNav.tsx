import { Link, useNavigate } from 'react-router-dom';

export default function AdminNav() {
    const navigate = useNavigate();

    const handleLogout = () => {
        // 1. On supprime le token
        localStorage.removeItem('token');
        // 2. On redirige vers la page de login
        navigate('/login');
    };

    return (
        <nav className="bg-white border-b border-zinc-100 mb-8">
            <div className="max-w-6xl mx-auto px-8 py-4 flex justify-between items-center">
                <div className="flex items-center gap-8">
                    <span className="font-black text-xl tracking-tighter">ADMIN.</span>
                    <div className="flex gap-6">
                        <Link to="/admin" className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-black transition-colors">Commandes</Link>
                        <Link to="/admin/products" className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-black transition-colors">Inventaire</Link>
                    </div>
                </div>

                {/* LE BOUTON DE DÉCONNEXION */}
                <button
                    onClick={handleLogout}
                    className="text-xs font-bold uppercase tracking-widest text-red-400 hover:text-red-600 transition-colors"
                >
                    Déconnexion
                </button>
            </div>
        </nav>
    );
}