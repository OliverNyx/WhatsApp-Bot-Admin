// WhatsApp Service for managing the WhatsApp bot
import pkg from "whatsapp-web.js";
const { Client, LocalAuth } = pkg;
import qrcode from "qrcode-terminal";
import { runAgent } from "./agent/whatsappAgent.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { saveMessage, getStats, resetStats } from "./utils/message-storage.js";
import { emitQRCode, emitReady, emitDisconnected } from "./socket_service.js";
import { supabaseClient } from "./utils/supabase.js";

// Get the directory name in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Bot state
let client = null;
let isRunning = false;
let startTime = null;
let messageCount = 0;
let activeUsers = new Set();
let currentQR = null;

// Initialize message count and active users from stored stats
async function initializeStats() {
  try {
    // Get stats asynchronously
    const stats = await getStats();
    console.log("Initializing stats from database:", stats);

    // Set message count
    messageCount = stats.totalMessages || 0;

    // Clear and repopulate the activeUsers set
    activeUsers.clear();

    // If we have active users in the database, add them to the Set
    if (stats.activeUsers && Array.isArray(stats.activeUsers)) {
      console.log(
        `Adding ${stats.activeUsers.length} active users from database`
      );
      stats.activeUsers.forEach((userId) => {
        if (userId) activeUsers.add(userId);
      });
    }

    console.log(
      `Stats initialized: ${messageCount} messages, ${activeUsers.size} active users`
    );
  } catch (error) {
    console.error("Error initializing stats:", error);
    // Set defaults if there's an error
    messageCount = 0;
    activeUsers.clear();
  }
}

// Utility function to delete the session folder
function cleanupSessionFiles() {
  try {
    const sessionPath = path.join(__dirname, ".wwebjs_auth", "session");

    console.log(`Attempting to clean up session directory: ${sessionPath}`);

    if (fs.existsSync(sessionPath)) {
      // Function to recursively delete directory contents
      const deleteFolderRecursive = function (folderPath) {
        if (fs.existsSync(folderPath)) {
          fs.readdirSync(folderPath).forEach((file) => {
            const curPath = path.join(folderPath, file);
            if (fs.lstatSync(curPath).isDirectory()) {
              // Recurse
              deleteFolderRecursive(curPath);
            } else {
              // Delete file
              try {
                fs.unlinkSync(curPath);
                console.log(`Deleted file: ${curPath}`);
              } catch (err) {
                console.error(`Failed to delete file ${curPath}:`, err.message);
              }
            }
          });

          // After deleting contents, try to delete the directory itself
          try {
            fs.rmdirSync(folderPath);
            console.log(`Deleted directory: ${folderPath}`);
          } catch (err) {
            console.error(
              `Failed to delete directory ${folderPath}:`,
              err.message
            );
          }
        }
      };

      // Delete everything in the 'session' directory except the directory itself
      fs.readdirSync(sessionPath).forEach((file) => {
        const curPath = path.join(sessionPath, file);
        try {
          if (fs.lstatSync(curPath).isDirectory()) {
            deleteFolderRecursive(curPath);
          } else {
            fs.unlinkSync(curPath);
            console.log(`Deleted file: ${curPath}`);
          }
        } catch (err) {
          console.error(`Failed to delete ${curPath}:`, err.message);
        }
      });

      console.log("Session files cleanup completed");
      return true;
    } else {
      console.log("Session directory does not exist, no cleanup needed");
      return true;
    }
  } catch (error) {
    console.error("Error cleaning up session files:", error);
    return false;
  }
}

