
"use server";

import { auth, db } from "@/lib/firebase";
import { collection, getDocs, writeBatch, doc, getDoc } from "firebase/firestore";
import type { User } from "@/lib/data";

async function deleteCollection(collectionPath: string) {
    const collectionRef = collection(db, collectionPath);
    const q = await getDocs(collectionRef);
    
    if (q.empty) {
        return;
    }
    
    const batch = writeBatch(db);
    q.forEach(doc => {
        batch.delete(doc.ref);
    });
    
    await batch.commit();
}


export async function resetData(collectionsToDelete: string[]): Promise<void> {
    const user = auth.currentUser;
    if (!user) {
        throw new Error("You must be logged in to perform this action.");
    }
    
    const userDoc = await getDoc(doc(db, "users", user.uid));
    if (!userDoc.exists() || (userDoc.data() as User).role !== 'admin') {
        throw new Error("You do not have permission to perform this action.");
    }

    const collectionMap: { [key: string]: string[] } = {
        customers: ["customers"],
        sales: ["sales", "payments"], // Payments are tied to sales
        products: ["products"],
        expenses: ["expenses"],
        salesman_plans: ["salesman_plans"],
        worker_tasks: ["worker_tasks"],
        history: ["salesman_plan_history", "worker_task_history"],
    };

    const deletionPromises: Promise<void>[] = [];

    for (const key of collectionsToDelete) {
        if (collectionMap[key]) {
            for (const collectionName of collectionMap[key]) {
                console.log(`Deleting collection: ${collectionName}`);
                deletionPromises.push(deleteCollection(collectionName));
            }
        }
    }

    await Promise.all(deletionPromises);
}
