
export type Product = {
  id: string;
  name: string;
  piecesPerBox: number;
  costPrice: number;
  salePrice: number;
};

export const products: Product[] = [];

export const salesmen: string[] = [];

export const recentSales: {
  id: string;
  name: string;
  email: string;
  amount: number;
  avatar: string;
}[] = [];

export const salesData: { month: string; sales: number }[] = [];

export const roles = ["admin", "manager", "cashier", "salesman", "worker"] as const;
export type Role = (typeof roles)[number];

export type User = {
  id: string;
  name: string;
  role: Role;
};

export const users: User[] = [
  { id: "1", name: "Haseeb Zahid", role: "admin" },
  { id: "2", name: "Khadija", role: "manager" },
  { id: "3", name: "Muqadas", role: "manager" },
  { id: "4", name: "Shahneel", role: "cashier" },
  { id: "5", name: "Haseeb", role: "salesman" },
  { id: "6", name: "Bilal", role: "salesman" },
  { id: "7", name: "Umar", role: "salesman" },
  { id: "8", name: "Sadia", role: "worker" },
  { id: "9", name: "Ayesha", role: "worker" },
];
    
