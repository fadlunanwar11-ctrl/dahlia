import { randomBytes } from "node:crypto";

export function makeSlug(value) {
  const base = String(value || "undangan")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70);
  return base || `undangan-${randomBytes(3).toString("hex")}`;
}

export function makeOrderNumber() {
  return `DHL-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;
}