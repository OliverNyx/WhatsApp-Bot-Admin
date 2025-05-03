"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from "@/components/ui/card";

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
  Save,
  RefreshCw,
  Settings,
  User,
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
  defaultLanguage: string;
  responseDelay: number;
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
 
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const [settings, setSettings] = useState<BotSettings>({
    botName: "WhatsApp Assistant",
    defaultLanguage: "en",
    responseDelay: 1000,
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
  
  
  
  // Fetch settings on component mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch(`${apiUrl}/api/settings`);
        if (!response.ok) {
          throw new Error("Failed to fetch settings");
        }
        
        const data = await response.json();
        if (data.success && data.settings) {
          // Map the settings from the API to our local state format
          setSettings({
            botName: data.settings.general.botName || settings.botName,
           
            defaultLanguage: data.settings.general.language || settings.defaultLanguage,
            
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
      
      // Prepare payload for combined settings endpoint or individual ones
      const generalPayload = {
        botName: settings.botName,
      
        language: settings.defaultLanguage,
       
      };
      
      const aiPayload = {
        model: settings.ai.model,
        temperature: settings.ai.temperature,
        systemPrompt: settings.ai.systemPrompt,
        // Add other relevant AI fields if they exist in the original form
      };
      
      // Example: Assuming separate endpoints still exist
      const generalResponse = await fetch(`${apiUrl}/api/settings/general`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(generalPayload),
      });
      
      if (!generalResponse.ok) {
        throw new Error("Failed to save general settings");
      }
      
      const aiResponse = await fetch(`${apiUrl}/api/settings/ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(aiPayload),
      });
      
      if (!aiResponse.ok) {
        throw new Error("Failed to save AI settings");
      }
      
      
      
      toast.success("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error(`Failed to save settings: ${error}`);
    } finally {
      setIsSaving(false);
    }
  };
  
  // Function to handle input changes for nested state
  const handleSettingChange = (section: keyof BotSettings, key: string, value: any) => {
    setSettings(prev => {
      if (section === 'ai' || section === 'endpoints' || section === 'advanced') {
        return {
          ...prev,
          [section]: {
            ...prev[section],
            [key]: value,
          },
        };
      } else {
        return { ...prev, [key]: value };
      }
    });
  };
  
  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading settings...</div>; // Replace with a nicer loader
  }
  
  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <div className="flex items-center space-x-2">
          <Button onClick={handleSaveSettings} disabled={isSaving}>
            {isSaving ? (
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save Changes
          </Button>
        </div>
      </div>

     
      <div className="grid grid-cols-1 gap-6">
        {/* Combined General and AI Settings Card */}
        <Card className="bg-gradient-to-br from-card via-card/90 to-background border-border/50 shadow-lg rounded-xl overflow-hidden">
          <CardHeader className="">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/20 rounded-lg">
                 <Settings className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl font-semibold text-foreground">General & AI Configuration</CardTitle>
                <CardDescription className="text-muted-foreground">Manage core bot behaviors and AI settings.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {/* General Settings Section */}
            <div className="space-y-4 border-b border-border/30 pb-6 mb-6">
              <h3 className="text-lg font-medium text-foreground flex items-center"><User className="mr-2 h-5 w-5 text-primary/80"/> General</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="botName">Bot Name</Label>
                  <Input id="botName" value={settings.botName} onChange={(e) => handleSettingChange('botName', 'botName', e.target.value)} placeholder="e.g., Customer Support Bot" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="defaultLanguage">Default Language</Label>
                  <Input id="defaultLanguage" value={settings.defaultLanguage} onChange={(e) => handleSettingChange('defaultLanguage', 'defaultLanguage', e.target.value)} placeholder="e.g., en, es, fr" />
                </div>
              </div>
              
            </div>

            {/* AI Configuration Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foreground flex items-center"><Bot className="mr-2 h-5 w-5 text-primary/80"/> AI Configuration</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-1">
                  <Label htmlFor="aiModel">AI Model</Label>
                  <Select value={settings.ai.model} onValueChange={(value) => handleSettingChange('ai', 'model', value)}>
                    <SelectTrigger id="aiModel">
                      <SelectValue placeholder="Select AI model" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                      <SelectItem value="gpt-4">GPT-4</SelectItem>
                      <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                      {/* Add other models */} 
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="aiTemperature">Temperature</Label>
                  <Input id="aiTemperature" type="number" step="0.1" min="0" max="1" value={settings.ai.temperature} onChange={(e) => handleSettingChange('ai', 'temperature', parseFloat(e.target.value))} />
                  <p className="text-xs text-muted-foreground">Controls randomness. Lower is more deterministic.</p>
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="systemPrompt">System Prompt</Label>
                <Textarea id="systemPrompt" value={settings.ai.systemPrompt} onChange={(e) => handleSettingChange('ai', 'systemPrompt', e.target.value)} placeholder="Define the AI's role and behavior" rows={4} />
              </div>
               {/* Add other AI settings fields here */}
            </div>
          </CardContent>
        </Card>

        {/* Quick Info Card Removed */}

      </div>

      

    </div>
  );
}