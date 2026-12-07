import { Product, Prisma } from '@prisma/client';
import prisma from '../config/database';

interface ProductFilters {
    search?: string;
    farm?: string;
    category?: string;
    page?: number;
    limit?: number;
}

export const getAllProducts = async (filters: ProductFilters = {}) => {
    const { search, farm, category, page = 1, limit = 50 } = filters;
    const skip = (page - 1) * limit;

    // ✅ Construction dynamique du filtre AND pour cumuler les critères
    const where: Prisma.ProductWhereInput = {
        AND: [
            // Filtre par ferme (insensible à la casse)
            farm ? { farmName: { equals: farm, mode: 'insensitive' } } : {},
            // Filtre par catégorie (insensible à la casse)
            category ? { category: { equals: category, mode: 'insensitive' } } : {},
            // Recherche textuelle globale
            search ? {
                OR: [
                    { farmName: { contains: search, mode: 'insensitive' } },
                    { category: { contains: search, mode: 'insensitive' } }
                ]
            } : {}
        ]
    };

    const [totalItems, products] = await prisma.$transaction([
        prisma.product.count({ where }),
        prisma.product.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: skip
        })
    ]);

    return {
        products,
        metadata: {
            totalItems,
            totalPages: Math.ceil(totalItems / limit),
            currentPage: page,
            itemsPerPage: limit
        }
    };
};

export const getProductById = async (id: string) => {
    return await prisma.product.findUnique({ where: { id } });
};

export const createProduct = async (data: any) => {
    return await prisma.product.create({ data });
};

export const updateProduct = async (id: string, data: Prisma.ProductUpdateInput) => {
    return await prisma.product.update({ where: { id }, data });
};

export const deleteProduct = async (id: string) => {
    return await prisma.product.delete({ where: { id } });
};