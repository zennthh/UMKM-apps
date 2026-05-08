import { Product, Order } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Kopi Susu Gula Aren', stock: 15, category: 'Minuman', price: 18000 },
  { id: '2', name: 'Roti Bakar Cokelat', stock: 4, category: 'Makanan', price: 15000 },
  { id: '3', name: 'Kaos Polos Cotton', stock: 20, category: 'Pakaian', price: 55000 },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-001',
    customerName: 'Budi Santoso',
    items: [{ productId: '1', quantity: 2, name: 'Kopi Susu Gula Aren' }],
    totalPrice: 36000,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ORD-002',
    customerName: 'Siti Aminah',
    items: [{ productId: '2', quantity: 1, name: 'Roti Bakar Cokelat' }],
    totalPrice: 15000,
    status: 'Done',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];
