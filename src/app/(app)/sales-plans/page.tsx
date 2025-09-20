
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { collection, getDocs, query, where, doc, setDoc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { User } from "@/lib/data";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pencil } from "lucide-react";

const salesPlanSchema = z.object({
  salesmanId: z.string().min(1, "Salesman is required."),
  todayLocation: z.string().min(1, "Today's location is required."),
  tomorrowLocation: z.string().min(1, "Tomorrow's location is required."),
  itemsToCarry: z.string().optional(),
});

type SalesPlanFormValues = z.infer<typeof salesPlanSchema>;

type EnrichedPlan = SalesPlanFormValues & { salesmanName: string };

export default function SalesPlansPage() {
  const { toast } = useToast();
  const [salesmen, setSalesmen] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<{ [key: string]: Partial<SalesPlanFormValues> }>({});
  const [allPlans, setAllPlans] = useState<EnrichedPlan[]>([]);

  const form = useForm<SalesPlanFormValues>({
    resolver: zodResolver(salesPlanSchema),
    defaultValues: {
      salesmanId: "",
      todayLocation: "",
      tomorrowLocation: "",
      itemsToCarry: "",
    },
  });

  const selectedSalesmanId = form.watch("salesmanId");

  useEffect(() => {
    const fetchSalesmen = async () => {
      try {
        const q = query(collection(db, "users"), where("role", "==", "salesman"));
        const querySnapshot = await getDocs(q);
        const salesmenData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
        setSalesmen(salesmenData);
      } catch (error) {
        console.error("Error fetching salesmen: ", error);
        toast({ title: "Error", description: "Failed to fetch salesmen.", variant: "destructive" });
      }
    };
    fetchSalesmen();

    const plansCollectionRef = collection(db, "salesman_plans");
    const unsubscribe = onSnapshot(plansCollectionRef, async (snapshot) => {
        const plansData: { [key: string]: Partial<SalesPlanFormValues> } = {};
        const enrichedPlansPromises = snapshot.docs.map(async (planDoc) => {
            const plan = planDoc.data() as SalesPlanFormValues;
            plansData[planDoc.id] = plan;

            const userDoc = await getDoc(doc(db, "users", planDoc.id));
            const salesmanName = userDoc.exists() ? (userDoc.data() as User).name : "Unknown Salesman";

            return {
                ...plan,
                salesmanId: planDoc.id,
                salesmanName: salesmanName,
            };
        });

        const resolvedEnrichedPlans = await Promise.all(enrichedPlansPromises);
        setPlans(plansData);
        setAllPlans(resolvedEnrichedPlans);
    });

    return () => unsubscribe();
}, [toast]);
  
  useEffect(() => {
    if (selectedSalesmanId && plans[selectedSalesmanId]) {
      const plan = plans[selectedSalesmanId];
      form.setValue("todayLocation", plan.todayLocation || "");
      form.setValue("tomorrowLocation", plan.tomorrowLocation || "");
      form.setValue("itemsToCarry", plan.itemsToCarry || "");
    } else {
      // Reset if no plan exists for the selected salesman
      form.reset({
        salesmanId: selectedSalesmanId,
        todayLocation: "",
        tomorrowLocation: "",
        itemsToCarry: "",
      });
    }
  }, [selectedSalesmanId, plans, form]);


  async function onSubmit(data: SalesPlanFormValues) {
    setLoading(true);
    try {
      await setDoc(doc(db, "salesman_plans", data.salesmanId), {
        todayLocation: data.todayLocation,
        tomorrowLocation: data.tomorrowLocation,
        itemsToCarry: data.itemsToCarry,
      });
      toast({
        title: "Plan Saved",
        description: "The plan has been successfully saved for the salesman.",
      });
      // The form will stay, allowing edits to other salesmen
    } catch (error) {
      console.error("Error saving plan:", error);
      toast({
        title: "Error",
        description: "Failed to save the plan.",
        variant: "destructive",
      });
    }
    setLoading(false);
  }
  
  const handleEditClick = (salesmanId: string) => {
      form.setValue("salesmanId", salesmanId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Salesman Daily Plans</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Create or Edit a Plan</CardTitle>
              <CardDescription>
                Select a salesman to view, edit, or create a new plan for their locations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="salesmanId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Salesman</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a salesman" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {salesmen.length > 0 ? (
                          salesmen.map((salesman) => (
                            <SelectItem key={salesman.id} value={salesman.id}>
                              {salesman.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="loading" disabled>
                            Loading salesmen...
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="todayLocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Today's Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Gulberg, Lahore" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tomorrowLocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tomorrow's Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., DHA, Lahore" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="itemsToCarry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Items to Carry (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="List any specific items the salesman needs to carry..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={loading || !selectedSalesmanId}>
              {loading ? "Saving Plan..." : "Save Plan"}
            </Button>
          </div>
        </form>
      </Form>
      
       <Card>
        <CardHeader>
          <CardTitle>All Saved Plans</CardTitle>
          <CardDescription>
            A list of all currently active plans for your salesmen.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Salesman</TableHead>
                <TableHead>Today's Location</TableHead>
                <TableHead>Tomorrow's Location</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allPlans.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center h-24">
                    No plans saved yet.
                  </TableCell>
                </TableRow>
              ) : (
                allPlans.map((plan) => (
                  <TableRow key={plan.salesmanId}>
                    <TableCell className="font-medium">{plan.salesmanName}</TableCell>
                    <TableCell>{plan.todayLocation}</TableCell>
                    <TableCell>{plan.tomorrowLocation}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => handleEditClick(plan.salesmanId)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

