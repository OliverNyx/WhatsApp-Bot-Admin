import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORE_PATH = path.join(__dirname, "..", "data", "local-admins.json");

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

async function readAll() {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAll(admins) {
  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(admins, null, 2), "utf8");
}

export async function localAdminFindByEmail(email) {
  const admins = await readAll();
  return admins.find((a) => a.email?.toLowerCase() === email?.toLowerCase()) || null;
}

export async function localAdminCreate(adminData) {
  const admins = await readAll();
  if (admins.some((a) => a.email?.toLowerCase() === adminData.email?.toLowerCase())) {
    return { success: false, message: "Email already exists" };
  }
  const row = {
    id: uuidv4(),
    email: adminData.email,
    name: adminData.name,
    password_hash: hashPassword(adminData.password),
    role: adminData.role || "admin",
    created_at: new Date().toISOString(),
  };
  admins.push(row);
  await writeAll(admins);
  const { password_hash, ...rest } = row;
  return {
    success: true,
    message: "Admin created successfully",
    admin: rest,
  };
}

export async function localAdminVerify(email, password) {
  const admin = await localAdminFindByEmail(email);
  if (!admin) return null;
  if (admin.password_hash !== hashPassword(password)) return null;
  const { password_hash, ...rest } = admin;
  return rest;
}

export async function localAdminList() {
  const admins = await readAll();
  return admins.map(({ password_hash, ...rest }) => rest);
}

export async function localAdminChangePassword(adminId, currentPassword, newPassword) {
  const admins = await readAll();
  const idx = admins.findIndex((a) => String(a.id) === String(adminId));
  if (idx === -1) return { success: false, message: "Admin not found" };
  const admin = admins[idx];
  if (admin.password_hash !== hashPassword(currentPassword)) {
    return { success: false, message: "Current password is incorrect" };
  }
  admins[idx] = {
    ...admin,
    password_hash: hashPassword(newPassword),
  };
  await writeAll(admins);
  return { success: true, message: "Password changed successfully" };
}
