// Load environment variables from .env file
import "dotenv/config";
// Import dependencies
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import qrcode from "qrcode";
import multer from "multer";
import http from "http";
import { v4 as uuidv4 } from "uuid";
import { initializeSocketIO } from "./socket_service.js";
// Get the directory name in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Import the CRE agent
import { runAgent } from "./agent/whatsappAgent.js";
import { getSystemPrompt } from "./utils/system-prompt.js";
// Import vector store functions
import { createVectorStore } from "./vectorstore/create_vector_store.js";
// Import supabase clients
import { supabaseClient, supabasePublicClient } from "./utils/supabase.js";
// Import WhatsApp service
import {
  startWhatsAppBot,
  stopWhatsAppBot,
  getWhatsAppStatus,
  resetWhatsAppStats,
  getQRCode,
  isWhatsAppClientConnected,
} from "./whatsapp_service.js";
import {
  getRecentMessages,
  clearMessages,
  getStats,
  getUserData,
  getMessagesData,
  calculateResponseTimes,
  calculateSuccessRate,
  getAllMessages,
} from "./utils/message-storage.js";
// Import authentication utilities
import {
  verifyCredentials,
  changePassword,
  getAdmins,
  createAdmin,
  authenticateAdmin,
} from "./utils/auth-utils.js";
// Import Supabase authentication utilities
import {
  verifySupabaseToken,
  authenticateSupabaseUser,
  authenticateSupabaseAdmin,
} from "./utils/supabase-auth.js";
// Import user management functions
import {
  blockUser,
  unblockUser,
  isUserBlocked,
  getBlockedUsers,
} from "./utils/user-management.js";
// Check for required environment variables

const requiredEnvVars = ["OPENAI_API_KEY"];
const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error(
    `Error: Missing required environment variables: ${missingEnvVars.join(
      ", "
    )}`
  );
  console.error("Please set these variables in your .env file.");
  process.exit(1);
}
// Create Express app
const app = express();
const PORT = process.env.PORT || 8000;

// Create HTTP server using Express app
const server = http.createServer(app);

// Initialize Socket.IO with the server
const io = initializeSocketIO(server);

// Configure file upload storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Create uploads directory if it doesn't exist
    const uploadDir = path.join(__dirname, "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  },
});

// Configure multer upload
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    // Accept only specific file types
    const allowedTypes = [".pdf", ".txt", ".docx", ".csv"];
    const ext = path.extname(file.originalname).toLowerCase();

    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Invalid file type. Only PDF, TXT, DOCX, and CSV files are allowed."
        )
      );
    }
  },
});

// Configure middleware with more permissive CORS settings
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "http://localhost:8000",
    ], // Allow requests from dev servers
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// Configure body-parser middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Bot state is managed by the WhatsApp service

// Default settings
const defaultSettings = {
  general: {
    botName: "WhatsApp Assistant",
    welcomeMessage:
      "Hello! I'm your WhatsApp assistant. How can I help you today?",
    language: "en",
    autoReply: true,
  },
  ai: {
    model: "gpt-4o",
    temperature: 0.7,
    systemPrompt:
      "You are a helpful WhatsApp assistant. You have access to the following tools:\n- Web search for finding real-time information\n- Knowledge base retrieval for accessing stored information\n\nAlways be polite, concise, and helpful in your responses.\nIf you don't know something, say so rather than making up information.",
  },
  advanced: {
    maxTokens: 1000,
    maxHistory: 10,
    debugMode: false,
  },
};

/**
 * Load settings from Supabase
 * @returns {Promise<Object>} Promise resolving to settings object
 */
async function getSettings() {
  try {
    // Get all settings categories
    const categories = ["general", "ai", "advanced"];
    const settings = {};

    // Fetch each category
    for (const category of categories) {
      const { data, error } = await supabaseClient
        .from("settings")
        .select("settings_data")
        .eq("category", category)
        .single();

      if (error && error.code !== "PGRST116") {
        console.error(`Error fetching ${category} settings:`, error);
      }

      // If settings exist, use them; otherwise use defaults
      if (data) {
        settings[category] = data.settings_data;
      } else {
        // If settings don't exist, create them with defaults
        settings[category] = defaultSettings[category];

        // Insert default settings into Supabase
        const { error: insertError } = await supabaseClient
          .from("settings")
          .insert({
            category,
            settings_data: defaultSettings[category],
          });

        if (insertError) {
          console.error(
            `Error inserting default ${category} settings:`,
            insertError
          );
        }
      }
    }

    return settings;
  } catch (error) {
    console.error("Error loading settings:", error);
    return defaultSettings;
  }
}

