"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, MessageSquare, Users, Clock, RefreshCw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { io, Socket } from "socket.io-client";
import QRCodeRenderer from "./QRCodeRenderer";

interface BotStatus {
  status: boolean;
  startTime: string | null;
  totalMessages: number;
  activeUsers: number;
  qrCode: string | null;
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
          qrCode: qrCode 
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
          qrCode: null 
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
            qrCode: null 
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
        
        // Update the state based on the status
        setBotStatus(statusData);
        
        // If the bot is running or explicitly connected, set whatsAppConnected to true
        if (statusData.status || statusData.isConnected) {
          setWhatsAppConnected(true);
          console.log("WhatsApp is connected according to API status");
        }
      }
    } catch (err) {
      console.error("Error checking bot status:", err);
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
        setBotStatus(statusData);

        // Keep QR code from websocket if it exists
        if (statusData.qrCode) {
          setQrText(statusData.qrCode);
        }
        
        // If the bot is running, set whatsAppConnected to true
        if (statusData.status) {
          setWhatsAppConnected(true);
        }

        // Fetch recent messages
        const messagesResponse = await fetch("http://localhost:8000/api/recent-messages");
        if (!messagesResponse.ok) throw new Error("Failed to fetch recent messages");
        const messagesData = await messagesResponse.json();
        setRecentMessages(messagesData.messages || []);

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
        setBotStatus(statusData);
        
        // If we're starting the bot and got a QR code in the response, use it
        if (statusData.qrCode) {
          setQrText(statusData.qrCode);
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

  const uptime = botStatus?.startTime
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
      botQrCodeLength: botStatus?.qrCode?.length || 0
    });
    
    // If WhatsApp is connected, show connected message
    if (whatsAppConnected) {
      return (
        <div className="text-center">
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="rounded-full bg-green-100 p-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-green-700">WhatsApp Connected</h3>
            <p className="text-muted-foreground text-center">
              Your WhatsApp is successfully connected and the bot is running.
              <br />
             
            </p>
          </div>
        </div>
      );
    }
    
    // If the bot is not running and not toggling, show start message
    if (!botStatus?.status && !isToggling) {
      return (
        <div className="text-center text-muted-foreground">
          Start the bot to display the QR code
        </div>
      );
    }

    // If we're toggling, show a loading spinner
    if (isToggling) {
      console.log("Rendering loading spinner because isToggling is true");
      return (
        <div className="text-center flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mb-4"></div>
          <p className="text-muted-foreground">Starting the bot, please wait...</p>
        </div>
      );
    }

    // Get QR code from either state
    const qrCodeText = qrText || botStatus?.qrCode || "";

    // If we have a QR code, display it (even if bot status is not running)
    if (qrCodeText && qrCodeText.length > 0) {
      console.log("Rendering QR code with length:", qrCodeText.length);
      
      return (
        <div className="flex flex-col items-center gap-4">
          {/* Force key to re-render when QR code changes */}
          <QRCodeRenderer
            key={qrCodeText} 
            qrCodeText={qrCodeText}
            size={256}
            onLoad={() => console.log("QR code loaded via QRCodeRenderer")}
            colorDark="#128C7E"  // WhatsApp green
          />
          
          <p className="text-sm text-center text-muted-foreground mt-2">
            Scan with WhatsApp to connect
          </p>
          
          <p className="text-xs text-center text-muted-foreground">
            QR code refreshes automatically
          </p>
          
          {/* Add connection status information */}
          <div className="w-full mt-4 p-2 rounded-md bg-gray-50 dark:bg-gray-900 text-sm">
            <p className="font-medium mb-1">Connection Status:</p>
            <p className="flex items-center">
              {whatsAppConnected ? (
                <span className="text-green-500 flex items-center">
                  <span className="mr-2 h-2 w-2 rounded-full bg-green-500"></span>
                  Connected to WhatsApp
                </span>
              ) : socketConnected ? (
                <span className="text-amber-500 flex items-center">
                  <span className="mr-2 h-2 w-2 rounded-full bg-amber-500 animate-pulse"></span>
                  Waiting for connection...
                </span>
              ) : (
                <span className="text-gray-500 flex items-center">
                  <span className="mr-2 h-2 w-2 rounded-full bg-gray-500"></span>
                  Disconnected
                </span>
              )}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {whatsAppConnected ?
                "Your WhatsApp connection is active and ready to use." :
                socketConnected ?
                "Scan the QR code with your WhatsApp app to connect. This may take up to a minute." :
                "Start the bot to connect to WhatsApp."
              }
            </p>
          </div>
        </div>
      );
    }

    // Bot is running but no QR code yet
    return (
      <div className="text-center text-muted-foreground">
        <div className="animate-pulse flex flex-col items-center justify-center">
          <div className="rounded-md bg-gray-200 h-48 w-48 mb-4"></div>
          <p>Waiting for QR code to be generated...</p>
        </div>
        {socketConnected ? (
          <div className="mt-2 text-xs text-green-600">WebSocket connected - waiting for QR code</div>
        ) : (
          <div className="mt-2 text-xs text-amber-600">WebSocket not connected - try refreshing</div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor and control your WhatsApp bot.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            refreshQRCode();
          }}
          className="gap-1"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <Bot className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {botStatus === null ? (
                "Loading..."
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
            <p className="text-xs text-muted-foreground pt-1">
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
                className="w-full"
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

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {botStatus === null ? "Loading..." : botStatus.totalMessages.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Total messages processed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {botStatus === null ? "Loading..." : botStatus.activeUsers.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Unique user conversations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Uptime</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uptime}</div>
            <p className="text-xs text-muted-foreground">
              {botStatus?.status ? "Current session" : "Last session"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* QR Code */}
        <Card className="col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Connect WhatsApp</CardTitle>
              <CardDescription>
                Scan this QR code with your WhatsApp mobile app to connect the bot.
              </CardDescription>
            </div>
            {botStatus?.status && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  refreshQRCode();
                }}
                className="h-8 w-8 p-0"
                title="Refresh QR Code"
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center p-6">
            {renderQRCode()}
          </CardContent>
        </Card>

        {/* Recent messages */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Messages</CardTitle>
            <CardDescription>
              The latest messages processed by your bot.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentMessages.length === 0 ? (
              <div className="py-6 text-center text-muted-foreground">
                No messages yet
              </div>
            ) : (
              <div className="space-y-4">
                {recentMessages.slice(0, 5).map((message) => (
                  <div key={message.id || `${message.userId}-${message.timestamp}`} className="flex gap-4">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center ${
                      message.role === "user" ? "bg-muted" : "bg-primary/10"
                    }`}>
                      {message.role === "user" ? (
                        <Users className="h-5 w-5 text-foreground" />
                      ) : (
                        <Bot className="h-5 w-5 text-primary" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {message.role === "user" ? "User" : "Bot"}
                        <span className="ml-2 text-xs text-muted-foreground">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </span>
                      </p>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {message.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 text-center">
              <Link
                href="/dashboard/messages"
                className="text-sm text-primary hover:underline"
              >
                View all messages
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function getUptime(startDate: Date, endDate: Date): string {
  if (!startDate) return "-";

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
}