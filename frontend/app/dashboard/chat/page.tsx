"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Bot, 
  User, 
  Send, 
  Trash2, 
  RefreshCw,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  role: "user" | "bot";
  content: string;
  timestamp: Date;
  isError?: boolean;
  isLoading?: boolean;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "").trim();

  const setBotPlaceholderError = (
    responseId: string,
    userFacing: string,
    isError = true
  ) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === responseId
          ? {
              ...msg,
              content: userFacing,
              isLoading: false,
              isError,
            }
          : msg
      )
    );
  };

  // Automatically scroll to the bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  
  // Handle form submission
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (!input.trim()) return;
    
    // Create a unique ID for this message
    const messageId = Date.now().toString();
    
    // Add user message to the conversation
    const userMessage: Message = {
      id: messageId,
      role: "user",
      content: input,
      timestamp: new Date(),
    };
    
    // Create a placeholder for the bot's response
    const botPlaceholder: Message = {
      id: `${messageId}-response`,
      role: "bot",
      content: "",
      timestamp: new Date(),
      isLoading: true,
    };
    
    // Update messages state
    setMessages(prev => [...prev, userMessage, botPlaceholder]);
    setInput("");
    
    // Call API to get bot response
    setIsLoading(true);
    const responseId = `${messageId}-response`;

    try {
      if (!apiUrl) {
        const msg =
          "Missing NEXT_PUBLIC_API_URL. Add it to frontend/.env.local (e.g. http://localhost:8000) and restart Next.js.";
        setBotPlaceholderError(responseId, msg);
        toast.error(msg);
        return;
      }

      const response = await fetch(`${apiUrl}/api/cre-agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: input,
          threadId: "dashboard-test",
        }),
      });

      if (!response.ok) {
        let detail = `HTTP ${response.status}`;
        try {
          const errBody = await response.json();
          if (typeof errBody?.error === "string") detail = errBody.error;
          else if (typeof errBody?.details === "string") detail = errBody.details;
          else if (typeof errBody?.message === "string") detail = errBody.message;
        } catch {
          /* ignore */
        }
        const userMsg = `Could not reach the bot (${detail}). Check that the backend is running and OPENAI_API_KEY is set.`;
        setBotPlaceholderError(responseId, userMsg);
        toast.error(userMsg);
        return;
      }

      const data = await response.json();

      // Replace the placeholder with the actual bot response
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === responseId
            ? {
                ...msg,
                // Extract the actual text content from the response object
                content:
                  typeof data.response === "object" && data.response?.content
                    ? data.response.content
                    : typeof data.response === "string"
                      ? data.response
                      : JSON.stringify(data.response),
                isLoading: false,
              }
            : msg
        )
      );
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "Unknown error";
      const isNetworkIssue =
        errorMsg === "Failed to fetch" ||
        errorMsg.includes("fetch failed") ||
        errorMsg.includes("NetworkError");

      if (!isNetworkIssue) {
        console.error("Error getting bot response:", error);
      }

      const userMsg = isNetworkIssue
        ? "Cannot reach the backend API. Start the server on port 8000 and confirm NEXT_PUBLIC_API_URL."
        : "Sorry, I encountered an error while processing your request.";

      setBotPlaceholderError(responseId, userMsg);
      toast.error(isNetworkIssue ? userMsg : "Failed to get response from the bot");
    } finally {
      setIsLoading(false);
    }
  };
  
  // Clear all messages
  const clearMessages = () => {
    setMessages([]);
  };
  
  return (
    <div className="space-y-6 p-6 pb-16">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Chat Tester</h2>
          <p className="text-muted-foreground">
            Test your WhatsApp bot responses directly in the dashboard.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={clearMessages}
          className="gap-1.5 bg-background/50 backdrop-blur-sm border-white/10 hover:bg-white/10 transition-all duration-200"
          disabled={messages.length === 0}
        >
          <Trash2 className="h-4 w-4" />
          Clear Chat
        </Button>
      </div>
      
      <Card className="flex flex-col h-[calc(100vh-12rem)] overflow-hidden bg-gradient-to-br from-background/50 to-background/20 backdrop-blur-sm border border-white/5 shadow-lg">
        <CardHeader className="border-b border-white/5 bg-white/2 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-md"></div>
              <div className="relative h-9 w-9 rounded-full bg-primary/10 border border-white/10 flex items-center justify-center z-10">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div>
              <CardTitle>Bot Conversation</CardTitle>
              <CardDescription>
                Interact with your bot to test responses
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          <AnimatePresence>
            {messages.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full text-center p-6"
              >
                <div className="relative w-20 h-20 mb-6">
                  <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl"></div>
                  <div className="relative flex items-center justify-center w-full h-full">
                    <MessageSquare className="h-10 w-10 text-primary/30" />
                  </div>
                </div>
                <h3 className="text-xl font-medium mb-2">Begin your conversation</h3>
                <p className="text-muted-foreground max-w-md">
                  Start a conversation with your bot to test how it responds. Your messages and the bot's replies will appear here.
                </p>
              </motion.div>
            ) : (
              messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex gap-3 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "bot" && (
                    <div className="relative">
                      <div className={`absolute inset-0 rounded-full blur-md transition-opacity duration-300 ${message.isError ? 'bg-destructive/20' : 'bg-primary/20'}`}></div>
                      <div className={`relative h-9 w-9 rounded-full ${message.isError ? 'bg-destructive/10 border-red-500/20' : 'bg-primary/10'} border border-white/10 flex items-center justify-center z-10`}>
                        {message.isLoading ? (
                          <RefreshCw className="h-4.5 w-4.5 text-primary animate-spin" />
                        ) : message.isError ? (
                          <AlertCircle className="h-4.5 w-4.5 text-destructive" />
                        ) : (
                          <Bot className="h-4.5 w-4.5 text-primary" />
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div
                    className={`px-4 py-3 rounded-2xl max-w-[80%] ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground ml-auto"
                        : message.isError
                        ? "bg-destructive/10 border border-destructive/20 text-foreground"
                        : "bg-white/5 border border-white/10 text-foreground backdrop-blur-sm"
                    }`}
                  >
                    {message.isLoading ? (
                      <div className="flex gap-1 items-center h-6">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="h-1.5 w-1.5 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="h-1.5 w-1.5 rounded-full bg-primary/60 animate-bounce"></div>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap break-words">
                        {message.content}
                      </div>
                    )}
                    
                    <div className="text-xs opacity-50 mt-1 text-right">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  
                  {message.role === "user" && (
                    <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                      <User className="h-5 w-5 text-primary-foreground" />
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </CardContent>
        
        <CardFooter className="border-t border-white/5 bg-white/2 backdrop-blur-md p-4">
          <form onSubmit={handleSubmit} className="flex gap-2 w-full">
            <div className="relative flex-1">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="w-full border-white/10 focus-visible:ring-primary bg-white/5 backdrop-blur-md"
                disabled={isLoading}
              />
              {input.length > 0 && (
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <Sparkles className="h-3.5 w-3.5 text-primary/40" />
                </div>
              )}
            </div>
            <Button 
              type="submit" 
              size="icon" 
              disabled={isLoading || !input.trim()}
              className="bg-primary hover:bg-primary/90 transition-all duration-200 shadow-md hover:shadow-lg"
            >
              {isLoading ? (
                <RefreshCw className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
              <span className="sr-only">Send message</span>
            </Button>
          </form>
        </CardFooter>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Testing Tips</CardTitle>
          <CardDescription>
            How to effectively test your WhatsApp bot
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 className="font-medium">Test different query types</h3>
              <p className="text-sm text-muted-foreground">
                Try various questions, statements, and commands to see how your bot responds to different inputs.
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 className="font-medium">Verify knowledge base retrieval</h3>
              <p className="text-sm text-muted-foreground">
                Ask questions about content in your uploaded documents to ensure the bot retrieves information correctly.
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 className="font-medium">Check system prompt effectiveness</h3>
              <p className="text-sm text-muted-foreground">
                Ensure your bot follows the guidelines set in your system prompt, such as tone, format, and limitations.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 