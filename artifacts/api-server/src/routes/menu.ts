import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable, toppingsTable } from "@workspace/db";
import { asc, eq } from "drizzle-orm";
import { GetFullMenuResponse, GetMenuSummaryResponse } from "@workspace/api-zod";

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

router.get("/menu", async (req, res): Promise<void> => {
  const [cats, products, toppings] = await Promise.all([
    db.select().from(categoriesTable).orderBy(asc(categoriesTable.displayOrder)),
    db
      .select({ product: productsTable, catName: categoriesTable.name })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id)),
    db.select().from(toppingsTable).where(eq(toppingsTable.available, true)),
  ]);

  const categoriesWithProducts = cats.map((cat) => ({
    category: {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon,
      displayOrder: cat.displayOrder,
      description: cat.description ?? null,
    },
    products: products
      .filter((r) => r.product.categoryId === cat.id)
      .map(({ product, catName }) => mapProduct(product, catName)),
  }));

  const mappedToppings = toppings.map((t) => ({
    id: t.id,
    name: t.name,
    type: t.type,
    price: parseFloat(t.price),
    imageUrl: t.imageUrl ?? null,
    available: t.available,
  }));

  res.json(
    GetFullMenuResponse.parse({
      categories: categoriesWithProducts,
      toppings: mappedToppings,
    }),
  );
});

router.get("/menu/summary", async (req, res): Promise<void> => {
  const [cats, products, toppings] = await Promise.all([
    db.select().from(categoriesTable),
    db.select().from(productsTable),
    db.select().from(toppingsTable).where(eq(toppingsTable.available, true)),
  ]);

  const featuredCount = products.filter((p) => p.featured).length;
  const mostPopularCat = cats.length > 0 ? cats[0].name : null;

  res.json(
    GetMenuSummaryResponse.parse({
      totalProducts: products.length,
      totalCategories: cats.length,
      featuredCount,
      toppingCount: toppings.length,
      mostPopularCategory: mostPopularCat,
    }),
  );
});

export default router;
