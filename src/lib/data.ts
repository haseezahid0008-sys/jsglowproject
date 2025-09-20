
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

    