"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, Users, RefreshCw, Search, Trash2, Filter } from "lucide-react";
import { toast } from "sonner";

interface Message {
  id?: string;
  userId: string;
  role: string;
  content: string;
  timestamp: string;
  message?: string;  // Added for compatibility with backend data
  response?: string; // Added for compatibility with backend data
}

// New interface for grouped messages
interface MessagePair {
  id: string;
  userId: string;
  userMessage: string;
  botResponse: string;
  timestamp: string;
}

// Helper function to determine the correct role from the message data
const determineMessageRole = (message: any): string => {
  // If role is already properly set
  if (message.role === "user" || message.role === "assistant") {
    return message.role;
  }

  // If we have message property, it's a user message
  if (message.message) {
    return "user";
  }

  // If we have response property, it's a bot message
  if (message.response) {
    return "assistant";
  }

  // Default based on userId (WhatsApp pattern)
  if (message.userId && message.userId.includes("@")) {
    return "user";
  }

  // Default to assistant
  return "assistant";
};

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messagePairs, setMessagePairs] = useState<MessagePair[]>([]);
  const [filteredPairs, setFilteredPairs] = useState<MessagePair[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isClearing, setIsClearing] = useState(false);
  const [selectedPair, setSelectedPair] = useState<MessagePair | null>(null);
  const [totalMessages, setTotalMessages] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const messagesPerPage = 50;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  // Group messages into user-bot pairs
  const groupMessagesIntoPairs = (messages: Message[]): MessagePair[] => {
    const pairs: MessagePair[] = [];
    const pendingUserMessages: Message[] = [];
    const pendingBotMessages: Message[] = [];

    // Sort messages by timestamp (ascending)
    const sortedMessages = [...messages].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    // First pass: collect all messages by user ID and role
    const messagesByUser: Record<string, Message[]> = {};

    for (const message of sortedMessages) {
      const userId = message.userId;
      if (!messagesByUser[userId]) {
        messagesByUser[userId] = [];
      }
      messagesByUser[userId].push(message);
    }

    // Second pass: create conversation pairs for each user
    for (const userId in messagesByUser) {
      const userMessages = messagesByUser[userId];

      // Sort user's messages by timestamp
      userMessages.sort((a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );

      // Create pairs from the messages
      for (let i = 0; i < userMessages.length; i++) {
        const currentMsg = userMessages[i];

        // If this is a user message and there's a next message that's a bot response
        if (currentMsg.role === "user" && i + 1 < userMessages.length && userMessages[i + 1].role === "assistant") {
          const botMsg = userMessages[i + 1];

          pairs.push({
            id: `${userId}-${currentMsg.timestamp}`,
            userId: userId,
            userMessage: currentMsg.content,
            botResponse: botMsg.content,
            timestamp: currentMsg.timestamp
          });

          // Skip the bot message in the next iteration
          i++;
        }
        // If this is a user message but no bot response follows
        else if (currentMsg.role === "user") {
          pairs.push({
            id: `${userId}-${currentMsg.timestamp}`,
            userId: userId,
            userMessage: currentMsg.content,
            botResponse: "No response",
            timestamp: currentMsg.timestamp
          });
        }
        // If this is a bot message without a preceding user message
        else if (currentMsg.role === "assistant" && (i === 0 || userMessages[i - 1].role === "assistant")) {
          pairs.push({
            id: `${userId}-${currentMsg.timestamp}`,
            userId: userId,
            userMessage: "(No user message)",
            botResponse: currentMsg.content,
            timestamp: currentMsg.timestamp
          });
        }
      }
    }

    // Sort by timestamp (newest first)
    return pairs.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  };

  const fetchMessages = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);

      // When searching or filtering, use the in-memory filtering approach
      if (searchQuery || roleFilter !== "all") {
        const response = await fetch(`${apiUrl}/api/recent-messages?limit=300`);

        if (!response.ok) {
          throw new Error("Failed to fetch messages");
        }

        const data = await response.json();
        console.log("API Response:", data.messages);

        // Store original messages
        setMessages(data.messages || []);

        // Group into pairs
        const pairs = groupMessagesIntoPairs(data.messages || []);
        setMessagePairs(pairs);
        setFilteredPairs(pairs);
      } else {
        // Use server-side pagination when not filtering
        const response = await fetch(`${apiUrl}/api/messages?page=${page}&limit=${messagesPerPage * 2}`);

        if (!response.ok) {
          throw new Error("Failed to fetch messages");
        }

        const data = await response.json();
        console.log("API Response:", data.messages);

        // Store original messages
        setMessages(data.messages || []);

        // Group into pairs
        const pairs = groupMessagesIntoPairs(data.messages || []);
        setMessagePairs(pairs);
        setFilteredPairs(pairs);

        // Calculate total pages based on pairs, not individual messages
        const totalPairs = Math.ceil(data.pagination.total / 2);
        setTotalMessages(totalPairs);
        setTotalPages(Math.ceil(totalPairs / messagesPerPage));
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
      setError("Failed to load messages. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const clearMessages = async () => {
    if (!confirm("Are you sure you want to clear all message history? This action cannot be undone.")) {
      return;
    }

    try {
      setIsClearing(true);

        const response = await fetch(`${apiUrl}/api/clear-messages`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to clear messages");
      }

      const data = await response.json();

      if (data.success) {
        toast.success("Message history cleared successfully");
        fetchMessages(); // Refresh the messages list
      } else {
        throw new Error(data.message || "Failed to clear messages");
      }
    } catch (err) {
      console.error("Error clearing messages:", err);
      toast.error("Failed to clear message history. Please try again.");
    } finally {
      setIsClearing(false);
    }
  };

  useEffect(() => {
    fetchMessages(currentPage);
  }, [currentPage]);

  useEffect(() => {
    // Reset to page 1 when applying new filters
    if (searchQuery || roleFilter !== "all") {
      setCurrentPage(1);
    }
  }, [searchQuery, roleFilter]);

  useEffect(() => {
    // Apply filters only if we have search or role filters
    if (searchQuery || roleFilter !== "all") {
      let filtered = [...messagePairs];

      // Filter by search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(pair =>
          pair.userMessage.toLowerCase().includes(query) ||
          pair.botResponse.toLowerCase().includes(query) ||
          pair.userId.toLowerCase().includes(query)
        );
      }

      setFilteredPairs(filtered);
      setTotalPages(Math.ceil(filtered.length / messagesPerPage));
      setTotalMessages(filtered.length);
    }
  }, [messagePairs, searchQuery, roleFilter, messagesPerPage]);

  const paginate = (pageNumber: number) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  // Format the timestamp for display
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  // Get current page of message pairs to display
  const currentPairs = searchQuery || roleFilter !== "all"
    ? filteredPairs.slice((currentPage - 1) * messagesPerPage, currentPage * messagesPerPage)
    : filteredPairs;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
          <p className="text-muted-foreground">
            View and manage all messages processed by your WhatsApp bot.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCurrentPage(1);
              fetchMessages(1);
            }}
            disabled={loading}
            className="gap-1"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={clearMessages}
            disabled={isClearing || loading}
            className="gap-1"
          >
            <Trash2 className="h-4 w-4" />
            Clear All
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Message History</CardTitle>
            <CardDescription>
              Browse through all conversations with your bot.
            </CardDescription>
          </div>
          <div className="text-sm text-muted-foreground">
            Total: {totalMessages} conversations
          </div>
        </CardHeader>
        <CardContent>
          {/* Search and filter controls */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>

          {/* Messages table */}
          {loading ? (
            <div className="py-12 text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="mt-4 text-muted-foreground">Loading conversations...</p>
            </div>
          ) : filteredPairs.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">No conversations found</p>
              {searchQuery && (
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => {
                    setSearchQuery("");
                  }}
                >
                  Clear Search
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[160px]">User ID</TableHead>
                      <TableHead>Conversation</TableHead>
                      <TableHead className="text-right w-[180px]">Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentPairs.map((pair, index) => (
                      <TableRow
                        key={pair.id || `pair-${index}`}
                        className="cursor-pointer hover:bg-accent/50"
                        onClick={() => setSelectedPair(pair)}
                      >
                        <TableCell className="font-mono text-xs">
                          {pair.userId.split("@")[0]}
                        </TableCell>
                        <TableCell className="max-w-md">
                          <div className="flex flex-col space-y-1">
                            <div className="flex items-center gap-2">
                              <div className="h-5 w-5 rounded-full bg-muted flex items-center justify-center">
                                <Users className="h-3 w-3" />
                              </div>
                              <span className="line-clamp-1 text-sm">{pair.userMessage}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center">
                                <Bot className="h-3 w-3 text-primary" />
                              </div>
                              <span className="line-clamp-1 text-sm text-muted-foreground">{pair.botResponse}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground text-xs">
                          {formatTimestamp(pair.timestamp)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-6">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            paginate(currentPage - 1);
                          }}
                          className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                        />
                      </PaginationItem>

                      {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                        // Calculate page numbers to show based on current page
                        let pageNum = i + 1;

                        if (totalPages > 5) {
                          if (currentPage > 3) {
                            if (i === 0) {
                              pageNum = 1;
                            } else if (i === 1) {
                              return (
                                <PaginationItem key="ellipsis-1">
                                  <span className="px-4">...</span>
                                </PaginationItem>
                              );
                            } else {
                              pageNum = Math.min(
                                totalPages - (4 - i),
                                currentPage + (i - 2)
                              );
                            }
                          }
                        }

                        return (
                          <PaginationItem key={`page-${pageNum}`}>
                            <PaginationLink
                              href="#"
                              onClick={(e) => {
                                e.preventDefault();
                                paginate(pageNum);
                              }}
                              isActive={currentPage === pageNum}
                            >
                              {pageNum}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      })}

                      {totalPages > 5 && currentPage < totalPages - 2 && (
                        <PaginationItem>
                          <span className="px-4">...</span>
                        </PaginationItem>
                      )}

                      {totalPages > 5 && (
                        <PaginationItem>
                          <PaginationLink
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              paginate(totalPages);
                            }}
                            isActive={currentPage === totalPages}
                          >
                            {totalPages}
                          </PaginationLink>
                        </PaginationItem>
                      )}

                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            paginate(currentPage + 1);
                          }}
                          className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Conversation detail dialog */}
      <Dialog open={!!selectedPair} onOpenChange={(open) => !open && setSelectedPair(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Conversation</DialogTitle>
            <DialogDescription>
              With {selectedPair?.userId?.split("@")[0]} • {selectedPair && formatTimestamp(selectedPair.timestamp)}
            </DialogDescription>
          </DialogHeader>
          {selectedPair && (
            <div className="flex flex-col space-y-4">
              <div className="flex gap-4">
                <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center">
                  <Users className="h-5 w-5" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    User
                    <span className="ml-2 text-xs text-muted-foreground">
                      {formatTimestamp(selectedPair.timestamp)}
                    </span>
                  </p>
                  <div className="rounded-md bg-accent/50 p-4 mt-2 whitespace-pre-wrap">
                    {selectedPair.userMessage}
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    Bot
                    <span className="ml-2 text-xs text-muted-foreground">
                      {formatTimestamp(selectedPair.timestamp)}
                    </span>
                  </p>
                  <div className="rounded-md bg-primary/5 p-4 mt-2 max-h-[60vh] overflow-y-auto whitespace-pre-wrap">
                    {selectedPair.botResponse}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}