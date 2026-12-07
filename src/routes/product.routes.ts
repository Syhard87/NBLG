import { Router } from 'express';
import * as ProductController from '../controllers/product.controller';
import { protect, restrictTo } from '../middlewares/auth.middleware';
import { upload } from '../middlewares/upload.middleware';

const router = Router();

/**
 * @description Routes Publiques
 * Accessibles par tous les utilisateurs (Shop)
 */
router.get('/', ProductController.getProducts);
router.get('/:id', ProductController.getProductById);

/**
 * @description Routes Admin (Protégées)
 * Nécessitent un Token JWT valide et le rôle ADMIN
 */

// Création d'un produit
router.post('/',
    protect,
    restrictTo('ADMIN'),
    upload.single('image'), // Middleware indispensable pour parser le FormData
    ProductController.createProduct
);

// ✅ CORRECTION : Mise à jour d'un produit
// On ajoute 'upload.single' pour que req.body ne soit plus 'undefined'
router.patch('/:id',
    protect,
    restrictTo('ADMIN'),
    upload.single('image'), // Permet de recevoir les textes + la nouvelle image
    ProductController.updateProduct
);

// Suppression d'un produit
router.delete('/:id',
    protect,
    restrictTo('ADMIN'),
    ProductController.deleteProduct
);

export default router;