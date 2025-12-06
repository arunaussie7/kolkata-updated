import { DatabaseSchema, UserAccount, MenuItem, Order, StockItem } from '@/types';

const STORAGE_KEY = 'nexus_dine_db_v1';

function readDb(): DatabaseSchema {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial: DatabaseSchema = {
      users: [
        {
          id: crypto.randomUUID(),
          email: 'admin@restaurant.com',
          passwordHash: hash('admin'),
          role: 'admin',
          createdAt: new Date().toISOString(),
        },
      ],
      menu: [
        {
          id: crypto.randomUUID(),
          name: 'Butter Chicken',
          description: 'Creamy tomato-based curry with tender chicken pieces, served with basmati rice',
          price: 350,
          category: 'main course',
          image: 'https://images.unsplash.com/photo-1563379091339-03246963d29c?w=800&h=600&fit=crop',
        },
        {
          id: crypto.randomUUID(),
          name: 'Paneer Tikka',
          description: 'Marinated cottage cheese cubes grilled to perfection with spices',
          price: 280,
          category: 'starter',
          image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&h=600&fit=crop',
        },
        {
          id: crypto.randomUUID(),
          name: 'Garlic Naan',
          description: 'Freshly baked flatbread with garlic and butter',
          price: 60,
          category: 'roti',
          image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&h=600&fit=crop',
        },
        {
          id: crypto.randomUUID(),
          name: 'Samosa',
          description: 'Crispy fried pastry filled with spiced potatoes and peas',
          price: 40,
          category: 'sides/chakna',
          image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&h=600&fit=crop',
        },
        {
          id: crypto.randomUUID(),
          name: 'Mango Lassi',
          description: 'Refreshing yogurt drink with sweet mango pulp',
          price: 80,
          category: 'soft drinks/beverages',
          image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=800&h=600&fit=crop',
        },
      ],
      orders: [],
      stocks: [],
      restaurantName: 'Your Restaurant',
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    const parsed = JSON.parse(raw) as DatabaseSchema;
    return parsed;
  } catch {
    const fallback: DatabaseSchema = { users: [], menu: [], orders: [], stocks: [] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    return fallback;
  }
}

function writeDb(db: DatabaseSchema) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  // Broadcast change for other tabs/components
  window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: JSON.stringify(db) }));
}

export function hash(value: string): string {
  // Simple non-cryptographic hash (placeholder). In production use a real backend + bcrypt/argon2.
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h << 5) - h + value.charCodeAt(i);
  return String(h >>> 0);
}

export const db = {
  get(): DatabaseSchema {
    return readDb();
  },
  save(next: DatabaseSchema) {
    writeDb(next);
  },
  reset() {
    writeDb({ users: [], menu: [], orders: [], stocks: [] });
  },
};

// Convenience helpers

export function addMenuItem(item: Omit<MenuItem, 'id'>): MenuItem {
  const snapshot = readDb();
  const withId: MenuItem = { ...item, id: crypto.randomUUID() };
  snapshot.menu.push(withId);
  writeDb(snapshot);
  return withId;
}

export function upsertMenuItem(item: MenuItem) {
  const snapshot = readDb();
  const idx = snapshot.menu.findIndex(m => m.id === item.id);
  if (idx >= 0) snapshot.menu[idx] = item; else snapshot.menu.push(item);
  writeDb(snapshot);
}

export function deleteMenuItem(itemId: string) {
  const snapshot = readDb();
  snapshot.menu = snapshot.menu.filter(m => m.id !== itemId);
  writeDb(snapshot);
}

export function createOrder(order: Omit<Order, 'id' | 'timestamp' | 'paid'> & { paid?: boolean }): Order {
  const snapshot = readDb();
  const withId: Order = {
    ...order,
    id: 'ORD-' + Date.now(),
    timestamp: new Date(),
    paid: order.paid ?? false,
  };
  snapshot.orders.unshift(withId);
  writeDb(snapshot);
  return withId;
}

export function updateOrder(orderId: string, updates: Partial<Order>) {
  const snapshot = readDb();
  const idx = snapshot.orders.findIndex(o => o.id === orderId);
  if (idx === -1) return;
  snapshot.orders[idx] = { ...snapshot.orders[idx], ...updates };
  writeDb(snapshot);
}

export function registerKitchenPending(email: string, password: string): { ok: boolean; error?: string } {
  const snapshot = readDb();
  if (snapshot.users.some(u => u.email === email)) return { ok: false, error: 'Email already exists' };
  const user: UserAccount = {
    id: crypto.randomUUID(),
    email,
    passwordHash: hash(password),
    role: 'kitchen',
    createdAt: new Date().toISOString(),
    approved: false,
  };
  snapshot.users.push(user);
  writeDb(snapshot);
  return { ok: true };
}

export function approveKitchen(userId: string, approve: boolean) {
  const snapshot = readDb();
  const idx = snapshot.users.findIndex(u => u.id === userId && u.role === 'kitchen');
  if (idx !== -1) {
    if (!approve) {
      snapshot.users.splice(idx, 1);
    } else {
      snapshot.users[idx].approved = true;
    }
    writeDb(snapshot);
  }
}

export function login(email: string, password: string): { ok: boolean; role?: 'admin' | 'kitchen'; userId?: string } {
  const snapshot = readDb();
  const found = snapshot.users.find(u => u.email === email && u.passwordHash === hash(password));
  if (!found) return { ok: false };
  if (found.role === 'kitchen' && !found.approved) return { ok: false };
  return { ok: true, role: found.role, userId: found.id };
}

export function ensureAdminCode() {
  const snapshot = readDb();
  if (!snapshot.users.some(u => u.role === 'admin')) {
    snapshot.users.push({
      id: crypto.randomUUID(),
      email: 'admin@restaurant.com',
      passwordHash: hash('admin'),
      role: 'admin',
      createdAt: new Date().toISOString(),
    });
    writeDb(snapshot);
  }
}

export function updateAdminProfile({ email, password, restaurantName }: { email?: string; password?: string; restaurantName?: string }) {
  const snapshot = readDb();
  const adminIdx = snapshot.users.findIndex(u => u.role === 'admin');
  if (adminIdx !== -1) {
    if (email) snapshot.users[adminIdx].email = email;
    if (password) snapshot.users[adminIdx].passwordHash = hash(password);
  }
  if (restaurantName !== undefined) snapshot.restaurantName = restaurantName;
  writeDb(snapshot);
}

// Stocks
export function addStock(item: Omit<StockItem, 'id'>): StockItem {
  const snapshot = readDb();
  const withId: StockItem = { ...item, id: crypto.randomUUID() };
  snapshot.stocks.push(withId);
  writeDb(snapshot);
  return withId;
}

export function updateStock(stockId: string, updates: Partial<StockItem>) {
  const snapshot = readDb();
  const idx = snapshot.stocks.findIndex(s => s.id === stockId);
  if (idx !== -1) {
    snapshot.stocks[idx] = { ...snapshot.stocks[idx], ...updates };
    writeDb(snapshot);
  }
}

export function applyStockForOrder(orderId: string) {
  const snapshot = readDb();
  const ord = snapshot.orders.find(o => o.id === orderId);
  if (!ord) return;
  for (const it of ord.items) {
    const menu = snapshot.menu.find(m => m.id === it.id);
    if (!menu || !menu.stockItemId || !menu.stockUsage) continue;
    const stock = snapshot.stocks.find(s => s.id === menu.stockItemId);
    if (!stock) continue;
    stock.quantity = Math.max(0, stock.quantity - (menu.stockUsage * it.quantity));
  }
  writeDb(snapshot);
}