/**
 * Save settings to Supabase
 * @param {Object} settings - Settings object to save
 * @returns {Promise<boolean>} Promise resolving to success status
 */
async function saveSettings(settings) {
  try {
    // For each category in settings
    for (const [category, data] of Object.entries(settings)) {
      // First check if the category exists
      const { data: existingData, error: checkError } = await supabaseClient
        .from("settings")
        .select("id")
        .eq("category", category)
        .maybeSingle();

      if (checkError) {
        console.error(`Error checking ${category} settings:`, checkError);
        return false;
      }

      let error;

      if (existingData) {
        // Update existing record
        const { error: updateError } = await supabaseClient
          .from("settings")
          .update({
            settings_data: data,
            updated_at: new Date().toISOString(),
          })
          .eq("category", category);

        error = updateError;
      } else {
        // Insert new record
        const { error: insertError } = await supabaseClient
          .from("settings")
          .insert({
            category,
            settings_data: data,
            updated_at: new Date().toISOString(),
          });

        error = insertError;
      }

      if (error) {
        console.error(`Error saving ${category} settings:`, error);
        return false;
      }
    }

    return true;
  } catch (error) {
    console.error("Error saving settings:", error);
    return false;
  }
}

// Define API handlers
// Handler for the  agent endpoint
async function handleCREAgent(req, res) {
  try {
    const { message, threadId } = req.body;
    if (!message) {
      res.status(400).json({ error: "Message is required" });
      return;
    }
    // Call the  agent with the message and thread ID
    const response = await runAgent({
      message,
      threadId: threadId || "default",
    });
    res.json({ response });
  } catch (error) {
    console.error("Error in  agent API:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res
      .status(500)
      .json({ error: "Internal server error", details: errorMessage });
  }
}
// Handler for the health check endpoint
function handleHealthCheck(req, res) {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
}
// Handler for getting the system prompt
async function handleGetSystemPrompt(req, res) {
  try {
    // Check if we should force refresh from the database
    const forceRefresh = req.query.refresh === "true";
    const systemPrompt = await getSystemPrompt(forceRefresh);
    res.json({ systemPrompt });
  } catch (error) {
    console.error("Error getting system prompt:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res
      .status(500)
      .json({ error: "Failed to get system prompt", details: errorMessage });
  }
}
// Handler for updating the system prompt
async function handleUpdateSystemPrompt(req, res) {
  try {
    const { systemPrompt } = req.body;
    if (!systemPrompt) {
      res.status(400).json({ error: "System prompt is required" });
      return;
    }

    // Get current settings
    const settings = await getSettings();

    // Update the system prompt in the AI settings
    settings.ai.systemPrompt = systemPrompt;

    // Save the updated settings
    if (await saveSettings(settings)) {
      // Force refresh the system prompt to update the cache
      await getSystemPrompt(true);

      res.json({
        success: true,
        message: "System prompt updated successfully",
      });
    } else {
      res.status(500).json({
        success: false,
        message: "Failed to save system prompt to settings",
      });
    }
  } catch (error) {
    console.error("Error updating system prompt:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res
      .status(500)
      .json({ error: "Failed to update system prompt", details: errorMessage });
  }
}
// Configure routes for the API
app.post("/api/cre-agent", handleCREAgent);
app.get("/api/health", handleHealthCheck);
app.get("/api/admin/system-prompt", handleGetSystemPrompt);
app.post("/api/admin/system-prompt", handleUpdateSystemPrompt);

// File upload handler for vector store
app.post(
  "/api/admin/vector-store/upload",
  upload.single("file"),
  async (req, res) => {
    try {
      // Check if file was uploaded
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: "No file uploaded or file type not supported",
        });
      }

      const file = req.file;
      const filePath = file.path;
      const fileName = file.originalname;
      const fileType = path.extname(fileName).substring(1); // Remove the dot from extension
      const fileSize = formatFileSize(file.size);
      const fileId = uuidv4(); // Generate a unique ID for this file

      console.log(`Processing file: ${fileName} (${fileType}) at ${filePath}`);

      try {
        // Generate metadata for the file
        const fileMetadata = {
          source: fileName,
          originalFilename: fileName,
          file_id: fileId,
          fileType: fileType,
          fileSize: fileSize,
          createdAt: new Date().toISOString().split("T")[0],
          uploadedBy: "admin",
        };

        // Create vector store using the unified function with enhanced metadata
        const { chunkCount } = await createVectorStore(
          filePath,
          fileType,
          fileMetadata
        );

        // Clean up the temporary file
        fs.unlinkSync(filePath);

        res.json({
          success: true,
          message: `File ${fileName} successfully processed and added to vector store`,
          chunks: chunkCount,
          fileId: fileId,
        });
      } catch (error) {
        console.error("Error processing file:", error);

        // Try to clean up the file if it exists
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (cleanupError) {
          console.error("Error cleaning up file:", cleanupError);
        }

        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        res.status(500).json({
          success: false,
          error: `Failed to process file: ${errorMessage}`,
        });
      }
    } catch (error) {
      console.error("Error in vector store upload API:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({
        success: false,
        error: "Internal server error",
        details: errorMessage,
      });
    }
  }
);

