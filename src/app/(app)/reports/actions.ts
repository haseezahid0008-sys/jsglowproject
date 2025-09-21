
"use server";

import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, Timestamp } from "firebase/firestore";
import { z } from "zod";
import type { Sale, User } from "@/lib/data";
import { getDoc, doc } from "firebase/firestore";


const FormSchema = z.object({
  startDate: z.string().min(1, "Start date is required."),
  endDate: z.string().min(1, "End date is required."),
}).refine(data => new Date(data.startDate) <= new Date(data.endDate), {
    message: "Start date cannot be after end date.",
    path: ["startDate"],
});

export type EnrichedSale = Sale & {
  salesmanName?: string;
};

export type ReportData = {
    totalRevenue: number;
    totalSales: number;
    totalDiscount: number;
    sales: EnrichedSale[];
};

export type ReportState = {
  message: string;
  issues?: z.ZodIssue[];
  data?: ReportData;
};

export async function generateSalesReport(
  prevState: ReportState,
  formData: FormData
): Promise<ReportState> {
  const parsed = FormSchema.safeParse({
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
  });

  if (!parsed.success) {
    return {
      message: "Invalid form data.",
      issues: parsed.error.issues,
    };
  }

  const { startDate, endDate } = parsed.data;
  
  // Adjust end date to include the whole day
  const adjustedEndDate = new Date(endDate);
  adjustedEndDate.setHours(23, 59, 59, 999);

  const startTimestamp = Timestamp.fromDate(new Date(startDate));
  const endTimestamp = Timestamp.fromDate(adjustedEndDate);

  try {
    const salesQuery = query(
      collection(db, "sales"),
      where("date", ">=", startTimestamp),
      where("date", "<=", endTimestamp)
    );

    const querySnapshot = await getDocs(salesQuery);
    const salesData: Sale[] = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
        id: doc.id, 
        ...data,
        // Convert Firestore Timestamp to ISO string
        date: (data.date as Timestamp).toDate().toISOString(),
        createdAt: (data.createdAt as Timestamp).toDate().toISOString(),
      } as unknown as Sale;
    });

    if (salesData.length === 0) {
        return {
            message: "No sales found for the selected date range.",
            data: { totalRevenue: 0, totalSales: 0, totalDiscount: 0, sales: [] }
        }
    }

    const enrichedSales = await Promise.all(
        salesData.map(async (sale) => {
          let salesmanName = "N/A";
          if (sale.salesmanId) {
            try {
              const userDoc = await getDoc(doc(db, "users", sale.salesmanId));
              if (userDoc.exists()) {
                salesmanName = (userDoc.data() as User).name;
              }
            } catch (e) {
                console.error(`Could not fetch user ${sale.salesmanId}`, e)
            }
          }
          return {
            ...sale,
            salesmanName,
          };
        })
    );

    const totalRevenue = enrichedSales.reduce((acc, sale) => acc + (sale.totalAmount || 0), 0);
    const totalDiscount = enrichedSales.reduce((acc, sale) => acc + (sale.discount || 0), 0);

    return {
      message: "Report generated successfully.",
      data: {
        totalRevenue,
        totalSales: enrichedSales.length,
        totalDiscount,
        sales: enrichedSales,
      },
    };
  } catch (error) {
    console.error("Error generating report: ", error);
    return {
      message: "An error occurred while generating the report. Please try again.",
    };
  }
}
