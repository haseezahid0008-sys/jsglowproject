import { Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ExpensesPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 font-headline">Expenses</h1>
       <Card className="flex flex-col items-center justify-center text-center p-8 md:p-16">
        <CardHeader>
          <div className="mx-auto bg-muted rounded-full p-4 w-fit">
            <Receipt className="h-12 w-12 text-muted-foreground" />
          </div>
          <CardTitle className="mt-4 font-headline">Expense Tracking Coming Soon</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground max-w-md">
            Soon you'll be able to record all your daily office expenses, from fuel to salaries, right here. Keep a clear record of your spending and calculate your profit/loss accurately.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
