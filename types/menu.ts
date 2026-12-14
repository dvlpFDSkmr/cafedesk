export type MenuItem = {
  id: number;
  name: string;
  price: number;
  category: "drink" | "dessert" | "snack";
  available: boolean;
  stock: number; // how many left
};

export type Order = {
  id: number;
  customer: string;
  status: "OPEN" | "PAID" | "CANCELLED";
  total: number;
};
