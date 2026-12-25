import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { errorHandler } from "../middleware/errorHandler.js";

const original = process.env.NODE_ENV;

afterEach(() => {
  if (original === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = original;
});

function respond(error) {
  let body;
  const res = {
    status: () => res,
    json: (value) => {
      body = value;
    },
  };
  errorHandler(error, { method: "GET", originalUrl: "/" }, res, () => {});
  return body;
}

test("server error details are hidden unless NODE_ENV is development", () => {
  const error = new Error('relation "secret" does not exist');
  for (const value of [undefined, "production", "production ", "staging"]) {
    if (value === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = value;
    assert.deepEqual(respond(error), { status: 500, error: "Internal Server Error" });
  }
  process.env.NODE_ENV = "development";
  assert.equal(respond(error).error, error.message);
});
