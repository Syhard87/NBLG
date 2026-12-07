import { Request, Response } from 'express';
import prisma from '../config/database';

// 1. CHECKOUT SÉCURISÉ (Public) - Recalcul des prix côté serveur
export const checkout = async (req: Request, res: Response) => {
    try {
        const { items } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: "Le panier est vide" });
        }

        let calculatedTotal = 0;
        const verifiedItems = [];

        // 🛡️ VÉRIFICATION DE SÉCURITÉ : On recalcule tout
        for (const item of items) {
            // 1. On récupère le vrai produit en base
            const product = await prisma.product.findUnique({ where: { id: item.productId } });

            if (!product) {
                // Si un produit n'existe plus, on l'ignore ou on renvoie une erreur
                continue;
            }

            // 2. On cherche le vrai prix pour ce poids spécifique
            // On force le typage car Prisma stocke le JSON en type générique
            const prices = product.prices as Array<{ weight: string, price: number }>;
            const priceObj = prices.find(p => p.weight === item.selectedWeight);

            // 3. Sécurité ultime : Si le poids n'existe pas ou a été trafiqué => Prix 0 ou erreur
            const realPrice = priceObj ? Number(priceObj.price) : 0;

            if (realPrice === 0) {
                return res.status(400).json({ message: `Erreur de prix sur ${product.farmName}` });
            }

            // 4. On ajoute au total officiel
            calculatedTotal += realPrice * item.quantity;

            // 5. On reconstruit l'item avec les données fiables
            verifiedItems.push({
                productId: item.productId,
                name: `${product.farmName} - ${item.selectedStrain} (${item.selectedWeight})`,
                quantity: item.quantity,
                price: realPrice, // ✅ On écrase le prix envoyé par le client avec le VRAI prix
                selectedWeight: item.selectedWeight,
                selectedStrain: item.selectedStrain
            });
        }

        // Création de la commande avec le TOTAL CALCULÉ (impossible à tricher)
        const newOrder = await prisma.order.create({
            data: {
                items: verifiedItems,
                totalAmount: calculatedTotal,
                status: 'REDIRECTED'
            }
        });

        const snapUsername = "nblgboyz";
        // Message propre pour Snapchat
        const message = `🛒 Nouvelle Commande #${newOrder.id.slice(0, 4)}\n💰 Total : ${calculatedTotal}€`;
        const snapURL = `https://www.snapchat.com/add/${snapUsername}?text=${encodeURIComponent(message)}`;

        res.status(201).json({
            message: "Commande initiée et vérifiée",
            orderId: newOrder.id,
            snapURL: snapURL
        });

    } catch (error) {
        console.error("Erreur Checkout:", error);
        res.status(500).json({ message: "Erreur serveur lors du checkout" });
    }
};

// 2. GET ORDERS (Admin)
export const getOrders = async (req: Request, res: Response) => {
    try {
        const orders = await prisma.order.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.status(200).json(orders);
    } catch (error) {
        console.error("Erreur getOrders:", error);
        res.status(500).json({ message: "Impossible de récupérer les commandes" });
    }
};

// 3. UPDATE STATUS (Admin)
export const updateStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const updatedOrder = await prisma.order.update({
            where: { id: id as string },
            data: { status }
        });

        res.status(200).json(updatedOrder);
    } catch (error) {
        console.error("Erreur updateStatus:", error);
        res.status(500).json({ message: "Erreur lors de la mise à jour du statut" });
    }
};

// 4. DELETE ONE
export const deleteOrder = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.order.delete({
            where: { id: String(id) }
        });
        res.status(200).json({ message: "Commande supprimée avec succès" });
    } catch (error) {
        console.error("Erreur deleteOrder:", error);
        res.status(500).json({ message: "Erreur lors de la suppression" });
    }
};

// 5. DELETE ALL
export const deleteAllOrders = async (req: Request, res: Response) => {
    try {
        await prisma.order.deleteMany({});
        res.status(200).json({ message: "Tout l'historique a été effacé" });
    } catch (error) {
        console.error("Erreur deleteAllOrders:", error);
        res.status(500).json({ message: "Erreur serveur lors du nettoyage" });
    }
};