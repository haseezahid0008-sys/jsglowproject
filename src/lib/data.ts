



export type Product = {
  id: string;
  name: string;
  sku: string;
  piecesPerBox: number;
  costPrice: number;
  salePrice: number;
  expiryDate?: string;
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
  email: string;
};
    


    