import prisma from '../config/database';
import { Prisma } from '@prisma/client';

/**
 * 1. Création de l'intention avec vérification des stocks
 */
export const createOrderIntent = async (items: { id: string; name: string; qty: number }[], total: number) => {
    // Vérification préventive des stocks
    for (const item of items) {
        const product = await prisma.product.findUnique({ where: { id: item.id } });

        if (!product) throw new Error(`Produit introuvable : ${item.name}`);

        // ✅ Utilisation du champ correct : farmName
        if (product.stock < item.qty) {
            throw new Error(`Stock insuffisant pour ${product.farmName} (Disponible: ${product.stock})`);
        }
    }

    const order = await prisma.order.create({
        data: {
            totalAmount: new Prisma.Decimal(total),
            items: items as Prisma.InputJsonValue,
            status: 'PENDING'
        }
    });

    const snapchatUser = process.env.SNAPCHAT_USER || "nblg_club";
    const message = `🛒 Nouvelle commande #${order.id.slice(0, 8)}\nTotal: ${total}€`;
    const snapURL = `https://www.snapchat.com/add/${snapchatUser}?text=${encodeURIComponent(message)}`;

    return { orderId: order.id, snapURL };
};

/**
 * 2. Mise à jour du statut avec déduction atomique des stocks
 */
export const updateOrderStatus = async (orderId: string, newStatus: string) => {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new Error("Commande introuvable");

    // On ne déduit les stocks que si on passe à VALIDATED et qu'il ne l'était pas déjà
    if (newStatus === 'VALIDATED' && order.status !== 'VALIDATED') {
        return await prisma.$transaction(async (tx) => {
            const updatedOrder = await tx.order.update({
                where: { id: orderId },
                data: { status: 'VALIDATED' }
            });

            const items = order.items as any[];
            for (const item of items) {
                const pId = item.productId || item.id;
                const pQty = item.quantity || item.qty;

                await tx.product.update({
                    where: { id: pId },
                    data: {
                        stock: { decrement: pQty }
                    }
                });
            }
            return updatedOrder;
        });
    }

    // Mise à jour simple pour les autres cas
    return await prisma.order.update({
        where: { id: orderId },
        data: { status: newStatus as any }
    });
};

export const getAllOrders = async () => {
    return await prisma.order.findMany({
        orderBy: { createdAt: 'desc' }
    });
};