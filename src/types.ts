/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Category = 'Makanan' | 'Minuman' | 'Elektronik' | 'Pakaian' | 'Lainnya';

export interface RawMaterial {
  id: string;
  name: string;
  stock: number;
  unit: string;
}

export interface IngredientRequirement {
  materialId: string;
  quantity: number;
}

export interface Product {
  id: string;
  name: string;
  stock: number;
  category: Category;
  price: number;
  ingredients?: string[]; // Legacy for display
  ingredients_list?: IngredientRequirement[];
}

export type OrderStatus = 'Pending' | 'Process' | 'Done';

export interface Order {
  id: string;
  customerName: string;
  items: { productId: string; quantity: number; name: string }[];
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
}

export interface ReviewAnalysis {
  positives: string[];
  improvements: string[];
}
