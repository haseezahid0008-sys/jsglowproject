import { FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ReportsPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 font-headline">Reports</h1>
       <Card className="flex flex-col items-center justify-center text-center p-8 md:p-16">
        <CardHeader>
          <div className="mx-auto bg-muted rounded-full p-4 w-fit">
            <FileText className="h-12 w-12 text-muted-foreground" />
          </div>
          <CardTitle className="mt-4 font-headline">Advanced Reporting Coming Soon</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground max-w-md">
            Get ready for powerful reporting tools. Generate daily, weekly, and monthly reports with insightful analytics. Export your data to PDF and CSV formats with ease.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
