
"use client";

import { useFieldArray, useForm } from "react-hook-form";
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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, PlusCircle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { collection, getDocs, doc, getDoc, query, where, addDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import type { Product, User } from "@/lib/data";

const productSaleSchema = z.object({
  productId: z.string().min(1, "Product is required."),
  productName: z.string(),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1."),
  unitPrice: z.coerce.number().min(0, "Unit price cannot be negative."),
});

const salesEntrySchema = z.object({
  date: z.date({
    required_error: "A date of sale is required.",
  }),
  salesmanId: z.string().min(1, "Salesman is required."),
  customer: z.string().min(1, "Customer name is required."),
  customerPhone: z.string().min(1, "Customer phone number is required."),
  customerAddress: z.string().min(1, "Customer address is required."),
  products: z.array(productSaleSchema).min(1, "At least one product is required."),
  discount: z.coerce.number().min(0, "Discount cannot be negative.").optional(),
});

type SalesEntryFormValues = z.infer<typeof salesEntrySchema>;

export default function SalesPage() {
  const { toast } = useToast();
  const [user, loadingAuth] = useAuthState(auth);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [salesmen, setSalesmen] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch User Role
        if (user) {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const role = userDoc.data().role;
            setUserRole(role);
            if (role === 'salesman') {
              form.setValue('salesmanId', user.uid);
            }
          }
        }
        
        // Fetch Products
        const productsSnapshot = await getDocs(collection(db, "products"));
        const productsData = productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setProducts(productsData);

        // Fetch Salesmen
        const q = query(collection(db, "users"), where("role", "==", "salesman"));
        const salesmenSnapshot = await getDocs(q);
        const salesmenData = salesmenSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
        setSalesmen(salesmenData);

      } catch (error) {
        console.error("Error fetching data: ", error);
        toast({ title: "Error", description: "Failed to load required data.", variant: "destructive" });
      }
      setLoading(false);
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  const form = useForm<SalesEntryFormValues>({
    resolver: zodResolver(salesEntrySchema),
    defaultValues: {
      date: new Date(),
      salesmanId: "",
      customer: "",
      customerPhone: "",
      customerAddress: "",
      products: [{ productId: "", productName: "", quantity: 1, unitPrice: 0 }],
      discount: 0,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "products",
  });

  async function onSubmit(data: SalesEntryFormValues) {
    const totalAmount = data.products.reduce((acc, p) => acc + (p.quantity * p.unitPrice), 0) - (data.discount || 0);

    try {
        await addDoc(collection(db, "sales"), {
            ...data,
            totalAmount,
            createdAt: serverTimestamp(),
        });
        toast({
            title: "Sale Recorded",
            description: "The new sale has been successfully recorded.",
        });
        form.reset({
            date: new Date(),
            salesmanId: userRole === 'salesman' ? user!.uid : "",
            customer: "",
            customerPhone: "",
            customerAddress: "",
            products: [{ productId: "", productName: "", quantity: 1, unitPrice: 0 }],
            discount: 0,
        });
    } catch (error) {
        console.error("Error saving sale: ", error);
        toast({ title: "Error", description: "Failed to save the sale.", variant: "destructive" });
    }
  }

  if (loadingAuth || loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 font-headline">Daily Sales Entry</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Sale Details</CardTitle>
              <CardDescription>Enter the details for the new sale.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date of Sale</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 {(userRole === 'admin' || userRole === 'manager') && (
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
                            {salesmen.map((salesman) => (
                                <SelectItem key={salesman.id} value={salesman.id}>
                                {salesman.name}
                                </SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                 )}
              </div>
              <FormField
                control={form.control}
                name="customer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Customer Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter customer name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="customerPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Customer Phone</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 0300-1234567" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="customerAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Customer Address</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Shop # 5, Main Market, Lahore" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Products Sold</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="flex flex-col md:flex-row gap-4 items-start border p-4 rounded-lg relative">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 w-full">
                    <FormField
                      control={form.control}
                      name={`products.${index}.productId`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Product</FormLabel>
                          <Select
                            onValueChange={(value) => {
                              const product = products.find(p => p.id === value);
                              if (product) {
                                form.setValue(`products.${index}.unitPrice`, product.salePrice);
                                form.setValue(`products.${index}.productName`, product.name);
                              }
                              field.onChange(value);
                            }}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select product" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {products.length > 0 ? products.map((product) => (
                                <SelectItem key={product.id} value={product.id}>
                                  {product.name}
                                </SelectItem>
                              )) : <SelectItem value="loading" disabled>Loading products...</SelectItem>}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`products.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantity (Boxes)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="0" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`products.${index}.unitPrice`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price per Box</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="0.00" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    onClick={() => remove(index)}
                    className="md:mt-8"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ productId: "", productName: "", quantity: 1, unitPrice: 0 })}
                className="mt-2"
              >
                <PlusCircle className="mr-2 h-4 w-4" /> Add Product
              </Button>
            </CardContent>
          </Card>
          
          <div className="flex justify-end">
            <Button type="submit">Record Sale</Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
