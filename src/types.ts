export enum Category {
  ALL = "All",
  MENS = "Men's Wear",
  WOMENS = "Women's Wear",
  ACCESSORIES = "Accessories",
  FOOTWEAR = "Footwear",
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  rating: number;
  reviews: number;
  isBestSeller?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}
