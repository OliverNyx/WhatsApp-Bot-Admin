// Supabase authentication utilities
import { supabaseClient } from "./supabase.js";
import jwt from "jsonwebtoken";

/**
 * Verify a Supabase JWT token
 * @param {string} token - JWT token to verify
 * @returns {Promise<Object|null>} Promise resolving to user data if token is valid, null otherwise
 */
export async function verifySupabaseToken(token) {
  try {
    if (!token) return null;

    // Verify the JWT token with Supabase
    const { data, error } = await supabaseClient.auth.getUser(token);

    if (error) {
      console.error("Error verifying Supabase token:", error);
      return null;
    }

    if (!data.user) {
      return null;
    }

    // Return user data
    return {
      id: data.user.id,
      email: data.user.email,
      name: data.user.user_metadata?.name || data.user.email?.split('@')[0],
      role: data.user.user_metadata?.role || "user",
    };
  } catch (error) {
    console.error("Error verifying Supabase token:", error);
    return null;
  }
}

/**
 * Middleware to authenticate requests using Supabase JWT
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export async function authenticateSupabaseUser(req, res, next) {
  try {
    // Get the token from the Authorization header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : null;

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
      });
    }

    // Verify the token
    const user = await verifySupabaseToken(token);
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid or expired token' 
      });
    }

    // Set user data in request object
    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Authentication error" 
    });
  }
}

/**
 * Middleware to authenticate admin requests
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export async function authenticateSupabaseAdmin(req, res, next) {
  try {
    // First authenticate the user
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : null;

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
      });
    }

    // Verify the token
    const user = await verifySupabaseToken(token);
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid or expired token' 
      });
    }

    // Check if user is an admin
    if (user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Admin access required' 
      });
    }

    // Set user data in request object
    req.user = user;
    req.adminId = user.id; // For compatibility with existing code
    next();
  } catch (error) {
    console.error("Admin authentication error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Authentication error" 
    });
  }
}
