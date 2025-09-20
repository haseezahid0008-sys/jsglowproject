
"use client";

import { useState, useEffect } from "react";
import { DollarSign, Package, ShoppingCart, MapPin, Calendar, Briefcase } from "lucide-react";
import { StatsCard } from "@/components/dashboard/stats-card";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { RecentSales } from "@/components/dashboard/recent-sales";
import { useAppSettings } from "@/components/app-settings-provider";
import { getCurrencySymbol } from "@/lib/currencies";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useAuthState } from "react-firebase-hooks/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/lib/data";


type SalesmanPlan = {
  todayLocation: string;
  tomorrowLocation: string;
  itemsToCarry: string;
};

const SalesmanDashboard = () => {
  const [plan, setPlan] = useState<SalesmanPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [user] = useAuthState(auth);

  useEffect(() => {
    const fetchPlan = async () => {
      if (user) {
        try {
          const planDoc = await getDoc(doc(db, "salesman_plans", user.uid));
          if (planDoc.exists()) {
            setPlan(planDoc.data() as SalesmanPlan);
          }
        } catch (error) {
          console.error("Error fetching salesman plan: ", error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    fetchPlan();
  }, [user]);

  if (loading) {
    return (
       <div className="space-y-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
       <h1 className="text-3xl font-bold font-headline">Your Daily Plan</h1>
       {plan ? (
         <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Today's Location</CardTitle>
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold font-headline">{plan.todayLocation}</div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Tomorrow's Location</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold font-headline">{plan.tomorrowLocation}</div>
                </CardContent>
            </Card>
             <Card className="lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Items to Carry (Optional)</CardTitle>
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        {plan.itemsToCarry || "No special items requested."}
                    </p>
                </CardContent>
            </Card>
         </div>
       ) : (
        <Card className="flex items-center justify-center p-8">
            <CardContent className="flex items-center justify-center">
                <p className="text-muted-foreground text-center">Your plan for today has not been set yet. Please check back later or contact your manager.</p>
            </CardContent>
        </Card>
       )}
    </div>
  )
}


export default function DashboardPage() {
  const { settings } = useAppSettings();
  const currencySymbol = getCurrencySymbol(settings.currency);

  const [user, loading, error] = useAuthState(auth);
  const [role, setRole] = useState<User['role'] | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    const fetchUserRole = async () => {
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
      } else if (!loading) {
        // if no user and not loading, we can stop loading role
        setRoleLoading(false);
      }
    };
    fetchUserRole();
  }, [user, loading]);

  if (loading || roleLoading) {
    return (
       <div>
        <div className="flex items-center justify-between">
            <Skeleton className="h-9 w-48" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mt-8">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
        </div>
         <div className="grid grid-cols-1 gap-4 lg:grid-cols-7 mt-4">
            <div className="lg:col-span-4"><Skeleton className="h-80" /></div>
            <div className="lg:col-span-3"><Skeleton className="h-80" /></div>
        </div>
      </div>
    )
  }

  if (role === 'salesman') {
    return <SalesmanDashboard />;
  }

  // Admin, Manager, Cashier, Worker Dashboard
  if (role) {
      return (
        <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatsCard
            title="Total Revenue"
            value={`${currencySymbol}0.00`}
            icon={DollarSign}
            description="+0% from last month"
            />
            <StatsCard
            title="Total Units Sold"
            value="0"
            icon={ShoppingCart}
            description="+0% from last month"
            />
            <StatsCard
            title="Best Selling Product"
            value="N/A"
            icon={Package}
            description="0 units this month"
            />
            <StatsCard
            title="Profit/Loss"
            value={`+${currencySymbol}0.00`}
            icon={DollarSign}
            description="+0% from last month"
            />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
            <div className="lg:col-span-4">
            <SalesChart />
            </div>
            <div className="lg:col-span-3">
            <RecentSales />
            </div>
        </div>
        </div>
    );
  }

  // Fallback for when role is not determined or no user
  return null;
}
