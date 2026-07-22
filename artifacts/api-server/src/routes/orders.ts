import { Router, type IRouter } from "express";
import { db, ordersTable, productsTable, toppingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListOrdersResponse,
  CreateOrderBody,
  CreateOrderResponse,
  GetOrderParams,
  GetOrderResponse,
  UpdateOrderStatusParams,
  UpdateOrderStatusBody,
  UpdateOrderStatusResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function mapOrder(o: typeof ordersTable.$inferSelect) {
  const items = o.items as Array<{
    productId: number;
    productName: string;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
    total: number;
    toppings: Array<{ toppingId: number; name: string; price: number }>;
    notes?: string | null;
  }>;
  return {
    id: o.id,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    customerAddress: o.customerAddress ?? null,
    deliveryType: o.deliveryType as "delivery" | "pickup",
    items: items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      sizeLabel: item.sizeLabel,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: item.total,
      toppings: item.toppings ?? [],
      notes: item.notes ?? null,
    })),
    subtotal: parseFloat(o.subtotal),
    deliveryFee: parseFloat(o.deliveryFee),
    total: parseFloat(o.total),
    notes: o.notes ?? null,
    status: o.status as "pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled",
    createdAt: o.createdAt.toISOString(),
  };
}

router.get("/orders", async (req, res): Promise<void> => {
  const rows = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
  res.json(ListOrdersResponse.parse(rows.map(mapOrder)));
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const body = parsed.data;

  // Build order items with prices from DB
  const productIds = body.items.map((i) => i.productId);
  const toppingIds = body.items.flatMap((i) => i.toppingIds);

  const [dbProducts, dbToppings] = await Promise.all([
    db.select().from(productsTable).where(
      productIds.length > 0 ? eq(productsTable.id, productIds[0]) : undefined,
    ),
    toppingIds.length > 0
      ? db.select().from(toppingsTable)
      : Promise.resolve([]),
  ]);

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));
  const toppingMap = new Map(dbToppings.map((t) => [t.id, t]));

  let subtotal = 0;
  const orderItems = body.items.map((item) => {
    const product = productMap.get(item.productId);
    const sizes = (product?.sizes as Array<{ label: string; ml: number; price: number }>) ?? [];
    const sizeObj = sizes.find((s) => s.label === item.sizeLabel);
    const unitPrice = sizeObj ? sizeObj.price : parseFloat(product?.basePrice ?? "0");

    const selectedToppings = item.toppingIds.map((tid) => {
      const t = toppingMap.get(tid);
      return {
        toppingId: tid,
        name: t?.name ?? "Adicional",
        price: parseFloat(t?.price ?? "0"),
      };
    });

    const toppingExtra = selectedToppings.reduce((acc, t) => acc + t.price, 0);
    const itemTotal = (unitPrice + toppingExtra) * item.quantity;
    subtotal += itemTotal;

    return {
      productId: item.productId,
      productName: product?.name ?? "Produto",
      sizeLabel: item.sizeLabel,
      quantity: item.quantity,
      unitPrice,
      total: itemTotal,
      toppings: selectedToppings,
      notes: item.notes ?? null,
    };
  });

  const deliveryFee = body.deliveryType === "delivery" ? 5 : 0;
  const total = subtotal + deliveryFee;

  const [order] = await db
    .insert(ordersTable)
    .values({
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      customerAddress: body.customerAddress ?? null,
      deliveryType: body.deliveryType,
      items: orderItems,
      subtotal: subtotal.toFixed(2),
      deliveryFee: deliveryFee.toFixed(2),
      total: total.toFixed(2),
      notes: body.notes ?? null,
      status: "pending",
    })
    .returning();

  res.status(201).json(CreateOrderResponse.parse(mapOrder(order)));
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetOrderParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(GetOrderResponse.parse(mapOrder(order)));
});

router.patch("/orders/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateOrderStatusParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOrderStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db
    .update(ordersTable)
    .set({ status: parsed.data.status })
    .where(eq(ordersTable.id, params.data.id))
    .returning();

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(UpdateOrderStatusResponse.parse(mapOrder(order)));
});

export default router;
