export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  image: string;
  // Optional stock linkage for automatic deductions
  stockItemId?: string;
  stockUsage?: number; // how many stock units per one menu item
  available?: boolean; // available/not available
  temporarilyStopped?: boolean; // temporarily stopped
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  timestamp: Date;
  paid: boolean;
  customerName?: string;
}

export type OrderStatus = 'pending' | 'approved' | 'preparing' | 'ready' | 'served';

export type UserRole = 'admin' | 'kitchen';

export type MenuCategory =
  | 'starter'
  | 'main course'
  | 'sides/chakna'
  | 'roti'
  | 'soft drinks/beverages'
  | 'liquor';

export interface UserAccount {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
  approved?: boolean; // for kitchen users
}

export interface StockItem {
  id: string;
  name: string;
  category: string;
  quantity: number; // available units
}

export interface DatabaseSchema {
  users: UserAccount[];
  menu: MenuItem[];
  orders: Order[];
  stocks: StockItem[];
  restaurantName?: string;
}
