import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import path from 'path';
import productRoutes from './routes/product.routes';
import authRoutes from './routes/auth.routes';
import { errorHandler } from './middlewares/error.middleware';
import orderRoutes from './routes/order.routes';

const app: Application = express();

// --- 1. Middlewares de Sécurité & Base ---

// ✅ CONFIG CORS MISE À JOUR : On autorise localhost ET ton IP réseau
const allowedOrigins = [
    'http://localhost:5173',
    'http://192.168.1.81:5173' // Ton IP réseau pour le test mobile
];

app.use(cors({
    origin: (origin, callback) => {
        // Autorise les requêtes sans origine (comme Postman ou outils mobiles)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Bloqué par CORS : Origine non autorisée'));
        }
    },
    credentials: true
}));

// Helmet sécurise, mais on doit lui dire d'autoriser les images cross-origin
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

app.use(compression());
app.use(express.json({ limit: '10kb' }));

// --- 2. Fichiers Statiques (IMAGES) ---
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// --- 3. Routes API ---
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// --- 4. Healthcheck ---
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
});

// --- 5. Gestion des erreurs ---
app.use((req, res) => {
    res.status(404).json({ message: `Route ${req.originalUrl} non trouvée` });
});

app.use(errorHandler);

export default app;