"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, MessageSquare, Users, Clock, RefreshCw, ExternalLink, Activity, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { io, Socket } from "socket.io-client";
import QRCodeRenderer from "./QRCodeRenderer";
import { motion } from "framer-motion";

interface BotStatus {
  status: boolean;
  startTime: string | null;
  totalMessages: number;
  activeUsers: number;
  qrCode: string | null;
  isConnected: boolean;
}

interface RecentMessage {
  id: string;
  userId: string;
  timestamp: string;
  role: string;
  content: string;
}

export default function DashboardPage() {
  const [botStatus, setBotStatus] = useState<BotStatus | null>(null);
  const [recentMessages, setRecentMessages] = useState<RecentMessage[]>([]);
  const [isToggling, setIsToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshCounter, setRefreshCounter] = useState(0);
  const [qrText, setQrText] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [whatsAppConnected, setWhatsAppConnected] = useState(false);

  // Initialize Socket.IO connection
  useEffect(() => {
    // Create the socket connection
    socketRef.current = io("http://localhost:8000", {
      path: '/api/socket_io',
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      transports: ['websocket', 'polling']  // Prioritize WebSocket, fallback to polling
    });

    // Socket connection event handlers
    socketRef.current.on("connect", () => {
      console.log("WebSocket connected:", socketRef.current?.id);
      setSocketConnected(true);
      setError(null);

      // Request the current QR code if available
      socketRef.current?.emit("requestQRCode");

      // Also request connection status
      socketRef.current?.emit("requestConnectionStatus");
    });

    socketRef.current.on("connect_error", (err) => {
      console.error("WebSocket connection error:", err);
      setSocketConnected(false);
    });

    socketRef.current.on("disconnect", () => {
      console.log("WebSocket disconnected");
      setSocketConnected(false);
    });

    // Listen for QR code events
    socketRef.current.on("qrCode", (qrCode: string) => {
      console.log("WebSocket: QR code received", qrCode?.substring(0, 20) + "...");

      // Force a complete state update to ensure UI reflects new state
      setQrText(qrCode);
      setWhatsAppConnected(false);
      setIsToggling(false);

      // Update bot status if needed
      setBotStatus(prev => {
        if (!prev) return {
          status: true,
          startTime: new Date().toISOString(),
          totalMessages: 0,
          activeUsers: 0,
          qrCode: qrCode,
          isConnected: true
        };
        return { ...prev, status: true, qrCode };
      });

      console.log("States updated after QR code received. isToggling set to false, qrCodeLength:", qrCode.length);
    });

    // Listen for connection status
    socketRef.current.on("ready", () => {
      console.log("WhatsApp client is ready and connected");
      setWhatsAppConnected(true);
      setQrText(null); // Clear QR code when connected

      // Update bot status to running
      setBotStatus(prev => {
        if (!prev) return {
          status: true,
          startTime: new Date().toISOString(),
          totalMessages: 0,
          activeUsers: 0,
          qrCode: null,
          isConnected: true
        };
        return { ...prev, status: true };
      });
    });

    // Listen for connection status response
    socketRef.current.on("connectionStatus", (status: { connected: boolean }) => {
      console.log("Connection status received:", status);
      if (status.connected) {
        setWhatsAppConnected(true);
        setQrText(null); // Clear QR code when connected

        // Update bot status to running
        setBotStatus(prev => {
          if (!prev) return {
            status: true,
            startTime: new Date().toISOString(),
            totalMessages: 0,
            activeUsers: 0,
            qrCode: null,
            isConnected: true
          };
          return { ...prev, status: true };
        });
      }
    });

    socketRef.current.on("disconnected", () => {
      console.log("WhatsApp client disconnected");
      setWhatsAppConnected(false);
    });

    // Clean up on unmount
    return () => {
      console.log("Cleaning up WebSocket connection");
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  // Add a direct check for WhatsApp connection status
  const checkBotStatus = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/status");
      if (response.ok) {
        const statusData = await response.json();
        console.log("API bot status check:", statusData);

        // Ensure the status data has all required properties with defaults
        // Log the raw data to help debug
        console.log("Raw status data from API:", statusData);

        const safeStatusData = {
          status: statusData.status || false,
          startTime: statusData.startTime || null,
          totalMessages: statusData.totalMessages || 0,
          // Ensure activeUsers is a number
          activeUsers: typeof statusData.activeUsers === 'number' ? statusData.activeUsers :
                      (statusData.activeUsers ? Number(statusData.activeUsers) : 0),
          qrCode: statusData.qrCode || null,
          isConnected: statusData.isConnected || false
        };

        // Log the processed data
        console.log("Processed status data:", safeStatusData);

        // Update the state based on the status
        setBotStatus(safeStatusData);

        // ONLY set WhatsAppConnected to true if the API explicitly says it's connected
        // This is important - don't infer from status alone
        if (safeStatusData.isConnected === true) {
          setWhatsAppConnected(true);
          console.log("WhatsApp is connected according to API isConnected=true");
        } else {
          setWhatsAppConnected(false);
          console.log("WhatsApp is NOT connected according to API isConnected=false");
        }

        // If there's a QR code, that means we need to scan it
        if (safeStatusData.qrCode && safeStatusData.qrCode.length > 0) {
          setQrText(safeStatusData.qrCode);
          console.log("Got QR code from API status check");
        }
      }
    } catch (err) {
      console.error("Error checking bot status:", err);
      // Don't update state on error to avoid losing previous valid state
    }
  };

  // Add an additional useEffect to check bot status periodically
  useEffect(() => {
    // Check status immediately
    checkBotStatus();

    // Then check every 10 seconds as a fallback
    const interval = setInterval(() => {
      checkBotStatus();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch bot status
        const statusResponse = await fetch("http://localhost:8000/api/status");
        if (!statusResponse.ok) throw new Error("Failed to fetch bot status");

        const statusData = await statusResponse.json();

        // Ensure the status data has all required properties with defaults
        // Log the raw data to help debug
        console.log("Raw status data from API (fetchData):", statusData);

        const safeStatusData = {
          status: statusData.status || false,
          startTime: statusData.startTime || null,
          totalMessages: statusData.totalMessages || 0,
          // Ensure activeUsers is a number
          activeUsers: typeof statusData.activeUsers === 'number' ? statusData.activeUsers :
                      (statusData.activeUsers ? Number(statusData.activeUsers) : 0),
          qrCode: statusData.qrCode || null,
          isConnected: statusData.isConnected || false
        };

        // Log the processed data
        console.log("Processed status data (fetchData):", safeStatusData);

        setBotStatus(safeStatusData);

        // Keep QR code from websocket if it exists
        if (safeStatusData.qrCode) {
          setQrText(safeStatusData.qrCode);
        }

        // If the bot is running, set whatsAppConnected to true
        if (safeStatusData.status) {
          setWhatsAppConnected(true);
        }

        // Fetch recent messages
        try {
          const messagesResponse = await fetch("http://localhost:8000/api/recent-messages");
          if (messagesResponse.ok) {
            const messagesData = await messagesResponse.json();
            setRecentMessages(messagesData.messages || []);
          } else {
            console.warn("Failed to fetch recent messages, but continuing");
          }
        } catch (msgErr) {
          console.warn("Error fetching messages, but continuing:", msgErr);
        }

        setError(null);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Failed to fetch dashboard data. Please refresh.");
      }
    };

    fetchData();

    // Set up auto refresh every 5 seconds if we're in the toggling state
    // or every 30 seconds in normal operation as a fallback
    const intervalId = setInterval(() => {
      setRefreshCounter(prev => prev + 1);
    }, isToggling ? 5000 : 30000);

    // Clean up interval on component unmount
    return () => {
      clearInterval(intervalId);
    };
  }, [refreshCounter, isToggling]);

  const toggleBot = async () => {
    try {
      // Set toggling state and clear any errors
      setIsToggling(true);
      setError(null);

      console.log("Toggling bot - current state:", botStatus?.status ? "Online" : "Offline");

      // Make the API call to toggle the bot
      const response = await fetch("http://localhost:8000/api/toggle-bot", {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to toggle bot status");
      }

      // Get the latest status after toggle
      const statusResponse = await fetch("http://localhost:8000/api/status");
      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        console.log("Updated bot status:", statusData);

        // Ensure the status data has all required properties with defaults
        // Log the raw data to help debug
        console.log("Raw status data from API (toggleBot):", statusData);

        const safeStatusData = {
          status: statusData.status || false,
          startTime: statusData.startTime || null,
          totalMessages: statusData.totalMessages || 0,
          // Ensure activeUsers is a number
          activeUsers: typeof statusData.activeUsers === 'number' ? statusData.activeUsers :
                      (statusData.activeUsers ? Number(statusData.activeUsers) : 0),
          qrCode: statusData.qrCode || null,
          isConnected: statusData.isConnected || false
        };

        // Log the processed data
        console.log("Processed status data (toggleBot):", safeStatusData);

        setBotStatus(safeStatusData);

        // If we're starting the bot and got a QR code in the response, use it
        if (safeStatusData.qrCode) {
          setQrText(safeStatusData.qrCode);
          // Since we have a QR code, we're no longer toggling
          setIsToggling(false);
        }
      }

      // If we're stopping the bot, we're done toggling immediately
      if (botStatus?.status) {
        setIsToggling(false);
        setWhatsAppConnected(false);
      }
      // If we're starting the bot, request connection status
      else {
        // Request connection status via socket
        if (socketRef.current && socketConnected) {
          console.log("Requesting connection status after bot toggle");
          socketRef.current.emit("requestConnectionStatus");

          // Also request QR code
          console.log("Requesting QR code after bot toggle");
          socketRef.current.emit("requestQRCode");

          // Set a timeout to ensure we don't get stuck in toggling state
          setTimeout(() => {
            setIsToggling(false);
            console.log("Force-reset toggling state after timeout");
          }, 5000); // 5 second timeout
        } else {
          // No socket, no way to get status, so stop toggling
          setIsToggling(false);
        }
      }

      // Refresh status
      setRefreshCounter(prev => prev + 1);
    } catch (err) {
      console.error("Error toggling bot:", err);
      setError(`Failed to ${botStatus?.status ? "stop" : "start"} the bot. Please try again.`);
      // Reset toggling state on error
      setIsToggling(false);
    }
  };

  const uptime = botStatus?.startTime && botStatus.startTime !== null
    ? getUptime(new Date(botStatus.startTime), new Date())
    : "-";

  const refreshQRCode = () => {
    if (socketRef.current && socketConnected) {
      console.log("Requesting fresh QR code via WebSocket");
      socketRef.current.emit("requestQRCode");
    } else {
      console.log("Socket not connected, falling back to REST API refresh");
      setRefreshCounter(prev => prev + 1);
    }
  };

  // Function to render QR code content
  const renderQRCode = () => {
    // Log the current state for debugging
    console.log("Render QR Code - Current state:", {
      botStatus: botStatus?.status ? "running" : "not running",
      isToggling,
      socketConnected,
      whatsAppConnected,
      qrTextLength: qrText?.length || 0,
      botQrCodeLength: botStatus?.qrCode?.length || 0,
      isConnected: botStatus?.isConnected
    });

    // If WhatsApp is connected, show connected message
    if (whatsAppConnected) {
      return (
        <div className="flex flex-col items-center justify-center py-8">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl"></div>
            <div className="relative rounded-full bg-gradient-to-br from-primary/20 to-primary/5 p-6 border border-primary/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <h3 className="text-xl font-semibold text-gradient mt-6 mb-2">WhatsApp Connected</h3>
          <p className="text-foreground/70 text-center max-w-md">
            Your WhatsApp is successfully connected and the bot is running.
          </p>
        </div>
      );
    }

    // Get QR code from either state
    const qrCodeText = qrText || botStatus?.qrCode || "";

    // If we have a QR code, display it (even if bot status is not running)
    if (qrCodeText && qrCodeText.length > 0) {
      console.log("Rendering QR code with length:", qrCodeText.length);

      return (
        <div className="flex flex-col items-center gap-6 py-6">
          <div className="glass-card p-5 rounded-xl shadow-lg relative overflow-hidden">
            <div className="absolute inset-0 bg-white/5"></div>
            <QRCodeRenderer
              key={qrCodeText}
              qrCodeText={qrCodeText}
              size={260}
              onLoad={() => console.log("QR code loaded via QRCodeRenderer")}
              colorDark="#128C7E"  // WhatsApp green
            />
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300 bg-black/10 backdrop-blur-sm">
              <Button size="sm" variant="secondary" onClick={refreshQRCode} className="gap-1 text-xs">
                <RefreshCw className="h-3.5 w-3.5 mr-1" />
                Refresh Code
              </Button>
            </div>
          </div>

          <div className="text-center max-w-md">
            <p className="text-sm text-foreground/80 font-medium mb-2">
              Scan with WhatsApp to connect
            </p>

            <p className="text-xs text-foreground/60">
              Open WhatsApp on your phone, tap Menu or Settings and select WhatsApp Web
            </p>
          </div>

          {/* Connection status card */}
          <div className="w-full mt-2 p-4 rounded-lg glass-card">
            <div className="flex items-center gap-3 mb-2">
              <div className={`h-3 w-3 rounded-full ${socketConnected ? 'bg-amber-500 animate-pulse' : 'bg-gray-400'}`}></div>
              <span className="font-medium text-sm">Connection Status</span>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <div className="h-8 w-8 rounded-full bg-secondary/60 flex items-center justify-center">
                <ExternalLink className="h-4 w-4 text-foreground/70" />
              </div>
              <div>
                <p className="text-sm font-medium">
                  {socketConnected ? "Waiting for WhatsApp" : "Disconnected"}
                </p>
                <p className="text-xs text-foreground/60">
                  {socketConnected ?
                    "Scan the QR code with WhatsApp to connect" :
                    "WebSocket not connected, try refreshing"
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // If the bot is not running and not toggling, show start message
    if (!botStatus?.status && !isToggling) {
      return (
        <div className="text-center flex flex-col items-center justify-center py-10">
          <div className="rounded-full bg-secondary/60 p-6 mb-4">
            <MessageSquare className="h-10 w-10 text-primary/60" />
          </div>
          <h3 className="text-lg font-semibold mb-2">WhatsApp Disconnected</h3>
          <p className="text-foreground/70 mb-6">
            Start the bot to display the QR code and connect your WhatsApp account.
          </p>
          <Button
            onClick={toggleBot}
            className="bg-primary hover:bg-primary-dark primary-glow"
          >
            Start Bot
          </Button>
        </div>
      );
    }

    // If we're toggling, show a loading spinner
    if (isToggling) {
      console.log("Rendering loading spinner because isToggling is true");
      return (
        <div className="text-center flex flex-col items-center justify-center py-10">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/5 rounded-full blur-xl"></div>
            <div className="relative animate-spin rounded-full h-16 w-16 border-2 border-primary/20 border-t-primary"></div>
          </div>
          <p className="text-foreground/70 mt-6">Starting the bot, please wait...</p>
        </div>
      );
    }

    // Bot is running but no QR code yet
    return (
      <div className="text-center flex flex-col items-center justify-center py-10">
        <div className="animate-pulse flex flex-col items-center justify-center">
          <div className="rounded-lg bg-secondary/40 h-56 w-56 mb-4"></div>
          <div className="h-4 w-40 bg-secondary/40 rounded mb-2"></div>
          <div className="h-3 w-60 bg-secondary/40 rounded"></div>
        </div>
        <p className="mt-6 text-sm text-foreground/70">Waiting for QR code to be generated...</p>
        {socketConnected ? (
          <div className="mt-3 text-xs text-primary/80 flex items-center">
            <div className="h-1.5 w-1.5 rounded-full bg-primary/80 animate-pulse mr-2"></div>
            WebSocket connected - waiting for QR code
          </div>
        ) : (
          <Button size="sm" variant="outline" onClick={refreshQRCode} className="mt-4 gap-1 text-xs">
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            Request QR Code
          </Button>
        )}
      </div>
    );
  };

  // Variants for animation
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gradient">Dashboard</h1>
          <p className="text-foreground/70 text-sm mt-1">
            Monitor and control your WhatsApp bot.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            refreshQRCode();
          }}
          className="gap-1 self-end sm:self-auto"
        >
          <RefreshCw className="h-4 w-4 mr-1" />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="rounded-lg bg-destructive/10 p-4 text-sm text-destructive border border-destructive/20">
          <div className="flex items-start gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-medium">Error</p>
              <p>{error}</p>
            </div>
          </div>
        </div>
      )}

      <motion.div
        className="grid gap-5 md:grid-cols-2 lg:grid-cols-4"
        variants={containerVariants}
      >
        <motion.div variants={itemVariants}>
          <Card className="overflow-hidden hover-float glass-card h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Bot className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {botStatus === null ? (
                  <div className="h-6 bg-secondary/40 animate-pulse rounded w-28"></div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className={botStatus.status ? "text-primary" : isToggling ? "text-amber-500" : "text-destructive"}>
                      {botStatus.status
                        ? "Online"
                        : isToggling
                          ? "Starting..."
                          : "Offline"}
                    </span>
                    <div
                      className={`h-3 w-3 rounded-full ${
                        botStatus.status
                          ? "bg-primary"
                          : isToggling
                            ? "bg-amber-500 animate-pulse"
                            : "bg-destructive"
                      }`}
                    />
                  </div>
                )}
              </div>
              <p className="text-xs text-foreground/60 pt-1">
                {botStatus?.startTime
                  ? `Started ${new Date(botStatus.startTime).toLocaleString()}`
                  : "Not running"
                }
              </p>
              <div className="mt-4">
                <Button
                  onClick={toggleBot}
                  disabled={isToggling}
                  variant={botStatus?.status ? "destructive" : "default"}
                  className={`w-full ${!botStatus?.status && "bg-primary hover:bg-primary-dark primary-glow"}`}
                >
                  {isToggling
                    ? <div className="flex items-center gap-2">
                        <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></div>
                        Processing...
                      </div>
                    : botStatus?.status
                      ? "Stop Bot"
                      : "Start Bot"
                  }
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="hover-float glass-card h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Messages</CardTitle>
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <MessageSquare className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {botStatus === null ? (
                  <div className="h-6 bg-secondary/40 animate-pulse rounded w-20"></div>
                ) : (
                  <div className="flex items-end gap-1">
                    {(botStatus.totalMessages !== undefined && botStatus.totalMessages !== null)
                      ? botStatus.totalMessages.toLocaleString()
                      : '0'}
                    <span className="text-xs text-foreground/60 mb-1">messages</span>
                  </div>
                )}
              </div>
              <p className="text-xs text-foreground/60">Total messages processed</p>

              <div className="mt-4 pt-4 border-t border-border/50">
                <Link href="/dashboard/messages" className="text-xs text-primary hover:underline flex items-center justify-between">
                  View message history
                  <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="hover-float glass-card h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {botStatus === null ? (
                  <div className="h-6 bg-secondary/40 animate-pulse rounded w-16"></div>
                ) : (
                  <div className="flex items-end gap-1">
                    {/* Log the value to help debug */}
                    {console.log("Active users value:", botStatus.activeUsers)}
                    {/* Convert to number to ensure proper display */}
                    {(botStatus.activeUsers !== undefined && botStatus.activeUsers !== null)
                      ? Number(botStatus.activeUsers).toLocaleString()
                      : '0'}
                    <span className="text-xs text-foreground/60 mb-1">users</span>
                  </div>
                )}
              </div>
              <p className="text-xs text-foreground/60">Unique user conversations</p>

              <div className="mt-4 pt-4 border-t border-border/50">
                <Link href="/dashboard/users" className="text-xs text-primary hover:underline flex items-center justify-between">
                  View user analytics
                  <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="hover-float glass-card h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Uptime</CardTitle>
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Clock className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {botStatus === null ? (
                  <div className="h-6 bg-secondary/40 animate-pulse rounded w-24"></div>
                ) : (
                  <div className="text-primary">{uptime}</div>
                )}
              </div>
              <p className="text-xs text-foreground/60">
                {botStatus?.status ? "Current session" : "Last session"}
              </p>

              <div className="mt-4 pt-4 border-t border-border/50">
                <Link href="/dashboard/analytics" className="text-xs text-primary hover:underline flex items-center justify-between">
                  View performance metrics
                  <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* QR Code */}
        <motion.div variants={itemVariants}>
          <Card className="hover-float glass-card h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-gradient">Connect WhatsApp</CardTitle>
                <CardDescription>
                  Scan this QR code with your WhatsApp mobile app to connect the bot.
                </CardDescription>
              </div>
              {botStatus?.status && !whatsAppConnected && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={refreshQRCode}
                  className="h-8 w-8 p-0 rounded-full"
                  title="Refresh QR Code"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {renderQRCode()}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent messages */}
        <motion.div variants={itemVariants}>
          <Card className="hover-float glass-card h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-gradient">Recent Messages</CardTitle>
                  <CardDescription>
                    The latest interactions processed by your bot.
                  </CardDescription>
                </div>
                <Link href="/dashboard/messages">
                  <Button variant="ghost" size="sm" className="gap-1 text-xs">
                    View All
                    <ChevronRight className="h-3 w-3" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentMessages.length === 0 ? (
                <div className="py-10 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <div className="rounded-full bg-secondary/60 p-4 mb-4">
                      <MessageSquare className="h-6 w-6 text-foreground/60" />
                    </div>
                    <p className="text-sm font-medium text-foreground/80 mb-1">No messages yet</p>
                    <p className="text-xs text-foreground/60">Messages will appear here once your bot starts receiving them</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {recentMessages.slice(0, 5).map((message) => (
                    <div key={message.id || `${message.userId}-${message.timestamp}`} className="relative">
                      <div className="flex gap-3">
                        <div className={`h-9 w-9 rounded-full flex items-center justify-center ${
                          message.role === "user" ? "bg-secondary/60" : "bg-primary/10"
                        }`}>
                          {message.role === "user" ? (
                            <Users className="h-4 w-4 text-foreground/80" />
                          ) : (
                            <Bot className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="text-sm font-medium leading-none flex items-center">
                            {message.role === "user" ? "User" : "Bot"}
                            <span className="ml-2 text-xs text-foreground/50 font-normal">
                              {new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </p>
                          <div className={`text-sm p-2.5 rounded-lg ${
                            message.role === "user"
                              ? "bg-secondary/40 text-foreground/90"
                              : "bg-primary/10 text-foreground/90"
                          }`}>
                            <p className="line-clamp-2">{message.content}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}

function getUptime(startDate: Date, endDate: Date): string {
  if (!startDate || isNaN(startDate.getTime())) return "-";

  try {
    const diff = Math.floor((endDate.getTime() - startDate.getTime()) / 1000);

    if (diff < 0) return "-";

    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    const minutes = Math.floor((diff % 3600) / 60);

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  } catch (error) {
    console.error("Error calculating uptime:", error);
    return "-";
  }
}