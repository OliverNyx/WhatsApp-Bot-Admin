import { supabaseClient } from "./supabase.js";

/**
 * Get all blocked users
 * @returns {Promise<Array<string>>} Promise resolving to array of blocked user IDs
 */
export async function getBlockedUsers() {
  try {
    const { data, error } = await supabaseClient
      .from("blocked_users")
      .select("user_id")
      .eq("is_blocked", true);

    if (error) {
      throw error;
    }

    return data ? data.map((item) => item.user_id) : [];
  } catch (error) {
    console.error("Error fetching blocked users:", error);
    return [];
  }
}

/**
 * Check if a user is blocked
 * @param {string} userId - User ID to check
 * @returns {Promise<boolean>} Promise resolving to boolean indicating if user is blocked
 */
export async function isUserBlocked(userId) {
  try {
    const { data, error } = await supabaseClient
      .from("blocked_users")
      .select("id")
      .eq("user_id", userId)
      .eq("is_blocked", true)
      .single();

    if (error && error.code !== "PGRST116") {
      throw error;
    }

    return !!data;
  } catch (error) {
    console.error("Error checking if user is blocked:", error);
    return false;
  }
}

/**
 * Block a user
 * @param {string} userId - User ID to block
 * @param {string} adminId - Admin ID who is blocking the user
 * @returns {Promise<Object>} Promise resolving to result object with success status and message
 */
export async function blockUser(userId, adminId) {
  try {
    // Check if user is already blocked
    const isAlreadyBlocked = await isUserBlocked(userId);

    if (isAlreadyBlocked) {
      return { success: true, message: "User was already blocked" };
    }

    // Add user to blocked list
    const { error } = await supabaseClient.from("blocked_users").insert({
      user_id: userId,
      blocked_by: adminId,
      is_blocked: true,
      blocked_at: new Date().toISOString(),
    });

    if (error) {
      throw error;
    }

    return { success: true, message: "User blocked successfully" };
  } catch (error) {
    console.error("Error blocking user:", error);
    return { success: false, message: "Error blocking user" };
  }
}

/**
 * Unblock a user
 * @param {string} userId - User ID to unblock
 * @param {string} adminId - Admin ID who is unblocking the user
 * @returns {Promise<Object>} Promise resolving to result object with success status and message
 */
export async function unblockUser(userId, adminId) {
  try {
    // Check if user is blocked
    const isAlreadyBlocked = await isUserBlocked(userId);

    if (!isAlreadyBlocked) {
      return { success: true, message: "User was not blocked" };
    }

    // Update blocked status
    const { error } = await supabaseClient
      .from("blocked_users")
      .update({
        is_blocked: false,
        blocked_by: adminId, // Update with the admin who unblocked
        blocked_at: new Date().toISOString(), // Update timestamp
      })
      .eq("user_id", userId)
      .eq("is_blocked", true);

    if (error) {
      throw error;
    }

    return { success: true, message: "User unblocked successfully" };
  } catch (error) {
    console.error("Error unblocking user:", error);
    return { success: false, message: "Error unblocking user" };
  }
}

/**
 * Get block history
 * @returns {Promise<Array>} Promise resolving to array of block history records
 */
export async function getBlockHistory() {
  try {
    const { data, error } = await supabaseClient
      .from("blocked_users")
      .select("*")
      .order("blocked_at", { ascending: false });

    if (error) {
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error("Error fetching block history:", error);
    return [];
  }
}
