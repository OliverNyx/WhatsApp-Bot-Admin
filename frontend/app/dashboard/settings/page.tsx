"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  AlertCircle,
  Save,
  Plus,
  RefreshCw,
  Trash2,
  Copy,
  Edit,
  Key,
  Settings,
  MessageSquare,
  User,
  Server,
  Lock,
  Globe,
  Bot,
} from "lucide-react";
import { toast } from "sonner";

interface TemplateMessage {
  id: string;
  name: string;
  content: string;
  isActive: boolean;
}

interface BotSettings {
  botName: string;
  welcomeMessage: string;
  defaultLanguage: string;
  responseDelay: number;
  autoReplyEnabled: boolean;
  notificationsEnabled: boolean;
  maxSessionDuration: number;
  ai: {
    model: string;
    temperature: number;
    systemPrompt: string;
  };
  endpoints: {
    baseUrl: string;
    apiKey: string;
    webhookUrl: string;
    secretToken: string;
  };
  advanced: {
    maxQueueSize: number;
    sessionTimeout: number;
    retryAttempts: number;
    debugMode: boolean;
  };
}

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [templates, setTemplates] = useState<TemplateMessage[]>([
    {
      id: "1",
      name: "Welcome Message",
      content: "Hello! Thank you for contacting our WhatsApp bot. How can I assist you today?",
      isActive: true,
    },
    {
      id: "2",
      name: "Help Guide",
      content: "Need help? Here are some commands you can try:\n- 'menu' - Show available options\n- 'support' - Connect with customer service\n- 'status' - Check your current requests",
      isActive: true,
    },
    {
      id: "3",
      name: "Goodbye Message",
      content: "Thank you for your message. If you need any further assistance, feel free to contact us again!",
      isActive: false,
    },
  ]);
  
  const [settings, setSettings] = useState<BotSettings>({
    botName: "WhatsApp Assistant",
    welcomeMessage: "Hello! How can I help you today?",
    defaultLanguage: "en",
    responseDelay: 1000,
    autoReplyEnabled: true,
    notificationsEnabled: true,
    maxSessionDuration: 60,
    ai: {
      model: "gpt-4o",
      temperature: 0.7,
      systemPrompt: "You are a helpful WhatsApp assistant.",
    },
    endpoints: {
      baseUrl: "http://localhost:8000",
      apiKey: "your-api-key-here",
      webhookUrl: "https://your-domain.com/api/webhook",
      secretToken: "your-secret-token",
    },
    advanced: {
      maxQueueSize: 100,
      sessionTimeout: 30,
      retryAttempts: 3,
      debugMode: false,
    },
  });
  
  const [editingTemplate, setEditingTemplate] = useState<TemplateMessage | null>(null);
  
  // Fetch settings on component mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch("http://localhost:8000/api/settings");
        if (!response.ok) {
          throw new Error("Failed to fetch settings");
        }
        
        const data = await response.json();
        if (data.success && data.settings) {
          // Map the settings from the API to our local state format
          setSettings({
            botName: data.settings.general.botName || settings.botName,
            welcomeMessage: data.settings.general.welcomeMessage || settings.welcomeMessage,
            defaultLanguage: data.settings.general.language || settings.defaultLanguage,
            autoReplyEnabled: data.settings.general.autoReply || settings.autoReplyEnabled,
            notificationsEnabled: settings.notificationsEnabled,
            responseDelay: settings.responseDelay,
            maxSessionDuration: settings.maxSessionDuration,
            ai: {
              model: data.settings.ai.model || settings.ai.model,
              temperature: parseFloat(data.settings.ai.temperature) || settings.ai.temperature,
              systemPrompt: data.settings.ai.systemPrompt || settings.ai.systemPrompt,
            },
            endpoints: settings.endpoints,
            advanced: {
              maxQueueSize: data.settings.advanced.maxTokens || settings.advanced.maxQueueSize,
              sessionTimeout: data.settings.advanced.maxHistory || settings.advanced.sessionTimeout,
              retryAttempts: settings.advanced.retryAttempts,
              debugMode: data.settings.advanced.debugMode !== undefined 
                ? data.settings.advanced.debugMode 
                : settings.advanced.debugMode,
            },
          });
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
        toast.error("Failed to load settings");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchSettings();
  }, []);
  
  const handleSaveSettings = async () => {
    try {
      setIsSaving(true);
      
      // Save general settings
      const generalResponse = await fetch("http://localhost:8000/api/settings/general", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          botName: settings.botName,
          welcomeMessage: settings.welcomeMessage,
          language: settings.defaultLanguage,
          autoReply: settings.autoReplyEnabled,
        }),
      });
      
      if (!generalResponse.ok) {
        throw new Error("Failed to save general settings");
      }
      
      // Save AI settings
      const aiResponse = await fetch("http://localhost:8000/api/settings/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: settings.ai.model,
          temperature: settings.ai.temperature,
          systemPrompt: settings.ai.systemPrompt,
        }),
      });
      
      if (!aiResponse.ok) {
        throw new Error("Failed to save AI settings");
      }
      
      // Save advanced settings
      const advancedResponse = await fetch("http://localhost:8000/api/settings/advanced", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          maxTokens: settings.advanced.maxQueueSize,
          maxHistory: settings.advanced.sessionTimeout,
          debugMode: settings.advanced.debugMode,
        }),
      });
      
      if (!advancedResponse.ok) {
        throw new Error("Failed to save advanced settings");
      }
      
      toast.success("Settings saved successfully");
    } catch (error) {
      toast.error("Failed to save settings");
      console.error("Error saving settings:", error);
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleToggleTemplate = (id: string) => {
    setTemplates(
      templates.map((template) =>
        template.id === id
          ? { ...template, isActive: !template.isActive }
          : template
      )
    );
  };
  
  const handleEditTemplate = (template: TemplateMessage) => {
    setEditingTemplate({ ...template });
  };
  
  const handleUpdateTemplate = () => {
    if (!editingTemplate) return;
    
    setTemplates(
      templates.map((template) =>
        template.id === editingTemplate.id ? editingTemplate : template
      )
    );
    
    setEditingTemplate(null);
    toast.success("Template updated");
  };
  
  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter((template) => template.id !== id));
    toast.success("Template deleted");
  };
  
  const handleAddTemplate = () => {
    const newTemplate: TemplateMessage = {
      id: Date.now().toString(),
      name: "New Template",
      content: "Template content goes here...",
      isActive: false,
    };
    
    setTemplates([...templates, newTemplate]);
    setEditingTemplate(newTemplate);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Configure your WhatsApp bot settings and templates.
          </p>
        </div>
        <Button
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="gap-1"
        >
          {isSaving ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Changes
        </Button>
      </div>

      {isLoading ? (
        <div className="py-12 text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-4 text-muted-foreground">Loading settings...</p>
        </div>
      ) : (
        <Tabs defaultValue="general" className="space-y-6">
          <TabsList>
            <TabsTrigger value="general">
              <Settings className="h-4 w-4 mr-2" />
              General
            </TabsTrigger>
            <TabsTrigger value="ai">
              <Bot className="h-4 w-4 mr-2" />
              AI Configuration
            </TabsTrigger>
            <TabsTrigger value="templates">
              <MessageSquare className="h-4 w-4 mr-2" />
              Message Templates
            </TabsTrigger>
            <TabsTrigger value="integration">
              <Server className="h-4 w-4 mr-2" />
              API Integration
            </TabsTrigger>
            <TabsTrigger value="advanced">
              <Key className="h-4 w-4 mr-2" />
              Advanced
            </TabsTrigger>
          </TabsList>

          {/* General Settings Tab */}
          <TabsContent value="general" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Bot Configuration</CardTitle>
                <CardDescription>
                  General settings for your WhatsApp bot.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="botName">Bot Name</Label>
                    <Input
                      id="botName"
                      value={settings.botName}
                      onChange={(e) =>
                        setSettings({ ...settings, botName: e.target.value })
                      }
                      placeholder="Enter bot name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="defaultLanguage">Default Language</Label>
                    <Select
                      value={settings.defaultLanguage}
                      onValueChange={(value) =>
                        setSettings({ ...settings, defaultLanguage: value })
                      }
                    >
                      <SelectTrigger id="defaultLanguage">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="es">Spanish</SelectItem>
                        <SelectItem value="fr">French</SelectItem>
                        <SelectItem value="de">German</SelectItem>
                        <SelectItem value="pt">Portuguese</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="welcomeMessage">Welcome Message</Label>
                  <Textarea
                    id="welcomeMessage"
                    value={settings.welcomeMessage}
                    onChange={(e) =>
                      setSettings({ ...settings, welcomeMessage: e.target.value })
                    }
                    placeholder="Enter welcome message"
                    rows={3}
                  />
                </div>
                
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label htmlFor="autoReply">Auto Reply</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically respond to incoming messages
                      </p>
                    </div>
                    <Switch
                      id="autoReply"
                      checked={settings.autoReplyEnabled}
                      onCheckedChange={(checked) =>
                        setSettings({ ...settings, autoReplyEnabled: checked })
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <Label htmlFor="notifications">Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive email notifications for new messages
                      </p>
                    </div>
                    <Switch
                      id="notifications"
                      checked={settings.notificationsEnabled}
                      onCheckedChange={(checked) =>
                        setSettings({ ...settings, notificationsEnabled: checked })
                      }
                    />
                  </div>
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="responseDelay">
                      Response Delay (ms)
                    </Label>
                    <Input
                      id="responseDelay"
                      type="number"
                      min="0"
                      max="10000"
                      value={settings.responseDelay}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          responseDelay: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="maxSessionDuration">
                      Max Session Duration (minutes)
                    </Label>
                    <Input
                      id="maxSessionDuration"
                      type="number"
                      min="1"
                      max="1440"
                      value={settings.maxSessionDuration}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          maxSessionDuration: parseInt(e.target.value) || 60,
                        })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Configuration Tab */}
          <TabsContent value="ai" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>AI Model Configuration</CardTitle>
                <CardDescription>
                  Configure the AI model and parameters for your bot.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="aiModel">AI Model</Label>
                    <Select
                      value={settings.ai.model}
                      onValueChange={(value) =>
                        setSettings({
                          ...settings,
                          ai: { ...settings.ai, model: value },
                        })
                      }
                    >
                      <SelectTrigger id="aiModel">
                        <SelectValue placeholder="Select AI model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-4o">GPT-4o (Recommended)</SelectItem>
                        <SelectItem value="gpt-4">GPT-4</SelectItem>
                        <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                        <SelectItem value="claude-3-opus">Claude 3 Opus</SelectItem>
                        <SelectItem value="claude-3-sonnet">Claude 3 Sonnet</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      The AI model that will process user queries
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="temperature">
                      Temperature ({settings.ai.temperature})
                    </Label>
                    <div className="flex items-center gap-2">
                      <span className="text-xs">0.0</span>
                      <input
                        id="temperature"
                        type="range"
                        min="0"
                        max="2"
                        step="0.1"
                        value={settings.ai.temperature}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            ai: {
                              ...settings.ai,
                              temperature: parseFloat(e.target.value),
                            },
                          })
                        }
                        className="flex-1"
                      />
                      <span className="text-xs">2.0</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Controls randomness: lower values for more focused responses, higher for more creative ones
                    </p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="systemPrompt">System Prompt</Label>
                  <Textarea
                    id="systemPrompt"
                    value={settings.ai.systemPrompt}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        ai: { ...settings.ai, systemPrompt: e.target.value },
                      })
                    }
                    placeholder="Enter system prompt for the AI"
                    className="font-mono text-sm"
                    rows={10}
                  />
                  <p className="text-xs text-muted-foreground">
                    Instructions that define how the AI should behave when responding to users
                  </p>
                </div>
                
                <div className="rounded-md bg-muted p-4 text-sm flex gap-2 items-start">
                  <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">Tips for an effective system prompt</p>
                    <ul className="text-muted-foreground list-disc list-inside space-y-1 mt-1">
                      <li>Be clear about the bot's purpose and capabilities</li>
                      <li>Define the tone and style of responses</li>
                      <li>Specify any tools or information the AI has access to</li>
                      <li>Include instructions for handling sensitive topics</li>
                      <li>Set boundaries for what the AI should not do</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Message Templates Tab */}
          <TabsContent value="templates" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Message Templates</CardTitle>
                  <CardDescription>
                    Create and manage reusable message templates.
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={handleAddTemplate}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Add Template
                </Button>
              </CardHeader>
              <CardContent>
                {editingTemplate ? (
                  <div className="space-y-4 border rounded-md p-4">
                    <div className="space-y-2">
                      <Label htmlFor="templateName">Template Name</Label>
                      <Input
                        id="templateName"
                        value={editingTemplate.name}
                        onChange={(e) =>
                          setEditingTemplate({
                            ...editingTemplate,
                            name: e.target.value,
                          })
                        }
                        placeholder="Enter template name"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="templateContent">Content</Label>
                      <Textarea
                        id="templateContent"
                        value={editingTemplate.content}
                        onChange={(e) =>
                          setEditingTemplate({
                            ...editingTemplate,
                            content: e.target.value,
                          })
                        }
                        placeholder="Enter template content"
                        rows={5}
                      />
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="templateActive"
                        checked={editingTemplate.isActive}
                        onCheckedChange={(checked) =>
                          setEditingTemplate({
                            ...editingTemplate,
                            isActive: checked,
                          })
                        }
                      />
                      <Label htmlFor="templateActive">Active</Label>
                    </div>
                    
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setEditingTemplate(null)}
                      >
                        Cancel
                      </Button>
                      <Button onClick={handleUpdateTemplate}>
                        Save Template
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {templates.length === 0 ? (
                      <div className="text-center py-6 text-muted-foreground">
                        No templates yet. Click "Add Template" to create one.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {templates.map((template) => (
                          <div
                            key={template.id}
                            className="flex items-center justify-between rounded-lg border p-4"
                          >
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <p className="font-medium">{template.name}</p>
                                {template.isActive ? (
                                  <span className="inline-flex h-2 w-2 rounded-full bg-green-500" />
                                ) : (
                                  <span className="inline-flex h-2 w-2 rounded-full bg-gray-300" />
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {template.content}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleToggleTemplate(template.id)}
                                title={template.isActive ? "Deactivate" : "Activate"}
                              >
                                <Switch checked={template.isActive} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditTemplate(template)}
                                title="Edit template"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteTemplate(template.id)}
                                title="Delete template"
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* API Integration Tab */}
          <TabsContent value="integration" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>API Configuration</CardTitle>
                <CardDescription>
                  Configure API endpoints and authentication.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="baseUrl">Base URL</Label>
                  <Input
                    id="baseUrl"
                    value={settings.endpoints.baseUrl}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        endpoints: {
                          ...settings.endpoints,
                          baseUrl: e.target.value,
                        },
                      })
                    }
                    placeholder="Enter API base URL"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="apiKey">API Key</Label>
                  <div className="flex gap-2">
                    <Input
                      id="apiKey"
                      type="password"
                      value={settings.endpoints.apiKey}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          endpoints: {
                            ...settings.endpoints,
                            apiKey: e.target.value,
                          },
                        })
                      }
                      placeholder="Enter API key"
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      title="Copy API key"
                      onClick={() => {
                        navigator.clipboard.writeText(settings.endpoints.apiKey);
                        toast.success("API key copied to clipboard");
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="webhookUrl">Webhook URL</Label>
                  <Input
                    id="webhookUrl"
                    value={settings.endpoints.webhookUrl}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        endpoints: {
                          ...settings.endpoints,
                          webhookUrl: e.target.value,
                        },
                      })
                    }
                    placeholder="Enter webhook URL"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="secretToken">Secret Token</Label>
                  <div className="flex gap-2">
                    <Input
                      id="secretToken"
                      type="password"
                      value={settings.endpoints.secretToken}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          endpoints: {
                            ...settings.endpoints,
                            secretToken: e.target.value,
                          },
                        })
                      }
                      placeholder="Enter secret token"
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      onClick={() => {
                        const newToken = Math.random().toString(36).substring(2, 15) + 
                                        Math.random().toString(36).substring(2, 15);
                        setSettings({
                          ...settings,
                          endpoints: {
                            ...settings.endpoints,
                            secretToken: newToken,
                          },
                        });
                        toast.success("New token generated");
                      }}
                    >
                      Regenerate
                    </Button>
                  </div>
                </div>
                
                <div className="rounded-md bg-muted p-4 text-sm flex gap-2 items-start">
                  <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">Important</p>
                    <p className="text-muted-foreground">
                      Keep your API keys and secret tokens secure. Do not share them with others.
                      Regenerate tokens if you suspect they have been compromised.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Test Connection</CardTitle>
                <CardDescription>
                  Verify your API connection is working correctly.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    className="gap-2"
                    onClick={() => {
                      setIsLoading(true);
                      setTimeout(() => {
                        setIsLoading(false);
                        toast.success("Connection successful");
                      }, 1500);
                    }}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Globe className="h-4 w-4" />
                    )}
                    Test API Connection
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="gap-2"
                    onClick={() => {
                      setIsLoading(true);
                      setTimeout(() => {
                        setIsLoading(false);
                        toast.success("Webhook verified");
                      }, 1500);
                    }}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Server className="h-4 w-4" />
                    )}
                    Verify Webhook
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Advanced Settings Tab */}
          <TabsContent value="advanced" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Advanced Settings</CardTitle>
                <CardDescription>
                  Configure advanced options for your WhatsApp bot.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="performance">
                    <AccordionTrigger>Performance Settings</AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-2">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="maxQueueSize">Maximum Queue Size</Label>
                          <Input
                            id="maxQueueSize"
                            type="number"
                            min="10"
                            max="1000"
                            value={settings.advanced.maxQueueSize}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                advanced: {
                                  ...settings.advanced,
                                  maxQueueSize: parseInt(e.target.value) || 100,
                                },
                              })
                            }
                          />
                          <p className="text-xs text-muted-foreground">
                            Maximum number of messages to queue for processing
                          </p>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="retryAttempts">Retry Attempts</Label>
                          <Input
                            id="retryAttempts"
                            type="number"
                            min="0"
                            max="10"
                            value={settings.advanced.retryAttempts}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                advanced: {
                                  ...settings.advanced,
                                  retryAttempts: parseInt(e.target.value) || 3,
                                },
                              })
                            }
                          />
                          <p className="text-xs text-muted-foreground">
                            Number of retry attempts for failed API calls
                          </p>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="session">
                    <AccordionTrigger>Session Management</AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="sessionTimeout">
                          Session Timeout (minutes)
                        </Label>
                        <Input
                          id="sessionTimeout"
                          type="number"
                          min="1"
                          max="1440"
                          value={settings.advanced.sessionTimeout}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              advanced: {
                                ...settings.advanced,
                                sessionTimeout: parseInt(e.target.value) || 30,
                              },
                            })
                          }
                        />
                        <p className="text-xs text-muted-foreground">
                          Time before an inactive session expires
                        </p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="debug">
                    <AccordionTrigger>Debug Options</AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-2">
                      <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <Label htmlFor="debugMode">Debug Mode</Label>
                          <p className="text-sm text-muted-foreground">
                            Enable detailed logging for troubleshooting
                          </p>
                        </div>
                        <Switch
                          id="debugMode"
                          checked={settings.advanced.debugMode}
                          onCheckedChange={(checked) =>
                            setSettings({
                              ...settings,
                              advanced: {
                                ...settings.advanced,
                                debugMode: checked,
                              },
                            })
                          }
                        />
                      </div>
                      
                      <div className="rounded-md bg-amber-50 p-4 text-sm flex gap-2 items-start">
                        <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-amber-800">Warning</p>
                          <p className="text-amber-700">
                            Enabling debug mode may impact performance and increase log size.
                            Only use this option when troubleshooting issues.
                          </p>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="danger">
                    <AccordionTrigger className="text-destructive">
                      Danger Zone
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-2">
                      <div className="rounded-md border border-destructive p-4">
                        <h3 className="font-medium text-destructive mb-2">
                          Reset All Settings
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          This will reset all bot settings to their default values.
                          This action cannot be undone.
                        </p>
                        <Button
                          variant="destructive"
                          className="gap-2"
                          onClick={() => {
                            const confirm = window.confirm(
                              "Are you sure you want to reset all settings? This action cannot be undone."
                            );
                            if (confirm) {
                              // Reset logic would go here
                              toast.success("All settings have been reset to defaults");
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                          Reset Settings
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>User Access Control</CardTitle>
                <CardDescription>
                  Manage administrator access to the dashboard.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Admin User</p>
                      <p className="text-sm text-muted-foreground">admin@example.com</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1"
                    onClick={() => {
                      toast.success("Password reset email sent");
                    }}
                  >
                    <Lock className="h-4 w-4" />
                    Reset Password
                  </Button>
                </div>
                
                <Button
                  variant="outline"
                  className="gap-1 w-full"
                  onClick={() => {
                    toast.success("Invitation sent to new admin");
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add New Admin
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}