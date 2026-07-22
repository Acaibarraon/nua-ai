import { Router, type IRouter } from "express";
import { db, toppingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { ListToppingsResponse, ListToppingsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/toppings", async (req, res): Promise<void> => {
  const parsed = ListToppingsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let query = db.select().from(toppingsTable).$dynamic();
  if (parsed.data.type) {
    query = query.where(eq(toppingsTable.type, parsed.data.type));
  }

  const rows = await query;
  res.json(
    ListToppingsResponse.parse(
      rows.map((t) => ({
        id: t.id,
        name: t.name,
        type: t.type,
        price: parseFloat(t.price),
        imageUrl: t.imageUrl ?? null,
        available: t.available,
      })),
    ),
  );
});

export default router;
