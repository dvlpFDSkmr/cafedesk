export type MenuItem = {
  id: number;
  name: string;
  price: number;
  category: "drink" | "dessert" | "snack";
  available: boolean;
  stock: number; // how many left
};
