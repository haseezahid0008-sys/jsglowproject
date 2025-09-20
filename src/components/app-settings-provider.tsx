
"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AppSettings } from '@/app/(app)/settings/page';

interface AppSettingsContextType {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  loading: boolean;
}

const AppSettingsContext = createContext<AppSettingsContextType | undefined>(undefined);

export function AppSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>({
    appName: 'SalesFlow',
    logoUrl: '',
    faviconUrl: '',
    currency: 'USD',
  });
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, "settings", "app");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const fetchedSettings = docSnap.data() as AppSettings;
          setSettings(fetchedSettings);
          if (fetchedSettings.faviconUrl) {
              let link = document.querySelector<HTMLLinkElement>("link[rel*='icon']");
              if (!link) {
                  link = document.createElement('link');
                  link.rel = 'icon';
                  document.getElementsByTagName('head')[0].appendChild(link);
              }
              link.href = fetchedSettings.faviconUrl;
          }
          if (fetchedSettings.appName) {
              document.title = fetchedSettings.appName;
          }
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  return (
    <AppSettingsContext.Provider value={{ settings, setSettings, loading }}>
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useAppSettings() {
  const context = useContext(AppSettingsContext);
  if (context === undefined) {
    throw new Error('useAppSettings must be used within an AppSettingsProvider');
  }
  return context;
}
