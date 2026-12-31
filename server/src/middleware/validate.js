import z from "zod";
import { HttpError } from "../utils/httpError.js";

export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const message = result.error.issues[0].message;
    throw new HttpError(400, message);
  }

  req.body = result.data;
  next();
};

export const validateId = (_req, _res, next, value) => {
  const result = z.uuid("Param must be a valid UUID").safeParse(value);

  if (!result.success) {
    throw new HttpError(400, result.error.issues[0].message);
  }
  next();
};
