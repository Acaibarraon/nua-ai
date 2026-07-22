import { pgTable, text, serial, numeric, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const toppingsTable = pgTable("toppings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // fruit | granola | cream | syrup | extra
  price: numeric("price", { precision: 10, scale: 2 }).notNull().default("0"),
  imageUrl: text("image_url"),
  available: boolean("available").notNull().default(true),
});

export const insertToppingSchema = createInsertSchema(toppingsTable).omit({ id: true });
export type InsertTopping = z.infer<typeof insertToppingSchema>;
export type Topping = typeof toppingsTable.$inferSelect;
