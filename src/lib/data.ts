export type Product = {
  id: string;
  name: string;
  costPrice: number;
  salePrice: number;
};

export const products: Product[] = [
  { id: 'soap-lavender', name: 'Soap - Lavender', costPrice: 50, salePrice: 80 },
  { id: 'soap-rose', name: 'Soap - Rose', costPrice: 50, salePrice: 80 },
  { id: 'soap-lemon', name: 'Soap - Lemon', costPrice: 50, salePrice: 80 },
  { id: 'soap-sandalwood', name: 'Soap - Sandalwood', costPrice: 50, salePrice: 80 },
  { id: 'snow-powder', name: 'Snow Powder', costPrice: 100, salePrice: 150 },
  { id: 'bleach', name: 'Bleach', costPrice: 80, salePrice: 120 },
  { id: 'kampre', name: 'Kampre (Laundry Powder)', costPrice: 200, salePrice: 250 },
  { id: 'farniel', name: 'Farniel (Toilet Cleaner)', costPrice: 120, salePrice: 180 },
];

export const salesmen = [
  'Ali Khan',
  'Fatima Ahmed',
  'Bilal Hassan',
  'Ayesha Malik',
];

export const recentSales = [
    {
      id: "1",
      name: "Olivia Martin",
      email: "olivia.martin@email.com",
      amount: 1999.00,
      avatar: "avatar-1"
    },
    {
      id: "2",
      name: "Jackson Lee",
      email: "jackson.lee@email.com",
      amount: 39.00,
      avatar: "avatar-2"
    },
    {
      id: "3",
      name: "Isabella Nguyen",
      email: "isabella.nguyen@email.com",
      amount: 299.00,
      avatar: "avatar-3"
    },
    {
      id: "4",
      name: "William Kim",
      email: "will@email.com",
      amount: 99.00,
      avatar: "avatar-4"
    },
    {
      id: "5",
      name: "Sofia Davis",
      email: "sofia.davis@email.com",
      amount: 39.00,
      avatar: "avatar-5"
    }
];

export const salesData = [
    { month: "Jan", sales: 4000 },
    { month: "Feb", sales: 3000 },
    { month: "Mar", sales: 5000 },
    { month: "Apr", sales: 4500 },
    { month: "May", sales: 6000 },
    { month: "Jun", sales: 5500 },
    { month: "Jul", sales: 7000 },
    { month: "Aug", sales: 6500 },
    { month: "Sep", sales: 7500 },
    { month: "Oct", sales: 8000 },
    { month: "Nov", sales: 9000 },
    { month: "Dec", sales: 8500 },
];