// Helper function to format file size
function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

// Add a new endpoint to get all documents from the vector store
app.get("/api/admin/vector-store/documents", async (req, res) => {
  try {
    console.log("Fetching documents from vector store...");

    // Get query parameters for pagination and filtering
    const { page = 1, limit = 50, search = "" } = req.query;
    const offset = (page - 1) * limit;

    let query = supabaseClient
      .from("documents")
      .select("id, content, metadata", { count: "exact" });

    // If search term is provided, filter by content
    if (search) {
      query = query.ilike("content", `%${search}%`);
    }

    // Get paginated results
    const { data, error, count } = await query
      .order("id", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Error fetching documents:", error);
      return res.status(500).json({ success: false, error: error.message });
    }

    // Process the documents to get file information
    const processedDocuments = processDocumentsForClient(data);

    return res.status(200).json({
      success: true,
      documents: processedDocuments,
      total: count,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    console.error("Error in get documents API:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Add a new endpoint to delete a document from the vector store
app.delete("/api/admin/vector-store/documents/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Deleting document with ID: ${id}`);

    // Try different approaches to delete all related chunks

    // First attempt: Try to find and delete by direct ID
    const { data: documentsById, error: idError } = await supabaseClient
      .from("documents")
      .delete()
      .eq("id", id)
      .select("id");

    if (idError) {
      console.error("Error deleting document by ID:", idError);
      // Continue with other methods, don't return error yet
    } else if (documentsById && documentsById.length > 0) {
      console.log(`Successfully deleted document by ID: ${id}`);
    }

    // Second attempt: Try to find and delete by file_id in metadata
    const { data: documentsByFileId, error: fileIdError } = await supabaseClient
      .from("documents")
      .delete()
      .eq("metadata->>file_id", id)
      .select("id");

    if (fileIdError) {
      console.error("Error deleting documents by file_id:", fileIdError);
      // Continue trying other methods
    } else if (documentsByFileId && documentsByFileId.length > 0) {
      console.log(
        `Successfully deleted ${documentsByFileId.length} documents by file_id: ${id}`
      );
      return res.status(200).json({
        success: true,
        message: `Successfully deleted ${documentsByFileId.length} document chunks`,
        deletedCount: documentsByFileId.length,
      });
    }

    // If we got here, at least one of the methods may have worked
    return res.status(200).json({
      success: true,
      message: "Document deletion completed",
      deletedCountById: documentsById?.length || 0,
    });
  } catch (error) {
    console.error("Error in delete document API:", error);
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Helper function to process documents for client
function processDocumentsForClient(documents) {
  // Group documents by source file using metadata
  const fileGroups = {};

  documents.forEach((doc) => {
    const metadata = doc.metadata || {};

    // First try to get the original filename
    let originalFilename = metadata.originalFilename || metadata.filename || "";

    // Get source filename from various metadata fields
    let sourceFile =
      metadata.source || metadata.file_path || metadata.url || "unknown";

    // Extract filename from path if needed
    const pathFilename = sourceFile ? sourceFile.split("/").pop() : "";

    // Use the best available name
    const filename =
      originalFilename || metadata.title || pathFilename || "Unknown";

    // Determine file type based on extension or metadata
    let fileType = "txt";
    if (filename && filename.includes(".")) {
      fileType = filename.split(".").pop().toLowerCase();
    } else if (metadata.file_type) {
      fileType = metadata.file_type.toLowerCase();
    }

    // Create a unique identifier for the source file
    // This helps group chunks from the same file together
    const fileKey = metadata.file_id || sourceFile;

    if (!fileGroups[fileKey]) {
      // Create a new file entry if this is the first chunk we've seen
      fileGroups[fileKey] = {
        id: metadata.file_id || doc.id, // Use file_id from metadata if available
        name: filename,
        type: fileType,
        size: metadata.fileSize || metadata.size || "?",
        uploadDate:
          metadata.createdAt ||
          metadata.created_at ||
          metadata.upload_date ||
          new Date().toISOString().split("T")[0],
        chunks: 1,
        status: "complete",
      };
    } else {
      // Increment chunk count for existing file entry
      fileGroups[fileKey].chunks++;
    }
  });

  return Object.values(fileGroups);
}

// Authentication routes
app.post("/api/auth/login", async (req, res) => {
  try {
    console.log("Login request received:", req.body);
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // First try Supabase authentication
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.log(
        "Supabase auth failed, falling back to legacy auth:",
        error.message
      );

      // Fall back to legacy authentication
      const admin = await verifyCredentials(email, password);

      if (admin) {
        // Do not send password hash back to client
        res.json({
          success: true,
          message: "Login successful",
          user: admin,
        });
      } else {
        res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
      }
    } else {
      // Supabase authentication successful
      console.log("Supabase auth successful");

      // Return user data
      res.json({
        success: true,
        message: "Login successful",
        user: {
          id: data.user.id,
          email: data.user.email,
          name: data.user.user_metadata?.name || data.user.email?.split("@")[0],
          role: data.user.user_metadata?.role || "admin",
          created_at: data.user.created_at,
        },
        token: data.session.access_token,
      });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "An error occurred during login",
    });
  }
});

app.post("/api/auth/change-password", async (req, res) => {
  try {
    const { adminId, currentPassword, newPassword } = req.body;

    if (!adminId || !currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Admin ID, current password, and new password are required",
      });
    }

    const result = await changePassword(adminId, currentPassword, newPassword);
    res.json(result);
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({
      success: false,
      message: "An error occurred while changing password",
    });
  }
});

app.get("/api/auth/admins", async (req, res) => {
  try {
    const admins = await getAdmins();
    res.json({
      success: true,
      admins,
    });
  } catch (error) {
    console.error("Get admins error:", error);
    res.status(500).json({
      success: false,
      message: "An error occurred while retrieving admins",
    });
  }
});

app.post("/api/auth/create-admin", async (req, res) => {
  try {
    console.log("Create admin request received:", req.body);
    const { email, name, password, role } = req.body;

    if (!email || !name || !password) {
      return res.status(400).json({
        success: false,
        message: "Email, name, and password are required",
      });
    }

    // First try to create user in Supabase
    const { data: supabaseData, error: supabaseError } =
      await supabaseClient.auth.admin.createUser({
        email,
        password,
        user_metadata: {
          name,
          role: role || "admin",
        },
        email_confirm: true, // Auto-confirm email
      });

    if (supabaseError) {
      console.log(
        "Supabase user creation failed, falling back to legacy method:",
        supabaseError.message
      );

      // Fall back to legacy method
      const result = await createAdmin({
        email,
        name,
        password,
        role: role || "admin",
      });

      res.json(result);
    } else {
      // Supabase user creation successful
      console.log("Supabase user created successfully");

      res.json({
        success: true,
        message: "Admin created successfully",
        user: {
          id: supabaseData.user.id,
          email: supabaseData.user.email,
          name: supabaseData.user.user_metadata?.name,
          role: supabaseData.user.user_metadata?.role || "admin",
        },
      });
    }
  } catch (error) {
    console.error("Create admin error:", error);
    res.status(500).json({
      success: false,
      message: "An error occurred while creating admin",
    });
  }
});

// Signup endpoint for new users
app.post("/api/auth/signup", async (req, res) => {
  try {
    console.log("Signup request received:", req.body);
    const { email, name, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Use the createAdmin function from auth-utils.js
    const result = await createAdmin({
      email,
      name: name || email.split("@")[0],
      password,
      role: "user", // Default role for new users
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message || "Failed to create user",
      });
    }

    // Return success response
    res.json({
      success: true,
      message: "Signup successful! Your account has been created.",
      user: result.admin,
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({
      success: false,
      message: "An error occurred during signup",
    });
  }
});

app.get("/logout", (req, res) => {
  // In a real app with server-side sessions, you would invalidate the session here
  res.redirect("/");
});

// API endpoint to get WhatsApp bot status
app.get("/api/status", async (req, res) => {
  try {
    // Get the WhatsApp status - await it since it's now async
    const status = await getWhatsAppStatus();
    const isConnected = isWhatsAppClientConnected();

    // Combine the status with the connected state
    const statusWithConnection = {
      ...status,
      isConnected,
      // Ensure status is true if we're connected
      status: status.isRunning || isConnected,
    };

    // Debug the active users count
    console.log("API endpoint - status.activeUsers:", status.activeUsers);
    console.log(
      "API endpoint - typeof status.activeUsers:",
      typeof status.activeUsers
    );

    // Force activeUsers to be a number if it's not already
    if (typeof statusWithConnection.activeUsers !== "number") {
      console.log("Converting activeUsers to number");
      statusWithConnection.activeUsers =
        Number(statusWithConnection.activeUsers) || 0;
    }

    console.log("Sending status to client:", statusWithConnection);
    res.json(statusWithConnection);
  } catch (error) {
    console.error("Error getting WhatsApp status:", error);
    res.status(500).json({ error: "Failed to get WhatsApp status" });
  }
});

// API endpoint to get QR code as text
app.get("/api/qrcode/text", (req, res) => {
  const qrCode = getQRCode();

  if (!qrCode) {
    return res.status(404).json({
      success: false,
      message: "No QR code available. Try starting the bot first.",
    });
  }

  res.json({
    success: true,
    qrCode: qrCode,
  });
});

// API endpoint to get QR code as a base64 encoded string
app.get("/api/qrcode/base64", async (req, res) => {
  const qrCode = getQRCode();

  if (!qrCode) {
    return res.status(404).json({
      success: false,
      message: "No QR code available. Try starting the bot first.",
    });
  }

  try {
    // Generate QR code as base64
    const qrBase64 = await new Promise((resolve, reject) => {
      qrcode.toDataURL(
        qrCode,
        {
          type: "image/png",
          width: 300,
          margin: 1,
          color: {
            dark: "#128C7E", // WhatsApp green color
            light: "#FFFFFF",
          },
        },
        (err, url) => {
          if (err) reject(err);
          else resolve(url);
        }
      );
    });

    res.json({
      success: true,
      qrCode: qrBase64,
    });
  } catch (error) {
    console.error("Error generating base64 QR code:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate base64 QR code",
    });
  }
});

// API endpoint to get QR code as an image
app.get("/api/qrcode", async (req, res) => {
  const qrCode = getQRCode();

  if (!qrCode) {
    return res.status(404).json({
      success: false,
      message: "No QR code available. Try starting the bot first.",
    });
  }

  try {
    // Set CORS headers to prevent issues
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    // Set cache control headers to prevent caching
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.setHeader("Surrogate-Control", "no-store");

    // Set content type to PNG image
    res.setHeader("Content-Type", "image/png");

    // Generate QR code image and pipe it directly to the response
    await new Promise((resolve, reject) => {
      qrcode.toFileStream(
        res,
        qrCode,
        {
          type: "png",
          width: 300,
          margin: 1,
          color: {
            dark: "#128C7E", // WhatsApp green color
            light: "#FFFFFF",
          },
        },
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  } catch (error) {
    console.error("Error generating QR code image:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate QR code image",
    });
  }
});

app.post("/api/toggle-bot", async (req, res) => {
  try {
    // Get the WhatsApp status - await it since it's now async
    const status = await getWhatsAppStatus();

    if (!status.isRunning) {
      // Start the WhatsApp bot
      try {
        await startWhatsAppBot();
        res.json({ success: true, status: true });
      } catch (startError) {
        console.error("Error starting WhatsApp bot:", startError);
        // Return more detailed error information
        res.status(500).json({
          success: false,
          message: startError.message,
          errorType: startError.message.includes("EBUSY")
            ? "LOCKED_FILES"
            : "UNKNOWN",
        });
      }
    } else {
      // Stop the WhatsApp bot
      await stopWhatsAppBot();
      res.json({ success: true, status: false });
    }
  } catch (error) {
    console.error("Error toggling bot:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post("/api/test-message", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res
        .status(400)
        .json({ success: false, message: "Message is required" });
    }

    const response = await runAgent({
      message,
      threadId: "default",
    });

    res.json({ success: true, response });
  } catch (error) {
    console.error("Error testing message:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// API endpoint for recent messages
app.get("/api/recent-messages", async (req, res) => {
  try {
    // Get the limit from query parameters (default to 100)
    const limit = parseInt(req.query.limit) || 100;

    // Validate limit to prevent unreasonable values
    const validLimit = Math.min(Math.max(limit, 10), 500);

    // Get the messages from our Supabase storage
    const messages = await getRecentMessages(validLimit);

    res.json({
      success: true,
      messages: messages,
    });
  } catch (error) {
    console.error("Error fetching recent messages:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// API endpoint to clear message history
app.post("/api/clear-messages", async (req, res) => {
  try {
    const success = await clearMessages();

    if (success) {
      // Also reset the WhatsApp stats to keep them in sync
      resetWhatsAppStats();

      res.json({
        success: true,
        message: "Message history cleared successfully",
      });
    } else {
      res.status(500).json({
        success: false,
        message: "Failed to clear message history",
      });
    }
  } catch (error) {
    console.error("Error clearing messages:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// API endpoint for performance stats
app.get("/api/performance-stats", async (req, res) => {
  try {
    // Get the time period from query parameters (default to 30 days)
    const period = parseInt(req.query.period) || 30;

    // Validate period to prevent unreasonable values
    const validPeriod = Math.min(Math.max(period, 1), 365);

    // Get enhanced stats with the specified period
    const stats = await getStats(validPeriod);

    res.json({
      success: true,
      stats,
      meta: {
        period: validPeriod,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error fetching performance stats:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// API endpoint for user management
app.get("/api/users", async (req, res) => {
  try {
    // Get blocked users from user-management.js
    const blockedUsers = await getBlockedUsers();

    // Get messages data
    const messagesData = await getMessagesData();

    // Group messages by user
    const userMessages = {};
    messagesData.messages.forEach((msg) => {
      if (!userMessages[msg.userId]) {
        userMessages[msg.userId] = [];
      }
      userMessages[msg.userId].push(msg);
    });

    // Create user data array
    const users = Object.keys(userMessages).map((userId) => {
      const messages = userMessages[userId];

      // Sort messages by timestamp
      messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

      // Get first and last message timestamps
      const firstMessage = messages[0];
      const lastMessage = messages[messages.length - 1];

      // Calculate response times and success rate
      const responseTimes = calculateResponseTimes(messages);
      const avgResponseTime =
        responseTimes.length > 0
          ? (
              responseTimes.reduce((sum, time) => sum + time, 0) /
              responseTimes.length
            ).toFixed(1) + "s"
          : "N/A";

      const successRate = calculateSuccessRate(messages) + "%";

      // Format recent messages for display
      const recentMessages = messages.slice(-5).map((msg) => ({
        role: msg.role,
        content: msg.content,
        time: new Date(msg.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      }));

      return {
        userId,
        status: blockedUsers.includes(userId) ? "blocked" : "active",
        messages: messages.length,
        lastActiveTimestamp: lastMessage.timestamp,
        lastActive: formatRelativeTime(lastMessage.timestamp),
        avgResponseTime,
        successRate,
        firstInteraction: new Date(firstMessage.timestamp).toLocaleDateString(),
        recentMessages,
      };
    });

    res.json({ success: true, users });
  } catch (error) {
    console.error("Error fetching users data:", error);
    res
      .status(500)
      .json({ success: false, message: "Error fetching users data" });
  }
});

// Helper function to format relative time
function formatRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return (
      "Today, " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  } else if (diffDays === 1) {
    return "Yesterday";
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  } else {
    return date.toLocaleDateString();
  }
}

// Settings API endpoints
app.get("/api/settings", async (req, res) => {
  try {
    const settings = await getSettings();
    res.json({ success: true, settings });
  } catch (error) {
    console.error("Error getting settings:", error);
    res.status(500).json({ success: false, message: "Error getting settings" });
  }
});

app.post("/api/settings/general", async (req, res) => {
  try {
    const settings = await getSettings();
    settings.general = { ...settings.general, ...req.body };

    if (await saveSettings(settings)) {
      res.json({ success: true });
    } else {
      res
        .status(500)
        .json({ success: false, message: "Failed to save settings" });
    }
  } catch (error) {
    console.error("Error saving general settings:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post("/api/settings/ai", async (req, res) => {
  try {
    const settings = await getSettings();
    settings.ai = { ...settings.ai, ...req.body };

    if (await saveSettings(settings)) {
      res.json({ success: true });
    } else {
      res
        .status(500)
        .json({ success: false, message: "Failed to save settings" });
    }
  } catch (error) {
    console.error("Error saving AI settings:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post("/api/settings/advanced", async (req, res) => {
  try {
    const settings = await getSettings();
    settings.advanced = { ...settings.advanced, ...req.body };

    if (await saveSettings(settings)) {
      res.json({ success: true });
    } else {
      res
        .status(500)
        .json({ success: false, message: "Failed to save settings" });
    }
  } catch (error) {
    console.error("Error saving advanced settings:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// API endpoint to block/unblock a user
app.post(
  "/api/users/:userId/toggle-block",
  authenticateSupabaseAdmin, // Use Supabase authentication
  async (req, res) => {
    try {
      const { userId } = req.params;
      const { blocked } = req.body;

      if (userId === undefined || blocked === undefined) {
        return res
          .status(400)
          .json({ success: false, message: "Missing required parameters" });
      }

      let result;

      if (blocked) {
        // Block the user
        result = await blockUser(userId, req.adminId);
      } else {
        // Unblock the user
        result = await unblockUser(userId, req.adminId);
      }

      if (!result.success) {
        return res
          .status(500)
          .json({ success: false, message: result.message });
      }

      return res.json({
        success: true,
        message: `User ${userId} has been ${
          blocked ? "blocked" : "unblocked"
        }.`,
        userId,
        blocked,
      });
    } catch (error) {
      console.error("Error toggling user block status:", error);
      res
        .status(500)
        .json({ success: false, message: "Error updating user block status" });
    }
  }
);

// API endpoint for all messages with pagination
app.get("/api/messages", async (req, res) => {
  try {
    // Get page and limit from query parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;

    // Validate page and limit to prevent unreasonable values
    const validPage = Math.max(page, 1);
    const validLimit = Math.min(Math.max(limit, 10), 100);

    // Get messages with pagination
    const result = await getAllMessages(validPage, validLimit);

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Error fetching paginated messages:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// For Socket.IO connections
server.on("upgrade", (request, socket, head) => {
  // Log upgrade requests for debugging
  console.log("Upgrade request received for:", request.url);
});

// Start the server
server.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
