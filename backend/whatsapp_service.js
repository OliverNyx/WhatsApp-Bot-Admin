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
function initializeStats() {
  const stats = getStats();
  messageCount = stats.totalMessages;

  // We don't need to recreate the activeUsers set here since
  // we'll use the stored count for display purposes only
}

// Function to start the WhatsApp bot
export async function startWhatsAppBot() {
  if (isRunning) {
    console.log("WhatsApp bot is already running");
    return;
  }

  // Reset QR code
  currentQR = null;

  // Initialize stats from storage
  initializeStats();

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
      authStrategy: new LocalAuth(),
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

      // Notify all connected clients that the WhatsApp client is ready
      if (typeof emitQRCode === "function") {
        // Use socket_service to broadcast the ready event
        const io = require("./socket_service.js").getIO();
        if (io) {
          io.emit("ready", {
            message: "WhatsApp client is ready and connected",
          });
        }
      }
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

          // Save the message to storage
          saveMessage({
            user: msg.from,
            message: msg.body,
            response: response.content,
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

            // Save the message to storage
            saveMessage({
              user: msg.from,
              message: actualMessage,
              response: response.content,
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

              // Save the message to storage
              saveMessage({
                user: msg.from,
                message: actualMessage,
                response: response.content,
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
  if (!isRunning || !client) {
    console.log("WhatsApp bot is not running");
    return;
  }

  try {
    await client.destroy();
    client = null;
    isRunning = false;
    startTime = null;
    console.log("WhatsApp bot stopped");
    return true;
  } catch (error) {
    console.error("Error stopping WhatsApp bot:", error);
    throw error;
  }
}

// Function to get the WhatsApp bot status
export function getWhatsAppStatus() {
  // Get the latest stats from storage
  const stats = getStats();

  // Check if the client is connected
  const isConnected = isWhatsAppClientConnected();

  return {
    isRunning,
    startTime,
    totalMessages: stats.totalMessages,
    activeUsers: stats.activeUsers,
    qrCode: currentQR,
    isConnected, // Include the connection status
  };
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

  // Check if client is authenticated and running
  if (isRunning) {
    console.log("isWhatsAppClientConnected: client is running");
    return true;
  }

  // Check if client info exists and has a whatsapp ID (wid)
  if (client.info && client.info.wid) {
    console.log("isWhatsAppClientConnected: client has info.wid");
    return true;
  }

  // Check if the client has an authStrategy.clientId which indicates it's authenticated
  if (client.authStrategy && client.authStrategy.clientId) {
    console.log("isWhatsAppClientConnected: client has authStrategy.clientId");
    return true;
  }

  console.log(
    "isWhatsAppClientConnected: client exists but doesn't appear to be connected"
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

      // Save the message for analytics
      await saveMessage({
        from: message.from,
        content: message.body,
        timestamp: new Date(),
        direction: "incoming",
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
