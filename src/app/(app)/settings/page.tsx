
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Moon, Sun } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { currencies } from "@/lib/currencies";

export type AppSettings = {
  appName: string;
  logoUrl: string;
  faviconUrl: string;
  currency: string;
};

export default function SettingsPage() {
  const { setTheme, theme } = useTheme();
  const { toast } = useToast();
  const [settings, setSettings] = useState<AppSettings>({
    appName: "SalesFlow",
    logoUrl: "",
    faviconUrl: "",
    currency: "USD",
  });
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchSettings = async () => {
      const docRef = doc(db, "settings", "app");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setSettings(docSnap.data() as AppSettings);
      }
    };
    fetchSettings();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleCurrencyChange = (value: string) => {
    setSettings((prev) => ({ ...prev, currency: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, "settings", "app"), settings);
      toast({
        title: "Success",
        description: "Settings saved successfully.",
      });
      // Force a reload to apply new favicon if it changed
      if (document.querySelector<HTMLLinkElement>("link[rel='icon']")?.href !== settings.faviconUrl) {
        window.location.reload();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings.",
        variant: "destructive",
      });
    }
    setLoading(false);
  };
  
  if (!mounted) {
    return null;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 font-headline">Settings</h1>
      <div className="grid gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              Customize the look and feel of your application.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="theme">Theme</Label>
              <div className="flex items-center gap-2">
                <Button variant={theme === 'light' ? 'default' : 'outline'} size="icon" onClick={() => setTheme('light')}>
                  <Sun className="h-5 w-5" />
                </Button>
                 <Button variant={theme === 'dark' ? 'default' : 'outline'} size="icon" onClick={() => setTheme('dark')}>
                  <Moon className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Branding &amp; Localization</CardTitle>
            <CardDescription>
              Manage your application's branding and currency.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="appName">Application Name</Label>
              <Input
                id="appName"
                name="appName"
                value={settings.appName}
                onChange={handleInputChange}
                placeholder="e.g., SalesFlow"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="logoUrl">Logo URL</Label>
              <Input
                id="logoUrl"
                name="logoUrl"
                value={settings.logoUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/logo.png"
              />
               <p className="text-sm text-muted-foreground">
                Your logo will be displayed in the sidebar. Recommended size: 32x32 pixels.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="faviconUrl">Favicon URL</Label>
              <Input
                id="faviconUrl"
                name="faviconUrl"
                value={settings.faviconUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/favicon.ico"
              />
              <p className="text-sm text-muted-foreground">
                The icon that appears in the browser tab.
              </p>
            </div>
             <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select value={settings.currency} onValueChange={handleCurrencyChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((currency) => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.name} ({currency.symbol})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                 <p className="text-sm text-muted-foreground">
                  Choose the currency to be used across the application.
                </p>
              </div>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? "Saving..." : "Save Settings"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
