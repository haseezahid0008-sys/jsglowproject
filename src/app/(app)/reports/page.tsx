
"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { generateSalesReport, type ReportState } from "./actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DatePicker } from "@/components/reports/date-picker";
import { SalesReportDisplay } from "@/components/reports/sales-report-display";
import { AlertCircle, Loader2 } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

const initialState: ReportState = {
  message: "",
};

export default function ReportsPage() {
  const [state, formAction] = useFormState(generateSalesReport, initialState);
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [isGenerating, setIsGenerating] = useState(false);

  const handleReportGeneration = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsGenerating(true);
    const formData = new FormData(event.currentTarget);
    if(startDate) formData.set('startDate', startDate.toISOString());
    if(endDate) formData.set('endDate', endDate.toISOString());
    await formAction(formData);
    setIsGenerating(false);
  };


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Generate Reports</h1>

      <Card>
        <CardHeader>
          <CardTitle>Sales Report</CardTitle>
          <CardDescription>
            Select a date range to generate a detailed sales report.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleReportGeneration} className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex-1 w-full">
              <DatePicker
                date={startDate}
                setDate={setStartDate}
                placeholder="Start Date"
                name="startDate"
              />
            </div>
            <div className="flex-1 w-full">
               <DatePicker
                date={endDate}
                setDate={setEndDate}
                placeholder="End Date"
                name="endDate"
              />
            </div>
            <Button type="submit" className="w-full md:w-auto" disabled={!startDate || !endDate || isGenerating}>
                {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isGenerating ? "Generating..." : "Generate Report"}
            </Button>
          </form>
        </CardContent>
      </Card>
      
      {state.issues && (
         <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              {state.message}
              <ul className="list-disc list-inside mt-2">
                  {state.issues.map((issue, i) => <li key={i}>{issue}</li>)}
              </ul>
            </AlertDescription>
        </Alert>
      )}

      {state.data && <SalesReportDisplay data={state.data} />}
    </div>
  );
}

