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
  const [selectedGuide, setSelectedGuide] = useState(guides[0].id);
  
  // Filter FAQs based on search query
  const filteredFaqs = searchQuery
    ? faqs.filter(faq => 
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : faqs;
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Help Center</h1>
          <p className="text-muted-foreground">
            Guides, FAQs, and resources to help you use your WhatsApp bot effectively.
          </p>
        </div>
      </div>

      <Tabs defaultValue="guides" className="space-y-6">
        <TabsList>
          <TabsTrigger value="guides">
            <BookOpen className="h-4 w-4 mr-2" />
            Guides
          </TabsTrigger>
          <TabsTrigger value="faq">
            <HelpCircle className="h-4 w-4 mr-2" />
            FAQ
          </TabsTrigger>
          <TabsTrigger value="troubleshooting">
            <AlertCircle className="h-4 w-4 mr-2" />
            Troubleshooting
          </TabsTrigger>
        </TabsList>
        
        {/* Guides Tab */}
        <TabsContent value="guides" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-1 space-y-4">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search guides..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="border rounded-md">
                {guides.map((guide) => (
                  <div 
                    key={guide.id}
                    className={`border-b last:border-b-0 p-3 cursor-pointer hover:bg-accent/50 ${selectedGuide === guide.id ? 'bg-accent' : ''}`}
                    onClick={() => setSelectedGuide(guide.id)}
                  >
                    <div className="flex items-center gap-3">
                      {guide.icon}
                      <div>
                        <h3 className="font-medium text-sm">{guide.title}</h3>
                        <p className="text-xs text-muted-foreground line-clamp-1">{guide.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {guides.find(g => g.id === selectedGuide)?.title}
                  </CardTitle>
                  <CardDescription>
                    {guides.find(g => g.id === selectedGuide)?.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {guides.find(g => g.id === selectedGuide)?.content}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
        
        {/* FAQ Tab */}
        <TabsContent value="faq" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle>Frequently Asked Questions</CardTitle>
                  <CardDescription>
                    Common questions and answers about using your WhatsApp bot.
                  </CardDescription>
                </div>
                <div className="relative w-full md:w-[250px]">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search FAQs..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredFaqs.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                  {filteredFaqs.map((faq, index) => (
                    <AccordionItem key={index} value={`faq-${index}`}>
                      <AccordionTrigger className="text-left">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <div className="text-center py-12">
                  <HelpCircle className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                  <h3 className="text-lg font-medium mb-1">No FAQs found</h3>
                  <p className="text-muted-foreground mb-4">
                    No questions match your search criteria.
                  </p>
                  <Button 
                    variant="outline" 
                    onClick={() => setSearchQuery("")}
                  >
                    Clear Search
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Troubleshooting Tab */}
        <TabsContent value="troubleshooting" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Common Issues & Solutions</CardTitle>
              <CardDescription>
                Troubleshooting steps for resolving common problems.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
                  <div>
                    <h3 className="font-medium">WhatsApp disconnects frequently</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      This usually happens due to network issues or multiple device connections.
                    </p>
                    <div className="bg-muted p-3 rounded-md mt-2 text-sm">
                      <p className="font-medium text-xs mb-1">Try these solutions:</p>
                      <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground">
                        <li>Ensure your server has a stable internet connection</li>
                        <li>Check that WhatsApp isn't open in multiple browsers</li>
                        <li>Restart the bot from the dashboard</li>
                        <li>Re-scan the QR code to establish a fresh connection</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Bot stops responding to messages</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      This could be due to connection issues, rate limiting, or system errors.
                    </p>
                    <div className="bg-muted p-3 rounded-md mt-2 text-sm">
                      <p className="font-medium text-xs mb-1">Try these solutions:</p>
                      <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground">
                        <li>Check the dashboard to see if the bot is running</li>
                        <li>Restart the bot service</li>
                        <li>Check for any error messages in the Messages tab</li>
                        <li>Ensure you haven't exceeded API rate limits</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Documents not being processed correctly</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Issues with document processing can affect your bot's knowledge retrieval.
                    </p>
                    <div className="bg-muted p-3 rounded-md mt-2 text-sm">
                      <p className="font-medium text-xs mb-1">Try these solutions:</p>
                      <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground">
                        <li>Check that your documents are in supported formats (PDF, TXT, DOCX, CSV)</li>
                        <li>Ensure documents aren't password-protected or encrypted</li>
                        <li>Try breaking large documents into smaller files</li>
                        <li>Convert complex documents to simpler formats (e.g., PDF to TXT)</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Bot responses are irrelevant or inaccurate</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      If your bot is providing incorrect information or unhelpful responses.
                    </p>
                    <div className="bg-muted p-3 rounded-md mt-2 text-sm">
                      <p className="font-medium text-xs mb-1">Try these solutions:</p>
                      <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground">
                        <li>Review and improve your system prompt for clarity</li>
                        <li>Add more relevant documents to your knowledge base</li>
                        <li>Adjust the AI temperature setting (lower for more consistent responses)</li>
                        <li>Check for outdated information in your knowledge base</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="rounded-md border p-4 mt-6">
                <div className="flex gap-3">
                  <LifeBuoy className="h-5 w-5 text-primary" />
                  <div>
                    <h3 className="font-medium">Still need help?</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      If you're still experiencing issues, reach out to our support team or check our documentation.
                    </p>
                    <div className="flex items-center gap-4 mt-4">
                      <Button className="gap-1">
                        <MessageSquare className="h-4 w-4" />
                        Contact Support
                      </Button>
                      <Button variant="outline" className="gap-1">
                        <ExternalLink className="h-4 w-4" />
                        Documentation
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
} 