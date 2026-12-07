import 'dotenv/config';
import app from './app';

const PORT = process.env.PORT || 3000;

// ✅ MODIFICATION : Ajout de '0.0.0.0' pour ouvrir le serveur au réseau local
const server = app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`🚀 Serveur local : http://localhost:${PORT}`);
    console.log(`📡 Accès réseau ouvert sur le port : ${PORT}`);
});

// Gestion propre de l'arrêt du serveur (Graceful Shutdown)
process.on('SIGTERM', () => {
    console.log('SIGTERM reçu. Fermeture du serveur...');
    server.close(() => {
        process.exit(0);
    });
});