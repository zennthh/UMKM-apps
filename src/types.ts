/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Category = 'Makanan' | 'Minuman' | 'Elektronik' | 'Pakaian' | 'Lainnya';

export interface Product {
  id: string;
  name: string;
  stock: number;
  category: Category;
  price: number;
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
