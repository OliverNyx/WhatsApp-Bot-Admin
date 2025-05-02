"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  AlertCircle,
  BookOpen,
  CheckCircle,
  Copy,
  HelpCircle,
  RefreshCw,
  Search,
  Terminal,
  ExternalLink,
  MessageSquare,
  LifeBuoy,
  Info,
} from "lucide-react";
import { toast } from "sonner";

// Define guides and FAQ data
const guides = [
  {
    id: "getting-started",
    title: "Getting Started",
    icon: <BookOpen className="h-5 w-5 text-primary" />,
    description: "Learn how to set up and start using your WhatsApp bot",
    content: (
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Welcome to your WhatsApp Bot</h3>
        <p>This guide will help you get your WhatsApp bot up and running in just a few minutes.</p>
        
        <div className="space-y-4 mt-6">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              1
            </div>
            <div>
              <h4 className="font-medium">Start the Bot Service</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Go to the Dashboard page and click the "Start Bot" button. The system will generate a QR code for you to scan.
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              2
            </div>
            <div>
              <h4 className="font-medium">Scan the QR Code</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Open WhatsApp on your phone, go to Settings &gt; Linked Devices &gt; Link a Device, and scan the QR code displayed on your dashboard.
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              3
            </div>
            <div>
              <h4 className="font-medium">Configure Bot Settings</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Visit the Settings page to customize your bot's name, welcome message, and AI behavior to match your needs.
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              4
            </div>
            <div>
              <h4 className="font-medium">Add Knowledge Documents</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Upload PDF, TXT, DOCX, or CSV files through the Knowledge Base page to give your bot access to specific information.
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              5
            </div>
            <div>
              <h4 className="font-medium">Test Your Bot</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Send a message to the connected WhatsApp number to test your bot's responses.
              </p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "ai-configuration",
    title: "AI System Configuration",
    icon: <Terminal className="h-5 w-5 text-primary" />,
    description: "Learn how to customize the AI system prompt and behavior",
    content: (
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Customizing Your Bot's AI</h3>
        <p>The AI system prompt is a set of instructions that guide how your bot responds to users. Here's how to configure it effectively:</p>
        
        <div className="space-y-4 mt-4">
          <h4 className="font-medium">System Prompt Best Practices</h4>
          <ul className="list-disc pl-6 space-y-2 text-sm">
            <li>
              <strong>Be specific about your bot's role and purpose</strong>
              <p className="text-muted-foreground mt-1">Example: "You are a customer service assistant for [Company Name], specializing in handling product inquiries and troubleshooting."</p>
            </li>
            <li>
              <strong>Define the tone and style</strong>
              <p className="text-muted-foreground mt-1">Example: "Respond in a friendly, professional manner. Use concise language and avoid technical jargon."</p>
            </li>
            <li>
              <strong>Specify available information sources</strong>
              <p className="text-muted-foreground mt-1">Example: "You have access to product documentation, pricing information, and common troubleshooting steps."</p>
            </li>
            <li>
              <strong>Set boundaries</strong>
              <p className="text-muted-foreground mt-1">Example: "Do not provide technical support beyond what's in the documentation. Refer complex issues to human agents."</p>
            </li>
          </ul>
          
          <div className="bg-muted p-4 rounded-md mt-4">
            <h5 className="font-medium mb-2">Sample System Prompt Template</h5>
            <pre className="text-xs whitespace-pre-wrap bg-background p-3 rounded border">
              {`You are a WhatsApp assistant for [Your Company].

Role: [Define the bot's specific role]

Knowledge: You have access to information about [list topics the bot should know about]

Tone: [Specify the desired tone - professional, friendly, formal, etc.]

Response format: Keep responses concise and under 200 words when possible.

Limitations: [List what the bot should NOT do]

When you don't know something: Politely explain you don't have that information and offer to connect the user with a human if needed.`}
            </pre>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2 gap-1"
              onClick={() => {
                navigator.clipboard.writeText(document.querySelector('pre')?.textContent || '');
                toast.success("Template copied to clipboard");
              }}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Template
            </Button>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "manage-knowledge",
    title: "Managing Knowledge Base",
    icon: <BookOpen className="h-5 w-5 text-primary" />,
    description: "Learn how to organize and optimize your bot's knowledge",
    content: (
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Optimizing Your Bot's Knowledge</h3>
        <p>Your bot's performance depends greatly on the quality of information in its knowledge base. Here's how to optimize it:</p>
        
        <div className="space-y-4 mt-4">
          <h4 className="font-medium">Document Preparation Tips</h4>
          <ul className="list-disc pl-6 space-y-2 text-sm">
            <li>
              <strong>Use clear, structured documents</strong>
              <p className="text-muted-foreground mt-1">Well-organized documents with headings, lists, and concise paragraphs work best.</p>
            </li>
            <li>
              <strong>Break down large documents</strong>
              <p className="text-muted-foreground mt-1">Split extensive documents into smaller, topic-focused files for better retrieval.</p>
            </li>
            <li>
              <strong>Include relevant keywords</strong>
              <p className="text-muted-foreground mt-1">Make sure important terms and phrases appear in your documents.</p>
            </li>
            <li>
              <strong>Update regularly</strong>
              <p className="text-muted-foreground mt-1">Keep your knowledge base current by replacing outdated documents.</p>
            </li>
          </ul>
          
          <h4 className="font-medium mt-6">Document Types and Their Uses</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <Card className="bg-background">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">PDF Documents</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Best for manuals, reports, and formal documentation with complex formatting.
              </CardContent>
            </Card>
            
            <Card className="bg-background">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Text Files (TXT)</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Ideal for simple, structured information without complex formatting.
              </CardContent>
            </Card>
            
            <Card className="bg-background">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Word Documents (DOCX)</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Good for content that combines text, tables, and basic formatting.
              </CardContent>
            </Card>
            
            <Card className="bg-background">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">CSV Spreadsheets</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Perfect for tabular data like product lists, pricing, or specifications.
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    ),
  },
];

const faqs = [
  {
    question: "How do I connect my WhatsApp account to the bot?",
    answer: "Go to the Dashboard page and click 'Start Bot'. When the QR code appears, open WhatsApp on your phone, tap Settings > Linked Devices > Link a Device, and scan the QR code. Your WhatsApp will connect to the bot within a few seconds."
  },
  {
    question: "Can multiple people use the same WhatsApp bot?",
    answer: "Yes, once your bot is connected to a WhatsApp account, it can respond to messages from any number of users who message that account. However, only one WhatsApp account can be connected to your bot at a time."
  },
  {
    question: "What happens if my internet connection drops?",
    answer: "If your internet connection is interrupted, the bot will temporarily stop responding. When the connection is restored, the bot should automatically reconnect. If it doesn't, you may need to restart the bot from the Dashboard page."
  },
  {
    question: "How do I customize the bot's responses?",
    answer: "Go to the Settings page, then to the 'AI Configuration' tab. Here you can modify the system prompt, which controls how the bot responds. You can also upload documents to the Knowledge Base to give the bot specific information to reference."
  },
  {
    question: "Is there a limit to how many messages the bot can handle?",
    answer: "The bot can handle a high volume of messages, but there may be rate limits depending on your plan. Check the Analytics page to monitor your usage and ensure you're within your limits."
  },
  {
    question: "How do I stop the bot temporarily?",
    answer: "Go to the Dashboard page and click the 'Stop Bot' button. This will disconnect the bot from WhatsApp until you restart it."
  },
  {
    question: "Can I export chat history or analytics data?",
    answer: "Currently, you can view chat history and analytics in the dashboard but cannot export them. We're working on adding export functionality in a future update."
  },
  {
    question: "Why isn't my bot responding to some messages?",
    answer: "This could happen for several reasons: 1) The message might contain content the bot isn't configured to understand, 2) There might be a connection issue, 3) The message might be filtered by moderation rules. Check the Messages page to see if the message was received, and review your bot's configuration."
  },
];

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGuide, setSelectedGuide] = useState(guides[0]);
  
  // Filter FAQ items based on search query
  const filteredFAQ = faqs.filter(item => 
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  return (
    <div className="space-y-6 p-6 pb-16">
      <div className="space-y-0.5">
        <h2 className="text-3xl font-bold tracking-tight">Help Center</h2>
        <p className="text-muted-foreground">
          Find guides, FAQs, and resources to help you use your WhatsApp bot effectively.
        </p>
      </div>
      
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent rounded-2xl blur-3xl opacity-50 -z-10"></div>
        <Tabs defaultValue="guides" className="w-full">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <TabsList className="bg-background/30 backdrop-blur-md border border-white/10">
              <TabsTrigger value="guides" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <BookOpen className="h-4 w-4 mr-2" />
                Guides
              </TabsTrigger>
              <TabsTrigger value="faq" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <HelpCircle className="h-4 w-4 mr-2" />
                FAQ
              </TabsTrigger>
              <TabsTrigger value="support" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <LifeBuoy className="h-4 w-4 mr-2" />
                Support
              </TabsTrigger>
            </TabsList>
            
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search for help..."
                className="pl-9 bg-background/30 backdrop-blur-md border-white/10 focus-visible:ring-primary"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          
          <TabsContent value="guides" className="mt-0">
            <div className="grid gap-6 md:grid-cols-5">
              {/* Guides navigation sidebar */}
              <Card className="col-span-1 border border-white/10 bg-white/5 backdrop-blur-md overflow-hidden">
                <div className="md:border-b md:border-white/10 p-4">
                  <h3 className="font-medium">Guides</h3>
                </div>
                <div className="p-2">
                  {guides.map((guide) => (
                    <button
                      key={guide.id}
                      onClick={() => setSelectedGuide(guide)}
                      className={`flex items-center gap-2 w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        selectedGuide.id === guide.id
                          ? "bg-primary/10 text-primary shadow-sm"
                          : "text-foreground/70 hover:bg-white/5"
                      }`}
                    >
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10">
                        {guide.icon}
                      </div>
                      <div className="font-medium">
                        {guide.title}
                      </div>
                    </button>
                  ))}
                </div>
              </Card>
              
              {/* Selected guide content */}
              <Card className="col-span-4 border border-white/10 bg-white/5 backdrop-blur-md">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                      {selectedGuide.icon}
                    </div>
                    <div>
                      <CardTitle>{selectedGuide.title}</CardTitle>
                      <CardDescription>{selectedGuide.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="prose prose-invert max-w-none">
                  {selectedGuide.content}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="faq" className="mt-0">
            <Card className="border border-white/10 bg-white/5 backdrop-blur-md">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                    <HelpCircle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Frequently Asked Questions</CardTitle>
                    <CardDescription>
                      Find answers to common questions about using your WhatsApp bot.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {searchQuery && filteredFAQ.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <AlertCircle className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
                    <h3 className="text-lg font-medium mb-1">No results found</h3>
                    <p className="text-muted-foreground max-w-md">
                      We couldn't find any FAQ items matching "{searchQuery}".
                      Try a different search term or explore the guides section.
                    </p>
                  </div>
                ) : (
                  <Accordion type="single" collapsible className="w-full">
                    {filteredFAQ.map((item, index) => (
                      <AccordionItem 
                        key={index} 
                        value={`item-${index}`}
                        className="border-white/10 group"
                      >
                        <AccordionTrigger className="group-data-[state=open]:text-primary hover:text-primary hover:no-underline text-left py-4 transition-colors">
                          <span className="flex items-start gap-3">
                            <div className="rounded-full h-6 w-6 bg-background/60 flex items-center justify-center flex-shrink-0 border border-white/10 group-data-[state=open]:border-primary/30 group-data-[state=open]:bg-primary/10 transition-colors">
                              <Info className="h-3.5 w-3.5 text-primary" />
                            </div>
                            <span>{item.question}</span>
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="text-muted-foreground">
                          <div className="pl-9">{item.answer}</div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="support" className="mt-0">
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="border border-white/10 bg-white/5 backdrop-blur-md">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                      <MessageSquare className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle>Contact Support</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="mb-4">Get help from our support team if you can't find answers in the guides or FAQ.</p>
                  <div className="space-y-4">
                    <div className="flex flex-col space-y-1.5">
                      <label htmlFor="name" className="text-sm font-medium text-foreground/70">Name</label>
                      <Input 
                        id="name" 
                        placeholder="Your name" 
                        className="bg-background/30 backdrop-blur-md border-white/10 focus-visible:ring-primary"
                      />
                    </div>
                    <div className="flex flex-col space-y-1.5">
                      <label htmlFor="email" className="text-sm font-medium text-foreground/70">Email</label>
                      <Input 
                        id="email" 
                        placeholder="Your email" 
                        type="email" 
                        className="bg-background/30 backdrop-blur-md border-white/10 focus-visible:ring-primary"
                      />
                    </div>
                    <div className="flex flex-col space-y-1.5">
                      <label htmlFor="message" className="text-sm font-medium text-foreground/70">Message</label>
                      <textarea 
                        id="message" 
                        rows={4} 
                        placeholder="Describe your issue" 
                        className="flex min-h-[80px] w-full rounded-md border border-white/10 bg-background/30 backdrop-blur-md px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                      />
                    </div>
                    <Button className="w-full gap-2">
                      <LifeBuoy className="h-4 w-4" />
                      Submit Support Request
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border border-white/10 bg-white/5 backdrop-blur-md">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                      <ExternalLink className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle>Resources</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <a 
                      href="#" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
                    >
                      <div className="h-9 w-9 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <BookOpen className="h-5 w-5 text-blue-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Documentation</h3>
                        <p className="text-sm text-muted-foreground">Comprehensive guides and API references</p>
                      </div>
                    </a>
                    
                    <a 
                      href="#" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
                    >
                      <div className="h-9 w-9 rounded-full bg-purple-500/10 flex items-center justify-center">
                        <MessageSquare className="h-5 w-5 text-purple-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Community Forum</h3>
                        <p className="text-sm text-muted-foreground">Join discussions with other users</p>
                      </div>
                    </a>
                    
                    <a 
                      href="#" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
                    >
                      <div className="h-9 w-9 rounded-full bg-amber-500/10 flex items-center justify-center">
                        <Terminal className="h-5 w-5 text-amber-500" />
                      </div>
                      <div>
                        <h3 className="font-medium">Developer API</h3>
                        <p className="text-sm text-muted-foreground">Integrate with your own applications</p>
                      </div>
                    </a>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
} 