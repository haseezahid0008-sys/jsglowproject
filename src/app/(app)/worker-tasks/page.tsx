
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

const workerTaskSchema = z.object({
  workerId: z.string().min(1, "Worker is required."),
  task: z.string().min(1, "Task description is required."),
});

type WorkerTaskFormValues = z.infer<typeof workerTaskSchema>;

export default function WorkerTasksPage() {
  const { toast } = useToast();
  const [workers, setWorkers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        const q = query(collection(db, "users"), where("role", "==", "worker"));
        const querySnapshot = await getDocs(q);
        const workersData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
        setWorkers(workersData);
      } catch (error) {
        console.error("Error fetching workers: ", error);
        toast({ title: "Error", description: "Failed to fetch workers.", variant: "destructive" });
      }
    };
    fetchWorkers();
  }, [toast]);

  const form = useForm<WorkerTaskFormValues>({
    resolver: zodResolver(workerTaskSchema),
    defaultValues: {
      workerId: "",
      task: "",
    },
  });

  async function onSubmit(data: WorkerTaskFormValues) {
    setLoading(true);
    try {
      await setDoc(doc(db, "worker_tasks", data.workerId), {
        task: data.task,
      });
      toast({
        title: "Task Assigned",
        description: "The task has been successfully assigned to the worker.",
      });
      form.reset();
    } catch (error) {
      console.error("Error saving task:", error);
      toast({
        title: "Error",
        description: "Failed to assign the task.",
        variant: "destructive",
      });
    }
    setLoading(false);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 font-headline">Worker Daily Tasks</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Assign a New Task</CardTitle>
              <CardDescription>
                Select a worker and write down their task for the day.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="workerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Worker</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a worker" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {workers.length > 0 ? (
                          workers.map((worker) => (
                            <SelectItem key={worker.id} value={worker.id}>
                              {worker.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="loading" disabled>
                            Loading workers...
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
                name="task"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Task Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Pack 50 boxes of soap and 20 boxes of bleach..."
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
              {loading ? "Assigning Task..." : "Assign Task"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
