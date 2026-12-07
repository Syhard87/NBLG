import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function Login() {
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isError, setIsError] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!password.trim()) return;

        setIsLoading(true);
        setIsError(false);

        try {
            const res = await api.post('/auth/login', { pin: password });

            // 1. On enregistre le sésame
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('role', res.data.role);

            // 2. On prépare la direction
            const userRole = res.data.role ? res.data.role.toUpperCase() : '';

            // 3. Micro-délai technique (50ms) pour garantir que le localStorage est prêt
            // C'est imperceptible pour l'œil humain mais vital pour le processeur
            setTimeout(() => {
                if (userRole === 'ADMIN') {
                    navigate('/admin/inventory');
                } else {
                    // 🚨 C'était ici l'erreur : on retourne à la racine '/'
                    navigate('/shop');
                }
            }, 50);

        } catch (error: any) {
            setIsError(true);
            setPassword('');

            const message = error.response?.data?.message || "Code incorrect.";

            toast.error(message, {
                style: { borderRadius: '200px', background: '#111', color: '#fff', border: '1px solid #ef4444' },
                iconTheme: { primary: '#ef4444', secondary: '#fff' }
            });
            setTimeout(() => setIsError(false), 500);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center font-sans selection:bg-red-600 selection:text-white relative overflow-hidden">
            <Toaster position="top-center" />

            {/* FOND ANIMÉ */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <motion.div
                    animate={{ scale: [1, 1.05, 1], opacity: [0.4, 0.6, 0.4] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="w-[70vw] h-[70vw] max-w-[800px] max-h-[800px] bg-red-600/10 rounded-full blur-[150px]"
                />
            </div>

            {/* LOGO FILIGRANE */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] mix-blend-screen pointer-events-none">
                <img src="/nblg-logo.png" alt="Watermark" className="w-[120vw] max-w-none rotate-12 scale-150" />
            </div>

            {/* BOITE DE LOGIN */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    x: isError ? [-15, 15, -10, 10, -5, 5, 0] : 0
                }}
                transition={{ type: "spring", damping: 25, stiffness: 200, x: { duration: 0.4 } }}
                className="relative z-10 w-full max-w-md flex flex-col items-center px-6"
            >
                <motion.div
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.8 }}
                    className="mb-12 flex flex-col items-center"
                >
                    <img src="/nblg-logo.png" alt="NBLG Logo" className="w-[280px] drop-shadow-[0_0_40px_rgba(220,38,38,0.4)] mb-6" />

                    <div className="flex items-center gap-3 text-zinc-500">
                        <div className="w-8 h-px bg-gradient-to-r from-transparent to-red-600/50" />
                        <span className="text-[9px] font-black uppercase tracking-[0.5em] text-red-500 flex items-center gap-2">
                            <ShieldAlert size={10} /> Club Privé
                        </span>
                        <div className="w-8 h-px bg-gradient-to-l from-transparent to-red-600/50" />
                    </div>
                </motion.div>

                <form onSubmit={handleLogin} className="w-full flex flex-col items-center">
                    <div className="relative w-full mb-8 group">
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={isLoading}
                            autoFocus
                            className="w-full bg-white/5 backdrop-blur-md border border-white/10 text-white py-6 px-8 rounded-[30px] text-center text-3xl tracking-[1em] focus:outline-none focus:border-red-600 focus:bg-white/10 focus:shadow-[0_0_30px_rgba(220,38,38,0.3)] transition-all duration-500 placeholder:text-zinc-700 placeholder:tracking-normal placeholder:text-sm"
                            placeholder="CODE D'ACCÈS"
                        />
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-red-600 rounded-full transition-all duration-500 group-focus-within:w-1/2 shadow-[0_0_10px_rgba(220,38,38,0.8)]" />
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        type="submit"
                        disabled={isLoading || !password}
                        className="cursor-pointer bg-red-600 text-white py-5 px-10 rounded-full text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-4 hover:bg-red-500 transition-all shadow-[0_15px_30px_rgba(220,38,38,0.3)] hover:shadow-[0_20px_40px_rgba(220,38,38,0.5)] disabled:opacity-30 disabled:shadow-none disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Déchiffrement...' : (
                            <>
                                Entrer <ArrowRight size={16} />
                            </>
                        )}
                    </motion.button>
                </form>
            </motion.div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="absolute bottom-10 text-center"
            >
                <p className="text-zinc-800 text-[8px] font-black uppercase tracking-[0.4em]">
                    NBLG. Social Club © 2026
                </p>
            </motion.div>
        </div>
    );
}