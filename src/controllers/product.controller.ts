import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import * as ProductService from '../services/product.service';

export const getProducts = catchAsync(async (req: Request, res: Response) => {
    // ✅ FIX : On récupère farm et category depuis les paramètres de l'URL (req.query)
    const { page, limit, search, farm, category } = req.query;

    const result = await ProductService.getAllProducts({
        page: Number(page) || 1,
        limit: Number(limit) || 50,
        search: search as string,
        farm: farm as string,      // Transmis au service
        category: category as string // Transmis au service
    });

    res.json(result);
});

export const getProductById = catchAsync(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const product = await ProductService.getProductById(id);

    if (!product) return res.status(404).json({ message: 'Produit non trouvé' });
    res.json(product);
});

export const createProduct = catchAsync(async (req: Request, res: Response) => {
    const { farmName, farmBadge, category, stock } = req.body;

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

    const strains = req.body.strains ? JSON.parse(req.body.strains) : [];
    const prices = req.body.prices ? JSON.parse(req.body.prices) : [];

    const newProduct = await ProductService.createProduct({
        farmName,
        farmBadge: farmBadge || undefined,
        category,
        strains,
        prices,
        stock: stock ? parseInt(stock) : 0,
        imageUrl
    });

    res.status(201).json(newProduct);
});

export const updateProduct = catchAsync(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const { farmName, farmBadge, category, stock, strains, prices } = req.body;
    const data: any = {};

    if (farmName !== undefined) data.farmName = farmName;
    if (category !== undefined) data.category = category;
    if (farmBadge !== undefined) data.farmBadge = farmBadge || undefined;

    if (stock !== undefined) {
        data.stock = parseInt(stock, 10) || 0;
    }

    try {
        if (strains) {
            const parsedStrains = typeof strains === 'string' ? JSON.parse(strains) : strains;
            data.strains = Array.isArray(parsedStrains) ? parsedStrains : [];
        }
        if (prices) {
            const parsedPrices = typeof prices === 'string' ? JSON.parse(prices) : prices;
            data.prices = Array.isArray(parsedPrices) ? parsedPrices : [];
        }
    } catch (jsonError) {
        console.error("❌ Erreur de parsing JSON:", jsonError);
        return res.status(400).json({ message: "Format JSON invalide pour Strains ou Prices" });
    }

    if (req.file) {
        data.imageUrl = `/uploads/${req.file.filename}`;
    }

    try {
        const updated = await ProductService.updateProduct(id, data);
        res.json(updated);
    } catch (prismaError: any) {
        console.error("❌ Erreur Prisma détaillée:", prismaError);
        if (prismaError.code === 'P2025') {
            return res.status(404).json({ message: "Produit introuvable pour la mise à jour" });
        }
        res.status(500).json({
            message: "Erreur lors de la mise à jour en base de données",
            error: prismaError.message
        });
    }
});

export const deleteProduct = catchAsync(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    await ProductService.deleteProduct(id);
    res.status(204).send();
});