import { User, Product, Category, Order } from './types';

const STORAGE_KEYS = {
  USERS: 'cravepoint_users',
  PRODUCTS: 'cravepoint_products',
  CATEGORIES: 'cravepoint_categories',
  ORDERS: 'cravepoint_orders',
  CURRENT_USER: 'cravepoint_current_user'
};

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Burgers', description: 'Juicy and delicious burgers' },
  { id: '2', name: 'Pizza', description: 'Freshly baked pizzas' },
  { id: '3', name: 'Drinks', description: 'Refreshing beverages' },
  { id: '4', name: 'Desserts', description: 'Sweet treats' }
];

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Classic Cheeseburger',
    description: 'Double beef patty with cheddar cheese',
    price: 150,
    categoryId: '1',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=400&auto=format&fit=crop'
  },
  {
    id: '2',
    name: 'Pepperoni Pizza',
    description: 'Classic pepperoni with mozzarella',
    price: 350,
    categoryId: '2',
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=400&auto=format&fit=crop'
  },
  {
    id: '3',
    name: 'Iced Americano',
    description: 'Strong black coffee over ice',
    price: 90,
    categoryId: '3',
    image: 'https://images.unsplash.com/photo-1517701550527-3bc3798991fa?q=80&w=400&auto=format&fit=crop'
  },
  {
    id: '4',
    name: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with molten center',
    price: 180,
    categoryId: '4',
    image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?q=80&w=400&auto=format&fit=crop'
  }
];

export const db = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
  setUsers: (users: User[]) => localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users)),

  getProducts: (): Product[] => {
    const products = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (!products) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
      return DEFAULT_PRODUCTS;
    }
    return JSON.parse(products);
  },
  setProducts: (products: Product[]) => localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products)),

  getCategories: (): Category[] => {
    const categories = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!categories) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    return JSON.parse(categories);
  },
  setCategories: (categories: Category[]) => localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories)),

  getOrders: (): Order[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]'),
  setOrders: (orders: Order[]) => localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders)),

  getCurrentUser: (): User | null => {
    const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
  },
  setCurrentUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }
};