// Function to start the WhatsApp bot
export async function startWhatsAppBot() {
  if (isRunning && client) {
    console.log("WhatsApp bot is already running");
    return;
  }

  // Reset QR code
  currentQR = null;

  // Initialize stats from storage - await it since it's now async
  await initializeStats();

  console.log(`After initialization: ${activeUsers.size} active users`);

  // If client exists but isn't running, it might be in a bad state
  // Destroy it and clean up the session before restarting
  if (client) {
    console.log(
      "Existing client found but not running. Cleaning up before restart."
    );
    try {
      await client.destroy();
    } catch (e) {
      console.error("Error destroying existing client:", e);
    }
    client = null;
    // Force a small delay to ensure resources are released
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  // Clean up any existing session files
  cleanupSessionFiles();

  // Check if auth directory exists and if it's locked
  try {
    const authPath = path.join(
      __dirname,
      ".wwebjs_auth",
      "session",
      "Default",
      "Cookies"
    );

    // Try to clean up any locked files if they exist
    try {
      if (fs.existsSync(authPath)) {
        // Try to access the file to see if it's locked
        fs.accessSync(authPath, fs.constants.W_OK);
      }
    } catch (e) {
      console.log("Auth files appear to be locked. Attempting to clean up...");
      // If we can't access the file, it might be locked
      // We'll try to start anyway and let the library handle it
    }

    // Initialize the WhatsApp client with a specific version of WhatsApp Web
    client = new Client({
      authStrategy: new LocalAuth({
        clientId: "whatsapp-bot", // Use consistent client ID
        dataPath: path.join(__dirname, ".wwebjs_auth"), // Explicit path
      }),
      puppeteer: {
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      },
      webVersion: "2.2310.5",
      webVersionCache: {
        type: "remote",
        remotePath:
          "https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2310.5.html",
      },
    });

    // Event: QR code generation
    client.on("qr", (qr) => {
      console.log("QR Code received, scan it with your WhatsApp app:");
      qrcode.generate(qr, { small: true });
      // Store the QR code for the web interface
      currentQR = qr;
      console.log(
        "QR Code stored for web interface:",
        qr ? "Available" : "Not available"
      );

      // Emit the QR code to all connected WebSocket clients
      emitQRCode(qr);
    });

    // Event: Client is ready
    client.on("ready", () => {
      console.log("Client is authenticated!");
      console.log("Client is ready!");
      isRunning = true;
      startTime = new Date();
      // Clear QR code when client is ready
      currentQR = null;

      // Emit ready event to all connected clients
      emitReady();
    });

    // Event: Message received
    client.on("message", async (msg) => {
      console.log("MESSAGE RECEIVED", msg);

      // Ignore system notification messages, empty messages, and newsletter/channel messages
      if (
        msg.type === "notification_template" ||
        msg.body === "" ||
        msg.from.includes("@newsletter") ||
        msg.from.includes("@broadcast") ||
        msg.from.includes("@g.us") // Group messages
      ) {
        console.log(`Ignoring message from ${msg.from} of type ${msg.type}`);
        return;
      }

      try {
        await client.sendSeen(msg.from);

        // Show typing indicator
        const chat = await msg.getChat();
        await chat.sendStateTyping();

        // Process the message with the agent
        const response = await runAgent({
          message: msg.body,
          threadId: msg.from, // Use the sender's ID as the thread ID for context
        });
        console.log("RESPONSE", response);

        // Stop typing indicator
        await chat.clearState();

        try {
          // Send the response
          await client.sendMessage(msg.from, response.content);

          // Save the user message to storage
          saveMessage({
            userId: msg.from,
            role: "user",
            content: msg.body,
            timestamp: new Date().toISOString(),
          });

          // Save the bot response to storage
          saveMessage({
            userId: msg.from,
            role: "assistant",
            content: response.content,
            timestamp: new Date().toISOString(),
          });

          // Update stats
          messageCount++;
          activeUsers.add(msg.from);
        } catch (sendError) {
          console.error("Error sending message:", sendError);

          // Try an alternative method to send the message
          try {
            console.log("Trying alternative method to send message...");
            const chat = await msg.getChat();
            await chat.sendMessage(response.content);

            // Save the user message to storage
            saveMessage({
              userId: msg.from,
              role: "user",
              content: msg.body,
              timestamp: new Date().toISOString(),
            });

            // Save the bot response to storage
            saveMessage({
              userId: msg.from,
              role: "assistant",
              content: response.content,
              timestamp: new Date().toISOString(),
            });

            // Update stats if alternative method works
            messageCount++;
            activeUsers.add(msg.from);
          } catch (altSendError) {
            console.error("Alternative send method also failed:", altSendError);
            // We can't notify the user since we can't send messages
          }
        }
      } catch (error) {
        console.error("Error in generating response", error);
        try {
          await client.sendMessage(
            msg.from,
            "There was an error processing your request. Please try again later."
          );
        } catch (notifyError) {
          console.error("Could not send error notification:", notifyError);
        }
      }
    });

    // Event: Handle messages from yourself (for testing)
    client.on("message_create", async (msg) => {
      // Only process messages you sent that start with a specific prefix (e.g., "!bot")
      // This prevents infinite loops and makes it clear which messages should be processed
      if (msg.fromMe && (msg.body.startsWith("!bot ") || msg.body === "!bot")) {
        console.log("SELF MESSAGE RECEIVED", msg);

        // Remove the prefix before processing
        const actualMessage = msg.body === "!bot" ? "" : msg.body.substring(5); // Remove "!bot " prefix

        try {
          // Show typing indicator
          const chat = await msg.getChat();
          await chat.sendStateTyping();

          // Process the message with the agent
          const response = await runAgent({
            message: actualMessage,
            threadId: msg.from, // Use the sender's ID as the thread ID for context
          });
          console.log("RESPONSE", response);

          // Stop typing indicator
          await chat.clearState();

          try {
            // Send the response
            await client.sendMessage(msg.from, response.content);

            // Save the user message to storage
            saveMessage({
              userId: msg.from,
              role: "user",
              content: actualMessage,
              timestamp: new Date().toISOString(),
            });

            // Save the bot response to storage
            saveMessage({
              userId: msg.from,
              role: "assistant",
              content: response.content,
              timestamp: new Date().toISOString(),
            });

            // Update stats
            messageCount++;
          } catch (sendError) {
            console.error("Error sending message:", sendError);

            // Try an alternative method to send the message
            try {
              console.log("Trying alternative method to send message...");
              const chat = await msg.getChat();
              await chat.sendMessage(response.content);

              // Save the user message to storage
              saveMessage({
                userId: msg.from,
                role: "user",
                content: actualMessage,
                timestamp: new Date().toISOString(),
              });

              // Save the bot response to storage
              saveMessage({
                userId: msg.from,
                role: "assistant",
                content: response.content,
                timestamp: new Date().toISOString(),
              });

              // Update stats if alternative method works
              messageCount++;
            } catch (altSendError) {
              console.error(
                "Alternative send method also failed:",
                altSendError
              );
              // We can't notify the user since we can't send messages
            }
          }
        } catch (error) {
          console.error("Error in self-message processing:", error);
          try {
            await client.sendMessage(
              msg.from,
              "There was an error processing your request. Please try again later."
            );
          } catch (notifyError) {
            console.error("Could not send error notification:", notifyError);
          }
        }
      }
    });

    // Initialize the client
    await client.initialize();
    return true;
  } catch (error) {
    console.error("Error starting WhatsApp bot:", error);

    // Check if it's the EBUSY error (resource busy or locked)
    if (
      error.message &&
      error.message.includes("EBUSY: resource busy or locked")
    ) {
      console.log("The WhatsApp session files are locked by another process.");
      console.log("This can happen if the bot was not shut down properly.");
      console.log("Please try the following steps:");
      console.log(
        "1. Close any other instances of the bot or browser that might be running"
      );
      console.log("2. Wait a few moments and try starting the bot again");
      console.log(
        "3. If the problem persists, you may need to manually delete the .wwebjs_auth folder"
      );
    }

    isRunning = false;
    startTime = null;
    currentQR = null;
    throw error;
  }
}

// Function to stop the WhatsApp bot
export async function stopWhatsAppBot() {
  if (!client) {
    console.log("WhatsApp bot is not running (no client)");
    isRunning = false;
    startTime = null;
    currentQR = null;
    return true;
  }

  try {
    console.log("Stopping WhatsApp bot...");

    // Try graceful shutdown first
    try {
      console.log("Attempting to destroy client gracefully...");
      await client.destroy();
      console.log("Client destroyed successfully");
    } catch (error) {
      console.error("Error during client.destroy():", error);
      // Continue with cleanup even if destroy fails
    }

    // Reset all state variables
    client = null;
    isRunning = false;
    startTime = null;
    currentQR = null;

    // Clean up session files
    const cleanupResult = cleanupSessionFiles();
    console.log("Session cleanup result:", cleanupResult);

    console.log("WhatsApp bot stopped and cleaned up");
    return true;
  } catch (error) {
    console.error("Error stopping WhatsApp bot:", error);

    // Even if there's an error, reset the state variables
    client = null;
    isRunning = false;
    startTime = null;
    currentQR = null;

    console.log("WhatsApp bot state reset due to error");
    return false;
  }
}

// Function to get the WhatsApp bot status
export async function getWhatsAppStatus() {
  try {
    // Get the latest stats from storage - await it since it's async
    const stats = await getStats();

    // Check if the client is connected
    const isConnected = isWhatsAppClientConnected();

    // Use in-memory stats for immediate feedback
    const totalMessages = messageCount || stats.totalMessages || 0;

    // Make sure activeUsers is a number, not undefined
    // IMPORTANT: We're going to prioritize the database stats over in-memory stats
    // This ensures we show the correct count even if the in-memory Set is empty
    let activeUserCount = 0;

    // Debug the stats object
    console.log("DEBUG - stats object:", JSON.stringify(stats));
    console.log("DEBUG - stats.activeUsers:", stats.activeUsers);
    console.log(
      "DEBUG - Array.isArray(stats.activeUsers):",
      Array.isArray(stats.activeUsers)
    );

    // IMPORTANT: We now know that stats.activeUsers can be a number directly
    // Handle all possible cases for activeUsers
    if (stats && stats.activeUsers) {
      // Case 1: activeUsers is a number directly
      if (typeof stats.activeUsers === "number") {
        activeUserCount = stats.activeUsers;
        console.log(
          `Using database stats (number): ${activeUserCount} active users`
        );
      }
      // Case 2: activeUsers is an array
      else if (
        Array.isArray(stats.activeUsers) &&
        stats.activeUsers.length > 0
      ) {
        activeUserCount = stats.activeUsers.length;
        console.log(
          `Using database stats (array): ${activeUserCount} active users`
        );
      }
      // Case 3: activeUsers is an object
      else if (typeof stats.activeUsers === "object") {
        const usersArray = Object.values(stats.activeUsers);
        activeUserCount = usersArray.length;
        console.log(
          `Using database stats (object): ${activeUserCount} active users`
        );
      }
      // Case 4: activeUsers is something else (string, etc.)
      else {
        // Try to convert to number
        const parsedCount = Number(stats.activeUsers);
        if (!isNaN(parsedCount)) {
          activeUserCount = parsedCount;
          console.log(
            `Using database stats (parsed): ${activeUserCount} active users`
          );
        }
      }
    }

    // Only fall back to in-memory stats if we still have 0 activeUserCount
    if (
      activeUserCount === 0 &&
      activeUsers &&
      typeof activeUsers.size === "number"
    ) {
      activeUserCount = activeUsers.size;
      console.log(`Using in-memory stats: ${activeUserCount} active users`);
    }

    // Final check - if we still have 0 active users but stats shows some, force it
    if (
      activeUserCount === 0 &&
      stats &&
      stats.activeUsers &&
      Array.isArray(stats.activeUsers) &&
      stats.activeUsers.length > 0
    ) {
      activeUserCount = stats.activeUsers.length;
      console.log(`FINAL CHECK: Forcing activeUserCount to ${activeUserCount}`);
    }

    console.log("WhatsApp status:", {
      isRunning,
      isConnected,
      totalMessages,
      activeUserCount,
      activeUsersSize: activeUsers ? activeUsers.size : "undefined",
      statsActiveUsers:
        stats && stats.activeUsers ? stats.activeUsers.length : "undefined",
    });

    // Create the response object
    const statusResponse = {
      isRunning: isRunning && isConnected, // Only consider running if it's connected
      startTime,
      totalMessages: totalMessages,
      activeUsers: activeUserCount, // Use the calculated activeUserCount
      qrCode: currentQR,
      isConnected, // Include the connection status
    };

    console.log("Sending status response:", statusResponse);

    return statusResponse;
  } catch (error) {
    console.error("Error getting WhatsApp status:", error);
    // Return default values if there's an error
    // Try to get stats even in error case
    let safeActiveUsers = 0;
    let safeTotalMessages = 0;

    try {
      // Try to get stats synchronously in the error handler
      const { data: statsData } = await supabaseClient
        .from("settings")
        .select("settings_data")
        .eq("category", "stats")
        .single();

      if (statsData && statsData.settings_data) {
        const stats = statsData.settings_data;
        console.log("Retrieved stats in error handler:", stats);

        // Use stats from database if available
        if (stats.activeUsers) {
          // Handle different types of activeUsers
          if (typeof stats.activeUsers === "number") {
            safeActiveUsers = stats.activeUsers;
            console.log(
              `Using database stats (number) in error handler: ${safeActiveUsers} active users`
            );
          } else if (Array.isArray(stats.activeUsers)) {
            safeActiveUsers = stats.activeUsers.length;
            console.log(
              `Using database stats (array) in error handler: ${safeActiveUsers} active users`
            );
          } else if (typeof stats.activeUsers === "object") {
            safeActiveUsers = Object.values(stats.activeUsers).length;
            console.log(
              `Using database stats (object) in error handler: ${safeActiveUsers} active users`
            );
          } else {
            // Try to parse as number
            const parsedCount = Number(stats.activeUsers);
            if (!isNaN(parsedCount)) {
              safeActiveUsers = parsedCount;
              console.log(
                `Using database stats (parsed) in error handler: ${safeActiveUsers} active users`
              );
            }
          }
        }

        safeTotalMessages = stats.totalMessages || 0;
      }
    } catch (statsError) {
      console.error("Error getting stats in error handler:", statsError);
      // Fall back to in-memory stats
      if (activeUsers && typeof activeUsers.size === "number") {
        safeActiveUsers = activeUsers.size;
      }
      safeTotalMessages = messageCount || 0;
    }

    return {
      isRunning: isRunning && isWhatsAppClientConnected(),
      startTime,
      totalMessages: safeTotalMessages,
      activeUsers: safeActiveUsers,
      qrCode: currentQR,
      isConnected: isWhatsAppClientConnected(),
    };
  }
}

// Function to reset the WhatsApp bot stats
export function resetWhatsAppStats() {
  // Reset in-memory stats
  messageCount = 0;
  activeUsers.clear();

  // Reset persistent stats
  resetStats();

  return {
    totalMessages: messageCount,
    activeUsers: activeUsers.size,
  };
}

// Function to check if the WhatsApp client is connected
export function isWhatsAppClientConnected() {
  // First check if the client exists
  if (!client) {
    console.log("isWhatsAppClientConnected: client does not exist");
    return false;
  }

  // The most reliable way to check if client is truly connected and authenticated
  if (isRunning && client.info && client.info.wid) {
    console.log("isWhatsAppClientConnected: client is running with valid WID");
    return true;
  }

  // If we have a QR code, we're NOT connected yet
  if (currentQR) {
    console.log("isWhatsAppClientConnected: QR code exists, not connected yet");
    return false;
  }

  // All other states should be considered not connected for safety
  console.log(
    "isWhatsAppClientConnected: client exists but not fully connected"
  );
  return false;
}

// Get the current QR code
export function getQRCode() {
  return currentQR;
}

// Initialize the WhatsApp client
export async function initializeWhatsAppClient() {
  console.log("Initializing WhatsApp client...");
  if (client) {
    console.log("WhatsApp client already initialized");
    return;
  }

  // Create a new WhatsApp client
  client = new Client({
    authStrategy: new LocalAuth({
      clientId: "whatsapp-bot",
      dataPath: "./backend/.wwebjs_auth",
    }),
    puppeteer: {
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    },
  });

  // Listen for QR code events
  client.on("qr", (qr) => {
    console.log("QR code received");
    currentQR = qr; // Store the QR code
    qrcode.generate(qr, { small: true }); // Display QR in the terminal
    emitQRCode(qr); // Emit to connected clients
  });

  // Listen for client ready events
  client.on("ready", () => {
    console.log("WhatsApp client is ready!");
    isRunning = true;
    currentQR = null; // Clear QR code when connected
    startTime = new Date();
    emitReady(); // Emit ready event to connected clients
  });

  // Listen for authentication success events
  client.on("authenticated", () => {
    console.log("WhatsApp authenticated successfully!");
    currentQR = null; // Clear QR code when authenticated
  });

  // Listen for authentication failure events
  client.on("auth_failure", (msg) => {
    console.error("WhatsApp authentication failed:", msg);
    isRunning = false;
  });

  // Listen for disconnected events
  client.on("disconnected", (reason) => {
    console.log("WhatsApp client disconnected:", reason);
    isRunning = false;
    client = null;
    currentQR = null;
    emitDisconnected(); // Emit disconnected event to connected clients

    // You can automatically restart the client if needed
    // initializeWhatsAppClient();
  });

  // Listen for message events
  client.on("message", async (message) => {
    try {
      console.log("Message received:", message.body);
      messageCount++;

      // Store the active user
      activeUsers.add(message.from);

      // Save the user message for analytics
      await saveMessage({
        userId: message.from,
        role: "user",
        content: message.body,
        timestamp: new Date().toISOString(),
      });

      // Call the AI agent to process the message
      await runAgent(client, message);
    } catch (error) {
      console.error("Error processing message:", error);
    }
  });

  // Initialize the client
  try {
    await client.initialize();
    return true;
  } catch (error) {
    console.error("Failed to initialize WhatsApp client:", error);
    return false;
  }
}
