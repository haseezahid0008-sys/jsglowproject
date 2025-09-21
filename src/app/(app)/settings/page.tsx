
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Moon, Sun, UserPlus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { currencies } from "@/lib/currencies";
import { Switch } from "@/components/ui/switch";
import { useAuthState } from "react-firebase-hooks/auth";
import type { User } from "@/lib/data";


export type AppSettings = {
  appName: string;
  logoUrlLight: string;
  logoUrlDark: string;
  authLogoUrlLight: string;
  authLogoUrlDark: string;
  faviconUrl: string;
  currency: string;
  signupVisible: boolean;
};

export default function SettingsPage() {
  const { setTheme, theme } = useTheme();
  const { toast } = useToast();
  const [user, authLoading] = useAuthState(auth);
  const [role, setRole] = useState<string | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);
  const [settings, setSettings] = useState<AppSettings>({
    appName: "JS Glow",
    logoUrlLight: "",
    logoUrlDark: "",
    authLogoUrlLight: "",
    authLogoUrlDark: "",
    faviconUrl: "",
    currency: "USD",
    signupVisible: true,
  });
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchSettingsAndRole = async () => {
      // Fetch settings
      const settingsDocRef = doc(db, "settings", "app");
      const settingsSnap = await getDoc(settingsDocRef);
      if (settingsSnap.exists()) {
        // Ensure all fields are present, providing defaults if not
        const data = settingsSnap.data();
        setSettings({
            appName: "JS Glow",
            logoUrlLight: "",
            logoUrlDark: "",
            authLogoUrlLight: "",
            authLogoUrlDark: "",
            faviconUrl: "",
            currency: "USD",
            signupVisible: true,
            ...data
        });
      }

      // Fetch user role
      if (user) {
        try {
            const userDoc = await getDoc(doc(db, "users", user.uid));
            if (userDoc.exists()) {
              setRole(userDoc.data().role as User['role']);
            }
        } catch (err) {
            console.error("Error fetching user role: ", err);
        } finally {
            setRoleLoading(false);
        }
      } else if (!authLoading) {
        setRoleLoading(false);
      }
    };
    
    fetchSettingsAndRole();
  }, [user, authLoading]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleCurrencyChange = (value: string) => {
    setSettings((prev) => ({ ...prev, currency: value }));
  };
  
  const handleSwitchChange = (checked: boolean) => {
    setSettings((prev) => ({ ...prev, signupVisible: checked }));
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
  
  if (!mounted || authLoading || roleLoading) {
    return null; // or a skeleton loader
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

        {(role === 'admin' || role === 'manager') && (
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
                    placeholder="e.g., JS Glow"
                />
                </div>
                <div className="space-y-2">
                <Label htmlFor="logoUrlLight">Sidebar Logo URL (Light Mode)</Label>
                <Input
                    id="logoUrlLight"
                    name="logoUrlLight"
                    value={settings.logoUrlLight}
                    onChange={handleInputChange}
                    placeholder="https://example.com/logo-light.png"
                />
                 <p className="text-sm text-muted-foreground">
                    Your logo will be displayed in the sidebar. Recommended size: 32x32 pixels.
                </p>
                </div>
                <div className="space-y-2">
                <Label htmlFor="logoUrlDark">Sidebar Logo URL (Dark Mode)</Label>
                <Input
                    id="logoUrlDark"
                    name="logoUrlDark"
                    value={settings.logoUrlDark}
                    onChange={handleInputChange}
                    placeholder="https://example.com/logo-dark.png"
                />
                </div>
                 <div className="space-y-2">
                <Label htmlFor="authLogoUrlLight">Auth Page Logo URL (Light Mode)</Label>
                <Input
                    id="authLogoUrlLight"
                    name="authLogoUrlLight"
                    value={settings.authLogoUrlLight}
                    onChange={handleInputChange}
                    placeholder="https://example.com/auth-logo-light.png"
                />
                </div>
                 <div className="space-y-2">
                <Label htmlFor="authLogoUrlDark">Auth Page Logo URL (Dark Mode)</Label>
                <Input
                    id="authLogoUrlDark"
                    name="authLogoUrlDark"
                    value={settings.authLogoUrlDark}
                    onChange={handleInputChange}
                    placeholder="https://example.com/auth-logo-dark.png"
                />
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
        )}


        {role === 'admin' && (
           <Card>
            <CardHeader>
                <CardTitle>Security</CardTitle>
                <CardDescription>Manage application access and security settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label className="flex items-center gap-2">
                            <UserPlus />
                            Sign Up Page Visibility
                        </Label>
                        <p className="text-sm text-muted-foreground">
                            Control whether new users can create an account.
                        </p>
                    </div>
                    <Switch
                        checked={settings.signupVisible}
                        onCheckedChange={handleSwitchChange}
                    />
                </div>
                 <Button onClick={handleSave} disabled={loading}>
                    {loading ? "Saving..." : "Save Security Settings"}
                </Button>
            </CardContent>
           </Card>
        )}
      </div>
    </div>
  );
}
