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
