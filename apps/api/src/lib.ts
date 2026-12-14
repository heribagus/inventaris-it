import type { Context } from "hono";
import type { ZodError } from "zod";

export function badRequest(c: Context, err: ZodError) {
  return c.json(
    {
      error: "Data tidak valid",
      detail: err.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    },
    400,
  );
}

export const isUnique = (e: unknown) =>
  String((e as Error)?.message ?? e).includes("UNIQUE");

export const isForeignKey = (e: unknown) =>
  String((e as Error)?.message ?? e).includes("FOREIGN KEY");

export const parseId = (v: string) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};
