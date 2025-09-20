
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
import { collection, getDocs, query, where, doc, setDoc, getDoc } from "firebase/firestore";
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
  const [tasks, setTasks] = useState<{ [key: string]: Partial<WorkerTaskFormValues> }>({});
  const [loading, setLoading] = useState(false);

  const form = useForm<WorkerTaskFormValues>({
    resolver: zodResolver(workerTaskSchema),
    defaultValues: {
      workerId: "",
      task: "",
    },
  });

  const selectedWorkerId = form.watch("workerId");

  useEffect(() => {
    const fetchWorkersAndTasks = async () => {
      try {
        const q = query(collection(db, "users"), where("role", "==", "worker"));
        const querySnapshot = await getDocs(q);
        const workersData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
        setWorkers(workersData);

        const tasksData: { [key: string]: Partial<WorkerTaskFormValues> } = {};
        for (const worker of workersData) {
            const taskDoc = await getDoc(doc(db, "worker_tasks", worker.id));
            if (taskDoc.exists()) {
                tasksData[worker.id] = taskDoc.data();
            }
        }
        setTasks(tasksData);
      } catch (error) {
        console.error("Error fetching data: ", error);
        toast({ title: "Error", description: "Failed to fetch workers or tasks.", variant: "destructive" });
      }
    };
    fetchWorkersAndTasks();
  }, [toast]);
  
  useEffect(() => {
      if(selectedWorkerId && tasks[selectedWorkerId]) {
          form.setValue("task", tasks[selectedWorkerId].task || "");
      } else {
          form.setValue("task", "");
      }
  }, [selectedWorkerId, tasks, form]);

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
              <CardTitle>Assign or Edit a Task</CardTitle>
              <CardDescription>
                Select a worker to view, edit, or assign a new task for the day.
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
            <Button type="submit" disabled={loading || !selectedWorkerId}>
              {loading ? "Assigning Task..." : "Assign Task"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
