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
  CheckCircle
} from "lucide-react";
import { toast } from "sonner";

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
  const apiUrl = process.env.NEXT_PUBLIC_API_URL; 
  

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
    
    try {
      const response = await fetch(`${apiUrl}/api/cre-agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          message: input,
          threadId: "dashboard-test" 
        }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to get response from bot");
      }
      
      const data = await response.json();
      
      // Replace the placeholder with the actual bot response
      setMessages(prev => 
        prev.map(msg => 
          msg.id === `${messageId}-response`
            ? {
                ...msg,
                // Extract the actual text content from the response object
                content: typeof data.response === 'object' && data.response.content 
                  ? data.response.content 
                  : typeof data.response === 'string'
                  ? data.response
                  : JSON.stringify(data.response),
                isLoading: false,
              }
            : msg
        )
      );
    } catch (error) {
      console.error("Error getting bot response:", error);
      
      // Update the placeholder with an error message
      setMessages(prev => 
        prev.map(msg => 
          msg.id === `${messageId}-response`
            ? {
                ...msg,
                content: "Sorry, I encountered an error while processing your request.",
                isLoading: false,
                isError: true,
              }
            : msg
        )
      );
      
      toast.error("Failed to get response from the bot");
    } finally {
      setIsLoading(false);
    }
  };
  
  // Clear all messages
  const clearMessages = () => {
    setMessages([]);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Chat Tester</h1>
          <p className="text-muted-foreground">
            Test your WhatsApp bot responses directly in the dashboard.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={clearMessages}
          className="gap-1"
          disabled={messages.length === 0}
        >
          <Trash2 className="h-4 w-4" />
          Clear Chat
        </Button>
      </div>
      
      <Card className="flex flex-col h-[calc(100vh-12rem)]">
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <div>
              <CardTitle>Bot Conversation</CardTitle>
              <CardDescription>
                Interact with your bot to test responses
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <MessageSquare className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
              <h3 className="text-lg font-medium mb-1">No messages yet</h3>
              <p className="text-muted-foreground max-w-md">
                Start a conversation with your bot to test how it responds. Your messages and the bot's replies will appear here.
              </p>
            </div>
          ) : (
            messages.map(message => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "bot" && (
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    {message.isLoading ? (
                      <RefreshCw className="h-5 w-5 text-primary animate-spin" />
                    ) : message.isError ? (
                      <AlertCircle className="h-5 w-5 text-destructive" />
                    ) : (
                      <Bot className="h-5 w-5 text-primary" />
                    )}
                  </div>
                )}
                
                <div 
                  className={`rounded-lg px-4 py-2 max-w-[80%] ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : message.isError
                      ? "bg-destructive/10 text-destructive"
                      : "bg-muted"
                  }`}
                >
                  {message.isLoading ? (
                    <div className="flex items-center gap-1">
                      <div className="h-2 w-2 rounded-full bg-primary animate-bounce" />
                      <div className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:0.2s]" />
                      <div className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:0.4s]" />
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                  )}
                  <div className="text-xs opacity-70 mt-1">
                    {message.timestamp.toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit'
                    })}
                  </div>
                </div>
                
                {message.role === "user" && (
                  <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <User className="h-5 w-5 text-primary-foreground" />
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </CardContent>
        
        <CardFooter className="p-4 border-t">
          <form onSubmit={handleSubmit} className="flex w-full gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button 
              type="submit" 
              disabled={!input.trim() || isLoading}
              className="gap-1"
            >
              {isLoading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Send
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