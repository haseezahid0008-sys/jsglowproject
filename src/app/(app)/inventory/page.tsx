import { Boxes } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function InventoryPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 font-headline">Inventory</h1>
      <Card className="flex flex-col items-center justify-center text-center p-8 md:p-16">
        <CardHeader>
          <div className="mx-auto bg-muted rounded-full p-4 w-fit">
            <Boxes className="h-12 w-12 text-muted-foreground" />
          </div>
          <CardTitle className="mt-4 font-headline">Inventory Management Coming Soon</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground max-w-md">
            We are working hard to bring you a comprehensive inventory management system. Track your stock, manage reorders, and get notified for low inventory levels.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
