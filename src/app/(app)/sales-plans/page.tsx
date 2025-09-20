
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
import { collection, getDocs, query, where, doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { User } from "@/lib/data";

const salesPlanSchema = z.object({
  salesmanId: z.string().min(1, "Salesman is required."),
  todayLocation: z.string().min(1, "Today's location is required."),
  tomorrowLocation: z.string().min(1, "Tomorrow's location is required."),
  itemsToCarry: z.string().optional(),
});

type SalesPlanFormValues = z.infer<typeof salesPlanSchema>;

export default function SalesPlansPage() {
  const { toast } = useToast();
  const [salesmen, setSalesmen] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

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
  }, [toast]);

  const form = useForm<SalesPlanFormValues>({
    resolver: zodResolver(salesPlanSchema),
    defaultValues: {
      salesmanId: "",
      todayLocation: "",
      tomorrowLocation: "",
      itemsToCarry: "",
    },
  });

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
      form.reset();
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

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 font-headline">Salesman Daily Plans</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Create a New Plan</CardTitle>
              <CardDescription>
                Select a salesman and set their locations for today and tomorrow.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="salesmanId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Salesman</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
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
            <Button type="submit" disabled={loading}>
              {loading ? "Saving Plan..." : "Save Plan"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

