export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  category_id: number;
  category?: Category;
  name: string;
  short_description: string;
  price: number;
  stock: number;
  image_path: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'customer';
}

export interface CartItem {
  product_id: number;
  name: string;
  price: number;
  stock: number;
  image_url: string;
  category_name?: string;
  quantity: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name_snapshot: string;
  unit_price_snapshot: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  user?: { id: number; name: string; email: string };
  recipient_name: string;
  phone: string;
  shipping_address: string;
  status: string;
  total_amount: number;
  items_count?: number;
  items?: OrderItem[];
  created_at: string;
}

export interface StockConflict {
  product_id: number;
  product_name: string | null;
  requested_quantity: number;
  available_stock: number;
  reason: 'unavailable' | 'insufficient_stock';
  message: string;
}
