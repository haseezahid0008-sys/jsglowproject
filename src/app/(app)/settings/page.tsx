import { Settings } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 font-headline">Settings</h1>
       <Card className="flex flex-col items-center justify-center text-center p-8 md:p-16">
        <CardHeader>
          <div className="mx-auto bg-muted rounded-full p-4 w-fit">
            <Settings className="h-12 w-12 text-muted-foreground" />
          </div>
          <CardTitle className="mt-4 font-headline">Manage Your Account</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground max-w-md">
            This is where your account settings will be. You'll be able to manage your profile, password, and notification preferences.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
