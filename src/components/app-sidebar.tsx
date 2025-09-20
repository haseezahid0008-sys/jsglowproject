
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
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppSettings } from "./app-settings-provider";
import Image from "next/image";

const menuItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutGrid,
  },
  {
    href: "/sales",
    label: "Sales Entry",
    icon: DollarSign,
  },
  {
    href: "/anomaly-detection",
    label: "Anomaly Detection",
    icon: ShieldAlert,
  },
  {
    href: "/inventory",
    label: "Inventory",
    icon: Boxes,
  },
  {
    href: "/expenses",
    label: "Expenses",
    icon: Receipt,
  },
  {
    href: "/reports",
    label: "Reports",
    icon: FileText,
  },
];

const secondaryMenuItems = [
    {
    href: "/settings",
    label: "Settings",
    icon: Settings,
  },
]

export function AppSidebar() {
  const pathname = usePathname();
  const { settings, loading } = useAppSettings();

  return (
    <Sidebar collapsible="icon" variant="sidebar" side="left">
      <SidebarHeader className="h-16 justify-center p-2 group-data-[collapsible=icon]:justify-center">
        <Link href="/dashboard" className="flex items-center gap-2">
          {loading ? (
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
          {menuItems.map((item) => (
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
         <SidebarMenu>
          {secondaryMenuItems.map((item) => (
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
