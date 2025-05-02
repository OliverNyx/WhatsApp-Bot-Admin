// Authentication utility functions
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

// Get the directory name in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to the admins JSON file
const adminsPath = path.resolve(__dirname, "../config/admins.json");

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
 * @returns {Object|null} Admin object if authenticated, null otherwise
 */
export function verifyCredentials(email, password) {
  try {
    const fileContents = fs.readFileSync(adminsPath, "utf8");
    const adminsData = JSON.parse(fileContents);

    const admin = adminsData.admins.find((a) => a.email === email);

    if (!admin) {
      return null; // Admin not found
    }

    const hashedPassword = hashPassword(password);

    if (admin.passwordHash === hashedPassword) {
      // Update last login time
      admin.lastLogin = new Date().toISOString();
      saveAdmins(adminsData);

      // Return admin without password hash
      const { passwordHash, ...adminWithoutPassword } = admin;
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
 * @returns {Object} Success status and message
 */
export function changePassword(adminId, currentPassword, newPassword) {
  try {
    const fileContents = fs.readFileSync(adminsPath, "utf8");
    const adminsData = JSON.parse(fileContents);

    const adminIndex = adminsData.admins.findIndex((a) => a.id === adminId);

    if (adminIndex === -1) {
      return { success: false, message: "Admin not found" };
    }

    const admin = adminsData.admins[adminIndex];
    const hashedCurrentPassword = hashPassword(currentPassword);

    if (admin.passwordHash !== hashedCurrentPassword) {
      return { success: false, message: "Current password is incorrect" };
    }

    // Update password
    adminsData.admins[adminIndex].passwordHash = hashPassword(newPassword);

    // Save updated admins data
    saveAdmins(adminsData);

    return { success: true, message: "Password changed successfully" };
  } catch (error) {
    console.error("Error changing password:", error);
    return { success: false, message: "Error changing password" };
  }
}

/**
 * Get all admins (without password hashes)
 * @returns {Array} Array of admin objects
 */
export function getAdmins() {
  try {
    const fileContents = fs.readFileSync(adminsPath, "utf8");
    const adminsData = JSON.parse(fileContents);

    // Return admins without password hashes
    return adminsData.admins.map((admin) => {
      const { passwordHash, ...adminWithoutPassword } = admin;
      return adminWithoutPassword;
    });
  } catch (error) {
    console.error("Error getting admins:", error);
    return [];
  }
}

/**
 * Save admins data to file
 * @param {Object} adminsData - Admins data object
 * @returns {boolean} Success status
 */
function saveAdmins(adminsData) {
  try {
    fs.writeFileSync(adminsPath, JSON.stringify(adminsData, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error("Error saving admins data:", error);
    return false;
  }
}

/**
 * Create a new admin
 * @param {Object} adminData - Admin data
 * @returns {Object} Success status and message
 */
export function createAdmin(adminData) {
  try {
    const fileContents = fs.readFileSync(adminsPath, "utf8");
    const adminsData = JSON.parse(fileContents);

    // Check if email already exists
    if (adminsData.admins.some((a) => a.email === adminData.email)) {
      return { success: false, message: "Email already exists" };
    }

    // Create new admin object
    const newAdmin = {
      id: `admin${Date.now()}`,
      email: adminData.email,
      name: adminData.name,
      passwordHash: hashPassword(adminData.password),
      role: adminData.role || "admin",
      lastLogin: null,
      createdAt: new Date().toISOString(),
    };

    // Add to admins array
    adminsData.admins.push(newAdmin);

    // Save updated admins data
    saveAdmins(adminsData);

    // Return success without password hash
    const { passwordHash, ...adminWithoutPassword } = newAdmin;
    return {
      success: true,
      message: "Admin created successfully",
      admin: adminWithoutPassword,
    };
  } catch (error) {
    console.error("Error creating admin:", error);
    return { success: false, message: "Error creating admin" };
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
