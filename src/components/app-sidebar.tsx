
"use client";

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import {
  LayoutGrid,
  DollarSign,
  ShieldAlert,
  Boxes,
  Receipt,
  FileText,
  Warehouse,
  Settings,
  ClipboardList
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppSettings } from "./app-settings-provider";
import Image from "next/image";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useState, useEffect } from "react";

type UserRole = "admin" | "manager" | "cashier" | "salesman" | "worker";

const allMenuItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutGrid,
    roles: ["admin", "manager", "cashier", "salesman", "worker"],
  },
  {
    href: "/sales",
    label: "Sales Entry",
    icon: DollarSign,
    roles: ["admin", "manager", "cashier", "salesman"],
  },
  {
    href: "/sales-plans",
    label: "Sales Plans",
    icon: ClipboardList,
    roles: ["admin", "manager"],
  },
  {
    href: "/anomaly-detection",
    label: "Anomaly Detection",
    icon: ShieldAlert,
    roles: ["admin", "manager"],
  },
  {
    href: "/inventory",
    label: "Inventory",
    icon: Boxes,
    roles: ["admin", "manager", "worker"],
  },
  {
    href: "/expenses",
    label: "Expenses",
    icon: Receipt,
    roles: ["admin", "manager", "cashier"],
  },
  {
    href: "/reports",
    label: "Reports",
    icon: FileText,
    roles: ["admin", "manager"],
  },
];

const secondaryMenuItems = [
    {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    roles: ["admin"],
  },
]

export function AppSidebar() {
  const pathname = usePathname();
  const { settings, loading: settingsLoading } = useAppSettings();
  const [user, authLoading] = useAuthState(auth);
  const [role, setRole] = useState<UserRole | null>(null);

  useEffect(() => {
    const fetchUserRole = async () => {
      if (user) {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          setRole(userDoc.data().role as UserRole);
        }
      }
    };
    fetchUserRole();
  }, [user]);

  const menuItems = allMenuItems.filter(item => role && item.roles.includes(role));
  const filteredSecondaryMenuItems = secondaryMenuItems.filter(item => role && item.roles.includes(role));


  return (
    <Sidebar collapsible="icon" variant="sidebar" side="left">
      <SidebarHeader className="h-16 justify-center p-2 group-data-[collapsible=icon]:justify-center">
        <Link href="/dashboard" className="flex items-center gap-2">
          {settingsLoading ? (
            <>
              <div className="h-8 w-8 bg-muted rounded-full animate-pulse" />
              <div className="h-6 w-32 bg-muted rounded-md animate-pulse group-data-[collapsible=icon]:hidden" />
            </>
          ) : (
            <>
              {settings.logoUrl ? (
                <Image src={settings.logoUrl} alt="Logo" width={32} height={32} className="h-8 w-8" />
              ) : (
                <Warehouse className="h-8 w-8 text-primary" />
              )}
              <span className="font-headline text-2xl font-semibold group-data-[collapsible=icon]:hidden">
                {settings.appName}
              </span>
            </>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent className="p-2 flex flex-col justify-between">
        <SidebarMenu>
          {(authLoading || !role) ? (
            Array.from({length: 5}).map((_, i) => (
               <SidebarMenuItem key={i}>
                <div className="flex items-center gap-2 p-2">
                    <div className="h-4 w-4 bg-muted rounded animate-pulse" />
                    <div className="h-4 w-24 bg-muted rounded animate-pulse group-data-[collapsible=icon]:hidden" />
                </div>
               </SidebarMenuItem>
            ))
          ) : (menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={{ children: item.label, className: "font-body" }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )))}
        </SidebarMenu>
         <SidebarMenu>
          {filteredSecondaryMenuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={{ children: item.label, className: "font-body" }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
