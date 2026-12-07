import { Router } from 'express';
import * as orderController from '../controllers/order.controller';
import { protect } from '../middlewares/auth.middleware';

const router = Router();

// --- ROUTES EXISTANTES ---
router.get('/', protect, orderController.getOrders);        // Voir les commandes (Admin)
router.post('/checkout', orderController.checkout);         // Créer une commande (Client)
router.patch('/:id/status', protect, orderController.updateStatus); // Changer le statut (Admin)

// --- ✅ ROUTES AJOUTÉES (POUR LE BOUTON RESET) ---
// Supprimer tout l'historique
router.delete('/', protect, orderController.deleteAllOrders);

// Supprimer une seule commande (au cas où)
router.delete('/:id', protect, orderController.deleteOrder);

export default router;