import fs from "fs";
import path from "path";

const BLOCKED_USERS_FILE = path.join(
  process.cwd(),
  "config",
  "blocked-users.json"
);

// Ensure blocked users file exists
function ensureBlockedUsersFile() {
  if (!fs.existsSync(BLOCKED_USERS_FILE)) {
    fs.writeFileSync(
      BLOCKED_USERS_FILE,
      JSON.stringify(
        {
          blockedUsers: [],
          blockHistory: [],
        },
        null,
        2
      )
    );
  }
}

// Get all blocked users
export function getBlockedUsers() {
  ensureBlockedUsersFile();

  try {
    const data = fs.readFileSync(BLOCKED_USERS_FILE, "utf8");
    const blockedData = JSON.parse(data);
    return blockedData.blockedUsers || [];
  } catch (error) {
    console.error("Error reading blocked users file:", error);
    return [];
  }
}

// Check if a user is blocked
export function isUserBlocked(userId) {
  const blockedUsers = getBlockedUsers();
  return blockedUsers.includes(userId);
}

// Block a user
export function blockUser(userId, adminId) {
  ensureBlockedUsersFile();

  try {
    const data = fs.readFileSync(BLOCKED_USERS_FILE, "utf8");
    const blockedData = JSON.parse(data);

    // Check if user is already blocked
    if (blockedData.blockedUsers.includes(userId)) {
      return { success: true, message: "User was already blocked" };
    }

    // Add user to blocked list
    blockedData.blockedUsers.push(userId);

    // Add to history
    blockedData.blockHistory.push({
      userId,
      adminId,
      action: "block",
      timestamp: new Date().toISOString(),
    });

    // Save back to file
    fs.writeFileSync(BLOCKED_USERS_FILE, JSON.stringify(blockedData, null, 2));

    return { success: true, message: "User blocked successfully" };
  } catch (error) {
    console.error("Error blocking user:", error);
    return { success: false, message: "Error blocking user" };
  }
}

// Unblock a user
export function unblockUser(userId, adminId) {
  ensureBlockedUsersFile();

  try {
    const data = fs.readFileSync(BLOCKED_USERS_FILE, "utf8");
    const blockedData = JSON.parse(data);

    // Check if user is not blocked
    if (!blockedData.blockedUsers.includes(userId)) {
      return { success: true, message: "User was not blocked" };
    }

    // Remove user from blocked list
    blockedData.blockedUsers = blockedData.blockedUsers.filter(
      (id) => id !== userId
    );

    // Add to history
    blockedData.blockHistory.push({
      userId,
      adminId,
      action: "unblock",
      timestamp: new Date().toISOString(),
    });

    // Save back to file
    fs.writeFileSync(BLOCKED_USERS_FILE, JSON.stringify(blockedData, null, 2));

    return { success: true, message: "User unblocked successfully" };
  } catch (error) {
    console.error("Error unblocking user:", error);
    return { success: false, message: "Error unblocking user" };
  }
}

// Get block history
export function getBlockHistory() {
  ensureBlockedUsersFile();

  try {
    const data = fs.readFileSync(BLOCKED_USERS_FILE, "utf8");
    const blockedData = JSON.parse(data);
    return blockedData.blockHistory || [];
  } catch (error) {
    console.error("Error reading block history:", error);
    return [];
  }
}
