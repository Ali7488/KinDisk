import argon2 from "argon2";
import { createInterface } from "node:readline/promises";
import { closePool } from "../config/db.js";
import { setPasswordHash } from "../model/user.model.js";

//! This script is just temporary for testing auth until the setup wizard is made
const terminal = createInterface({ input: process.stdin, output: process.stdout });
const username = await terminal.question("Input Admins Username: ");
const password = await terminal.question("Set Admin Password: ");
terminal.close();

if (username.trim() === "") {
  throw new Error("Username cannot be empty");
}

if (password.trim() === "") {
  throw new Error("Password cannot be empty");
}

const hash = await argon2.hash(password);

const count = await setPasswordHash(username.trim(), hash);

if (count === 0) {
  console.log("No password was set");
} else {
  console.log("Admin Password Set");
}

await closePool();
