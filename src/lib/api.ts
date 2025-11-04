import { db, addMenuItem, upsertMenuItem, deleteMenuItem, createOrder, updateOrder, registerKitchenPending, login, updateAdminProfile, addStock, updateStock, approveKitchen, applyStockForOrder } from '@/lib/db';
import { MenuItem, Order, UserAccount, StockItem } from '@/types';

export const queryKeys = {
  menu: ['menu'] as const,
  orders: ['orders'] as const,
  users: ['users'] as const,
  stocks: ['stocks'] as const,
};

export const api = {
  // Reads
  getMenu(): MenuItem[] {
    return db.get().menu;
  },
  getOrders(): Order[] {
    return db.get().orders;
  },
  getUsers(): UserAccount[] {
    return db.get().users;
  },
  getStocks(): StockItem[] {
    return db.get().stocks;
  },
  getRestaurantName(): string | undefined {
    return db.get().restaurantName;
  },

  // Writes
  addMenu(item: Omit<MenuItem, 'id'>) {
    return addMenuItem(item);
  },
  saveMenu(item: MenuItem) {
    return upsertMenuItem(item);
  },
  deleteMenu(id: string) {
    return deleteMenuItem(id);
  },
  createOrder(payload: Omit<Order, 'id' | 'timestamp' | 'paid'> & { paid?: boolean }) {
    return createOrder(payload);
  },
  updateOrder(orderId: string, updates: Partial<Order>) {
    return updateOrder(orderId, updates);
  },
  registerKitchen(email: string, password: string) {
    return registerKitchenPending(email, password);
  },
  login(email: string, password: string) {
    return login(email, password);
  },
  updateAdminProfile(p: { email?: string; password?: string; restaurantName?: string }) {
    return updateAdminProfile(p);
  },
  addStock(item: Omit<StockItem, 'id'>) { return addStock(item); },
  updateStock(stockId: string, updates: Partial<StockItem>) { return updateStock(stockId, updates); },
  approveKitchen(userId: string, approve: boolean) { return approveKitchen(userId, approve); },
  applyStockForOrder(orderId: string) { return applyStockForOrder(orderId); },
};

// Cross-tab change subscription helper
export function subscribeDbChange(cb: () => void) {
  const handler = (e: StorageEvent) => {
    if (!e.key) return;
    cb();
  };
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

