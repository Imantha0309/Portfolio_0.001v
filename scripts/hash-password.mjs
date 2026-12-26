#!/usr/bin/env node
// Prints the SHA-256 hash of a password, for PASSWORD_HASH in src/admin/config.js.
// Usage: node scripts/hash-password.mjs "your password"
import { createHash } from "node:crypto";

const password = process.argv.slice(2).join(" ");

if (!password) {
  console.error('Usage: node scripts/hash-password.mjs "Ima0309"');
  process.exit(1);
}

console.log(createHash("sha256").update(password, "utf8").digest("hex"));
