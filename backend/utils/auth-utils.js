// Authentication utility functions
import crypto from "crypto";
import { supabaseClient } from "./supabase.js";
import {
  localAdminCreate,
  localAdminVerify,
  localAdminList,
  localAdminChangePassword,
} from "./local-admins-store.js";

/**
 * Use JSON file in backend/data/ when Supabase is not configured (template placeholders),
 * or when LOCAL_AUTH_STORE=true. Explicit LOCAL_AUTH_STORE=false forces Supabase only.
 *
 * Note: do not short-circuit on NODE_ENV=production before the placeholder check — many
 * local runs use `npm start` with placeholder .env and would otherwise always hit Supabase and fail.
 */
function usesLocalAdminStore() {
  if (process.env.LOCAL_AUTH_STORE === "false" || process.env.LOCAL_AUTH_STORE === "0") {
    return false;
  }
  if (process.env.LOCAL_AUTH_STORE === "true" || process.env.LOCAL_AUTH_STORE === "1") {
    return true;
  }
  const key = (process.env.SUPABASE_SERVICE_KEY || "").trim();
  const url = (process.env.SUPABASE_URL || "").trim();
  const placeholder =
    !key ||
    key === "your-service-role-key" ||
    !url ||
    url.includes("your-project.supabase.co");
  return placeholder;
}

function formatDbError(error) {
  const msg = error?.message || error?.details || String(error);
  const code = error?.code ? ` (${error.code})` : "";
  return `${msg}${code}`;
}

/**
 * Hash a password using SHA-256
 * @param {string} password - The password to hash
 * @returns {string} The hashed password
 */
export function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

/**
 * Verify if credentials are valid
 * @param {string} email - Email address
 * @param {string} password - Password to verify
 * @returns {Promise<Object|null>} Promise resolving to admin object if authenticated, null otherwise
 */
export async function verifyCredentials(email, password) {
  if (usesLocalAdminStore()) {
    return localAdminVerify(email, password);
  }
  try {
    // Get admin from Supabase
    const { data: admin, error } = await supabaseClient
      .from("admins")
      .select("*")
      .eq("email", email)
      .single();

    if (error) {
      throw error;
    }

    if (!admin) {
      return null; // Admin not found
    }

    const hashedPassword = hashPassword(password);

    if (admin.password_hash === hashedPassword) {
      // Update last login time
      const { error: updateError } = await supabaseClient
        .from("admins")
        .update({ last_login: new Date().toISOString() })
        .eq("id", admin.id);

      if (updateError) {
        console.error("Error updating last login:", updateError);
      }

      // Return admin without password hash
      const { password_hash, ...adminWithoutPassword } = admin;
      return adminWithoutPassword;
    }

    return null; // Invalid password
  } catch (error) {
    console.error("Error verifying credentials:", error);
    return null;
  }
}

/**
 * Change admin password
 * @param {string} adminId - Admin ID
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} Promise resolving to object with success status and message
 */
export async function changePassword(adminId, currentPassword, newPassword) {
  if (usesLocalAdminStore()) {
    return localAdminChangePassword(adminId, currentPassword, newPassword);
  }
  try {
    // Get admin from Supabase
    const { data: admin, error } = await supabaseClient
      .from("admins")
      .select("*")
      .eq("id", adminId)
      .single();

    if (error) {
      throw error;
    }

    if (!admin) {
      return { success: false, message: "Admin not found" };
    }

    const hashedCurrentPassword = hashPassword(currentPassword);

    if (admin.password_hash !== hashedCurrentPassword) {
      return { success: false, message: "Current password is incorrect" };
    }

    // Update password
    const { error: updateError } = await supabaseClient
      .from("admins")
      .update({ password_hash: hashPassword(newPassword) })
      .eq("id", adminId);

    if (updateError) {
      throw updateError;
    }

    return { success: true, message: "Password changed successfully" };
  } catch (error) {
    console.error("Error changing password:", error);
    return { success: false, message: "Error changing password" };
  }
}

/**
 * Get all admins (without password hashes)
 * @returns {Promise<Array>} Promise resolving to array of admin objects
 */
export async function getAdmins() {
  if (usesLocalAdminStore()) {
    return localAdminList();
  }
  try {
    // Get admins from Supabase
    const { data: admins, error } = await supabaseClient
      .from("admins")
      .select("*");

    if (error) {
      throw error;
    }

    // Return admins without password hashes
    return (admins || []).map((admin) => {
      const { password_hash, ...adminWithoutPassword } = admin;
      return adminWithoutPassword;
    });
  } catch (error) {
    console.error("Error getting admins:", error);
    return [];
  }
}

/**
 * Create a new admin
 * @param {Object} adminData - Admin data
 * @returns {Promise<Object>} Promise resolving to object with success status and message
 */
export async function createAdmin(adminData) {
  if (usesLocalAdminStore()) {
    return localAdminCreate(adminData);
  }
  try {
    // Check if email already exists
    const { data: existingAdmin, error: checkError } = await supabaseClient
      .from("admins")
      .select("id")
      .eq("email", adminData.email)
      .single();

    if (checkError && checkError.code !== "PGRST116") {
      throw checkError;
    }

    if (existingAdmin) {
      return { success: false, message: "Email already exists" };
    }

    // Create new admin object
    const newAdmin = {
      email: adminData.email,
      name: adminData.name,
      password_hash: hashPassword(adminData.password),
      role: adminData.role || "admin",
      created_at: new Date().toISOString(),
    };

    // Insert into Supabase
    const { data, error } = await supabaseClient
      .from("admins")
      .insert(newAdmin)
      .select()
      .single();

    if (error) {
      throw error;
    }

    // Return success without password hash
    const { password_hash, ...adminWithoutPassword } = data;
    return {
      success: true,
      message: "Admin created successfully",
      admin: adminWithoutPassword,
    };
  } catch (error) {
    console.error("Error creating admin:", error);
    return {
      success: false,
      message:
        process.env.NODE_ENV !== "production"
          ? `Could not create user in database: ${formatDbError(
              error
            )}. Configure Supabase and an admins table, or set LOCAL_AUTH_STORE=true for file-based accounts.`
          : `Error creating admin: ${formatDbError(error)}`,
    };
  }
}

/**
 * Middleware to authenticate admin requests
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export function authenticateAdmin(req, res, next) {
  try {
    // For development purposes, bypass authentication
    // In a production environment, you would implement proper JWT verification

    // For now, just set a default admin ID
    req.adminId = "admin1";
    next();

    // TODO: Implement proper authentication with JWT tokens and session management
    // const token = req.headers.authorization?.split(' ')[1];
    // if (!token) {
    //   return res.status(401).json({ success: false, message: 'Authentication required' });
    // }
    //
    // // Verify token and extract admin ID
    // const decodedToken = verifyJwtToken(token);
    // if (!decodedToken) {
    //   return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    // }
    //
    // req.adminId = decodedToken.adminId;
    // next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(500).json({ success: false, message: "Authentication error" });
  }
}
