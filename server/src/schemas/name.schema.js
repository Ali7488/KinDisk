import z from "zod";

export const name = z
  .string()
  .trim()
  .min(1, "Name cannot be empty")
  .max(120, "Name cannot be longer than 120 characters")
  .refine((value) => value !== "." && value !== "..", "Name cannot be . or ..")
  .refine((value) => !/[\\/]/.test(value), "Name cannot contain slashes")
  .refine(
    (value) => [...value].every((character) => character.charCodeAt(0) >= 32),
    "Name cannot contain control characters",
  );
