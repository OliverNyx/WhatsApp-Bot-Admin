import pkg from "whatsapp-web.js";
const { Client, LocalAuth } = pkg;
import qrcode from "qrcode-terminal";
import { runAgent } from "./agent/whatsappAgent.js";

const client = new Client({
  puppeteer: {
    headless: true,
    args: ["--no-sandbox"],
  },
  authStrategy: new LocalAuth(),
  webVersionCache: {
    type: "remote",
    remotePath:
      "https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2411.2.html",
  },
  authTimeoutMs: 60000, // Optional: timeout for authentication in milliseconds
  qrTimeout: 30000, // Optional: timeout for QR code generation
});

client.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
  console.log("Client is ready!");
});

client.on("authenticated", () => {
  console.log("Client is authenticated!");
});

client.on("auth_failure", (msg) => {
  console.error("Authentication failure", msg);
});

// Function to process messages and generate responses
async function processMessage(msg) {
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
    await client.sendPresenceAvailable();

    // Process the message with the agent
    const response = await runAgent({ message: msg.body });
    console.log("RESPONSE", response);

    // Send the response
    await client.sendMessage(msg.from, response.content);
  } catch (error) {
    console.error("Error in generating assessment", error);
    await client.sendMessage(
      msg.from,
      "There was an error processing your request. Please try again later."
    );
  }
}

// Handle messages from others
client.on("message", async (msg) => {
  console.log("MESSAGE RECEIVED", msg);
  await processMessage(msg);
});

// Handle messages from yourself (for testing)
client.on("message_create", async (msg) => {
  // Only process messages you sent that start with a specific prefix (e.g., "!bot")
  // This prevents infinite loops and makes it clear which messages should be processed
  if (msg.fromMe && (msg.body.startsWith("!bot ") || msg.body === "!bot")) {
    console.log("SELF MESSAGE RECEIVED", msg);

    // Remove the prefix before processing
    const actualMessage = msg.body === "!bot" ? "" : msg.body.substring(5); // Remove "!bot " prefix

    try {
      // Process the message with the agent
      const response = await runAgent({ message: actualMessage });
      console.log("RESPONSE", response);

      // Send the response
      await client.sendMessage(msg.from, response.content);
    } catch (error) {
      console.error("Error in self-message processing:", error);
      await client.sendMessage(
        msg.from,
        "There was an error processing your request. Please try again later."
      );
    }
  }
});

client
  .initialize()
  .then(() => {
    console.log("Client initialized successfully");
  })
  .catch((err) => {
    console.error("Error initializing client", err);
  });
