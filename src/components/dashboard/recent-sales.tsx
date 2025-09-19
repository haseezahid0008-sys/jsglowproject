import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { recentSales } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export function RecentSales() {
  const getImage = (id: string) => {
    return PlaceHolderImages.find((img) => img.id === id);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Recent Sales</CardTitle>
        <CardDescription>You made 265 sales this month.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          {recentSales.map((sale) => {
            const image = getImage(sale.avatar);
            return (
              <div key={sale.id} className="flex items-center">
                <Avatar className="h-9 w-9">
                  {image && (
                    <AvatarImage
                      src={image.imageUrl}
                      alt="Avatar"
                      data-ai-hint={image.imageHint}
                    />
                  )}
                  <AvatarFallback>
                    {sale.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {sale.name}
                  </p>
                  <p className="text-sm text-muted-foreground">{sale.email}</p>
                </div>
                <div className="ml-auto font-medium font-headline">
                  +${sale.amount.toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
