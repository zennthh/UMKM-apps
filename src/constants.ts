import { Product, Order, RawMaterial } from './types';

export const INITIAL_RAW_MATERIALS: RawMaterial[] = [
  { id: 'mat-1', name: 'White Bread', stock: 12, unit: 'Slices' },
  { id: 'mat-2', name: 'Chocolate Spread', stock: 3, unit: 'Servings' },
  { id: 'mat-3', name: 'Coffee Beans', stock: 20, unit: 'Pack' },
  { id: 'mat-4', name: 'Fresh Milk', stock: 5, unit: 'Liter' },
  { id: 'mat-5', name: 'Palm Sugar', stock: 8, unit: 'Liter' },
  { id: 'mat-6', name: 'Cotton Fabric', stock: 45, unit: 'Meters' },
];

export const INITIAL_PRODUCTS: Product[] = [
  { 
    id: '1', 
    name: 'Palm Sugar Coffee', 
    stock: 15, 
    category: 'Minuman', 
    price: 18000,
    ingredients: ['Coffee', 'Milk', 'Palm Sugar'],
    ingredients_list: [
      { materialId: 'mat-3', quantity: 0.1 },
      { materialId: 'mat-4', quantity: 0.2 },
      { materialId: 'mat-5', quantity: 0.05 }
    ]
  },
  { 
    id: '2', 
    name: 'Chocolate Toast', 
    stock: 4, 
    category: 'Makanan', 
    price: 15000,
    ingredients: ['Bread', 'Chocolate'],
    ingredients_list: [
      { materialId: 'mat-1', quantity: 2 },
      { materialId: 'mat-2', quantity: 1 }
    ]
  },
  { 
    id: '3', 
    name: 'Cotton T-Shirt', 
    stock: 20, 
    category: 'Pakaian', 
    price: 55000,
    ingredients: ['Cotton Combed'],
    ingredients_list: [
      { materialId: 'mat-6', quantity: 1.5 }
    ]
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-001',
    customerName: 'Budi Santoso',
    items: [{ productId: '1', quantity: 2, name: 'Palm Sugar Coffee' }],
    totalPrice: 36000,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ORD-002',
    customerName: 'Siti Aminah',
    items: [{ productId: '2', quantity: 1, name: 'Chocolate Toast' }],
    totalPrice: 15000,
    status: 'Done',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];
