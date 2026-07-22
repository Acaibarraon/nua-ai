import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  categoryId: integer("category_id").notNull(),
  basePrice: text("base_price").notNull(), // stored as string to avoid float issues
  sizes: jsonb("sizes").notNull().default([]), // [{label, ml, price}]
  description: text("description").notNull().default(""),
  featured: boolean("featured").notNull().default(false),
  badge: text("badge"), // "MAIS PEDIDO" | "NOVO" | "PROMOÇÃO" | null
  imageUrl: text("image_url"),
  toppingGroups: jsonb("topping_groups").notNull().default([]), // [{type, label, maxFree}]
  maxFreeToppings: integer("max_free_toppings").notNull().default(3),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
