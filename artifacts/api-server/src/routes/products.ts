import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  ListProductsResponse,
  ListProductsQueryParams,
  GetProductParams,
  GetProductResponse,
  ListFeaturedProductsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function mapProduct(p: typeof productsTable.$inferSelect, categoryName?: string | null) {
  return {
    id: p.id,
    name: p.name,
    categoryId: p.categoryId,
    categoryName: categoryName ?? null,
    basePrice: parseFloat(p.basePrice),
    sizes: (p.sizes as Array<{ label: string; ml: number; price: number }>) ?? [],
    description: p.description,
    featured: p.featured,
    badge: p.badge ?? null,
    imageUrl: p.imageUrl ?? null,
    toppingGroups: (p.toppingGroups as Array<{ type: string; label: string; maxFree: number }>) ?? [],
    maxFreeToppings: p.maxFreeToppings,
  };
}

router.get("/products/featured", async (req, res): Promise<void> => {
  const rows = await db
    .select({ product: productsTable, catName: categoriesTable.name })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.featured, true));

  res.json(
    ListFeaturedProductsResponse.parse(
      rows.map(({ product, catName }) => mapProduct(product, catName)),
    ),
  );
});

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const conditions = [];
  if (parsed.data.categoryId != null) {
    conditions.push(eq(productsTable.categoryId, parsed.data.categoryId));
  }
  if (parsed.data.featured != null) {
    conditions.push(eq(productsTable.featured, parsed.data.featured));
  }

  const rows = await db
    .select({ product: productsTable, catName: categoriesTable.name })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json(
    ListProductsResponse.parse(rows.map(({ product, catName }) => mapProduct(product, catName))),
  );
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetProductParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select({ product: productsTable, catName: categoriesTable.name })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(GetProductResponse.parse(mapProduct(row.product, row.catName)));
});

export default router;
