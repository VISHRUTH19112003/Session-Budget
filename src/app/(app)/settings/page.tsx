"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppData } from "@/contexts/AppDataContext";
import { exportDataToCSV } from "@/lib/csvHelper";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";


export default function SettingsPage() {
  const appData = useAppData();
  const { toast } = useToast();

  const handleExportData = () => {
    try {
      exportDataToCSV(appData);
      toast({ title: "Success", description: "Data exported successfully." });
    } catch (error) {
      console.error("Error exporting data:", error);
      toast({ title: "Error", description: "Failed to export data.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Data Export</CardTitle>
          <CardDescription>
            Export your current session's budget data as a CSV file.
            This includes transactions, categories, and budget settings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleExportData}>
            <Download className="mr-2 h-4 w-4" /> Export Data to CSV
          </Button>
        </CardContent>
      </Card>
       <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Session Information</CardTitle>
          <CardDescription>
            All data in SessionBudget is stored in your browser's session storage.
            This means your data will be cleared when you close your browser tab or window.
            Use the export feature to save your data manually.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
