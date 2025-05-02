"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Brush,
  Building,
  Check,
  Globe,
  ImagePlus,
  Palette,
  RefreshCw,
  Save,
  Type,
} from "lucide-react";
import { toast } from "sonner";

const FONT_OPTIONS = [
  { value: "Inter", label: "Inter (Default)" },
  { value: "Roboto", label: "Roboto" },
  { value: "Poppins", label: "Poppins" },
  { value: "Montserrat", label: "Montserrat" },
  { value: "Open Sans", label: "Open Sans" },
  { value: "Lato", label: "Lato" },
  { value: "Raleway", label: "Raleway" },
];

interface BrandingSettings {
  companyName: string;
  companyDescription: string;
  companyWebsite: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
}

export default function BrandingPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState<BrandingSettings>({
    companyName: "Your Company",
    companyDescription: "Your company description here...",
    companyWebsite: "https://yourcompany.com",
    primaryColor: "#10b981",
    secondaryColor: "#064e3b",
    fontFamily: "Inter",
  });
  
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;   
  // Preview state
  const [previewLogo, setPreviewLogo] = useState<string | null>(null);
  
  // Fetch branding settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch(`${apiUrl}/api/settings`);
        if (!response.ok) {
          throw new Error("Failed to fetch settings");
        }
        
        const data = await response.json();
        if (data.success && data.settings && data.settings.branding) {
          setSettings({
            companyName: data.settings.branding.companyName || settings.companyName,
            companyDescription: data.settings.branding.companyDescription || settings.companyDescription,
            companyWebsite: data.settings.branding.companyWebsite || settings.companyWebsite,
            primaryColor: data.settings.branding.primaryColor || settings.primaryColor,
            secondaryColor: data.settings.branding.secondaryColor || settings.secondaryColor,
            fontFamily: data.settings.branding.fontFamily || settings.fontFamily,
          });
        }
      } catch (error) {
        console.error("Error fetching branding settings:", error);
        toast.error("Failed to load branding settings");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchSettings();
  }, []);
  
  // Save branding settings
  const handleSaveSettings = async () => {
    try {
      setIsSaving(true);
      
      const response = await fetch(`${apiUrl}/api/branding/company-info`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });
      
      if (!response.ok) {
        throw new Error("Failed to save branding settings");
      }
      
      toast.success("Branding settings saved successfully");
    } catch (error) {
      console.error("Error saving branding settings:", error);
      toast.error("Failed to save branding settings");
    } finally {
      setIsSaving(false);
    }
  };
  
  // Handle logo file selection
  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewLogo(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      
      // Here you'd typically upload the logo to your server
      // For now, we'll just show a preview and a toast message
      toast.success("Logo selected for preview. Save to apply changes.");
    }
  };
  
  // Create color preview style
  const getColorPreviewStyle = (color: string) => ({
    backgroundColor: color,
    width: "100%",
    height: "40px",
    borderRadius: "0.375rem",
    border: "1px solid rgba(0,0,0,0.1)",
    marginTop: "0.5rem",
  });
  
  // Preview card with branded styles
  const BrandPreview = () => (
    <div 
      className="p-6 rounded-md shadow-sm"
      style={{ 
        fontFamily: settings.fontFamily, 
        borderTop: `4px solid ${settings.primaryColor}`,
        background: `linear-gradient(to right, white, ${settings.secondaryColor}05)`,
      }}
    >
      <div className="flex items-center gap-3 mb-4">
        {previewLogo ? (
          <img 
            src={previewLogo} 
            alt="Logo Preview" 
            className="w-10 h-10 object-contain" 
          />
        ) : (
          <div 
            className="w-10 h-10 rounded-md flex items-center justify-center" 
            style={{ backgroundColor: settings.primaryColor }}
          >
            <span className="text-white font-bold">
              {settings.companyName.charAt(0)}
            </span>
          </div>
        )}
        <div>
          <h3 className="font-bold" style={{ color: settings.primaryColor }}>
            {settings.companyName}
          </h3>
          <p className="text-sm text-muted-foreground">
            {settings.companyWebsite.replace(/^https?:\/\//, '')}
          </p>
        </div>
      </div>
      
      <div 
        className="p-3 rounded-md mb-4" 
        style={{ backgroundColor: `${settings.primaryColor}10` }}
      >
        <p className="text-sm">
          {settings.companyDescription}
        </p>
      </div>
      
      <div className="flex gap-2">
        <Button 
          size="sm" 
          style={{ 
            backgroundColor: settings.primaryColor,
            borderColor: settings.primaryColor,
          }}
        >
          Primary Button
        </Button>
        <Button 
          size="sm" 
          variant="outline"
          style={{ 
            color: settings.secondaryColor,
            borderColor: settings.secondaryColor,
          }}
        >
          Secondary Button
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Branding</h1>
          <p className="text-muted-foreground">
            Customize your company branding and visual identity.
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
          <p className="mt-4 text-muted-foreground">Loading branding settings...</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-6">
            <Tabs defaultValue="company" className="space-y-4">
              <TabsList className="grid grid-cols-3">
                <TabsTrigger value="company">
                  <Building className="h-4 w-4 mr-2" />
                  Company
                </TabsTrigger>
                <TabsTrigger value="colors">
                  <Palette className="h-4 w-4 mr-2" />
                  Colors
                </TabsTrigger>
                <TabsTrigger value="typography">
                  <Type className="h-4 w-4 mr-2" />
                  Typography
                </TabsTrigger>
              </TabsList>
            
              <TabsContent value="company" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Company Information</CardTitle>
                    <CardDescription>
                      Update your company details for the WhatsApp bot dashboard.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input
                        id="companyName"
                        value={settings.companyName}
                        onChange={(e) =>
                          setSettings({ ...settings, companyName: e.target.value })
                        }
                        placeholder="Enter your company name"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="companyWebsite">Website</Label>
                      <Input
                        id="companyWebsite"
                        value={settings.companyWebsite}
                        onChange={(e) =>
                          setSettings({ ...settings, companyWebsite: e.target.value })
                        }
                        placeholder="https://yourcompany.com"
                        type="url"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="companyDescription">Description</Label>
                      <Textarea
                        id="companyDescription"
                        value={settings.companyDescription}
                        onChange={(e) =>
                          setSettings({ ...settings, companyDescription: e.target.value })
                        }
                        placeholder="Briefly describe your company or bot purpose"
                        rows={3}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="logoUpload">Logo (Optional)</Label>
                      <div className="flex items-center gap-4">
                        {previewLogo && (
                          <div className="w-10 h-10 border rounded flex items-center justify-center overflow-hidden">
                            <img 
                              src={previewLogo} 
                              alt="Logo Preview" 
                              className="max-w-full max-h-full object-contain" 
                            />
                          </div>
                        )}
                        <Label
                          htmlFor="logoUpload"
                          className="cursor-pointer flex-1 flex items-center justify-center border rounded-md p-3 text-sm text-muted-foreground hover:bg-muted transition-colors"
                        >
                          <ImagePlus className="h-4 w-4 mr-2" />
                          {previewLogo ? "Change Logo" : "Upload Logo"}
                          <Input
                            id="logoUpload"
                            type="file"
                            accept="image/png,image/jpeg,image/svg+xml"
                            className="hidden"
                            onChange={handleLogoChange}
                          />
                        </Label>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Recommended size: 256x256px. SVG, PNG or JPG.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            
              <TabsContent value="colors" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Brand Colors</CardTitle>
                    <CardDescription>
                      Define your brand's color scheme for the dashboard.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="primaryColor">Primary Color</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="primaryColor"
                          type="color"
                          value={settings.primaryColor}
                          onChange={(e) =>
                            setSettings({ ...settings, primaryColor: e.target.value })
                          }
                          className="w-12 h-10 p-1"
                        />
                        <Input
                          value={settings.primaryColor}
                          onChange={(e) =>
                            setSettings({ ...settings, primaryColor: e.target.value })
                          }
                          placeholder="#10b981"
                          className="flex-1"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Used for buttons, headers, and active elements.
                      </p>
                      <div style={getColorPreviewStyle(settings.primaryColor)} />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="secondaryColor">Secondary Color</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="secondaryColor"
                          type="color"
                          value={settings.secondaryColor}
                          onChange={(e) =>
                            setSettings({ ...settings, secondaryColor: e.target.value })
                          }
                          className="w-12 h-10 p-1"
                        />
                        <Input
                          value={settings.secondaryColor}
                          onChange={(e) =>
                            setSettings({ ...settings, secondaryColor: e.target.value })
                          }
                          placeholder="#064e3b"
                          className="flex-1"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Used for accents, backgrounds, and subtle elements.
                      </p>
                      <div style={getColorPreviewStyle(settings.secondaryColor)} />
                    </div>
                    
                    <div className="rounded-md p-4 bg-muted mt-4">
                      <h4 className="text-sm font-medium mb-2 flex items-center">
                        <Brush className="h-4 w-4 mr-2" />
                        Color Palette Preview
                      </h4>
                      <div className="grid grid-cols-5 gap-2">
                        {[10, 20, 40, 60, 80].map((opacity) => (
                          <div 
                            key={`primary-${opacity}`}
                            className="h-8 rounded"
                            style={{ 
                              backgroundColor: `${settings.primaryColor}${opacity}`,
                              border: "1px solid rgba(0,0,0,0.05)" 
                            }}
                            title={`Primary ${opacity}%`}
                          />
                        ))}
                      </div>
                      <div className="grid grid-cols-5 gap-2 mt-2">
                        {[10, 20, 40, 60, 80].map((opacity) => (
                          <div 
                            key={`secondary-${opacity}`}
                            className="h-8 rounded"
                            style={{ 
                              backgroundColor: `${settings.secondaryColor}${opacity}`,
                              border: "1px solid rgba(0,0,0,0.05)" 
                            }}
                            title={`Secondary ${opacity}%`}
                          />
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="typography" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Typography</CardTitle>
                    <CardDescription>
                      Choose the typography settings for your dashboard.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fontFamily">Base Font</Label>
                      <Select
                        value={settings.fontFamily}
                        onValueChange={(value) =>
                          setSettings({ ...settings, fontFamily: value })
                        }
                      >
                        <SelectTrigger id="fontFamily">
                          <SelectValue placeholder="Select font family" />
                        </SelectTrigger>
                        <SelectContent>
                          {FONT_OPTIONS.map((font) => (
                            <SelectItem 
                              key={font.value} 
                              value={font.value}
                              style={{ fontFamily: font.value }}
                            >
                              {font.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-4 mt-6 rounded-lg border p-4">
                      <h4 className="text-sm font-medium mb-2">Preview</h4>
                      <div style={{ fontFamily: settings.fontFamily }}>
                        <h1 className="text-2xl font-bold mb-2">This is a heading</h1>
                        <h2 className="text-xl font-semibold mb-2">This is a subheading</h2>
                        <p className="mb-2">This is a paragraph with the selected font. The quick brown fox jumps over the lazy dog.</p>
                        <p className="text-sm">This is a smaller text example.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
          
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Branding Preview</CardTitle>
                <CardDescription>
                  See how your branding will appear in the dashboard.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BrandPreview />
                
                <div className="mt-6 rounded-md bg-muted p-4 text-sm flex items-start gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-muted-foreground">
                      Consistent branding helps users trust your WhatsApp bot and recognize your company identity across different channels.
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div className="rounded-md border p-3 flex items-center justify-center gap-2 bg-primary/5">
                    <Check className="h-4 w-4 text-primary" style={{ color: settings.primaryColor }} />
                    <span className="text-sm font-medium" style={{ color: settings.primaryColor }}>
                      Primary Action
                    </span>
                  </div>
                  <div className="rounded-md border p-3 flex items-center justify-center gap-2 bg-secondary/5">
                    <Check className="h-4 w-4 text-secondary" style={{ color: settings.secondaryColor }} />
                    <span className="text-sm font-medium" style={{ color: settings.secondaryColor }}>
                      Secondary Action
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
} 