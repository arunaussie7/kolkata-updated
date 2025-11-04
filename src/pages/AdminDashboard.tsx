import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  LayoutDashboard, 
  Menu, 
  ShoppingBag, 
  Users, 
  BarChart3,
  LogOut,
  Plus,
  Edit,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { api, subscribeDbChange } from '@/lib/api';
import { Order, SecretCode, UserAccount, MenuItem } from '@/types';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [stocks, setStocks] = useState<any[]>([]);

  useEffect(() => {
    const load = () => {
      setOrders(api.getOrders());
      setUsers(api.getUsers());
      setMenu(api.getMenu());
      setStocks(api.getStocks());
    };
    load();
    return subscribeDbChange(load);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  const approveKitchenUser = (id: string, approve: boolean) => {
    api.approveKitchen(id, approve);
    toast.success(approve ? 'Kitchen approved' : 'Kitchen denied');
  };

  const markPaid = (id: string, paid: boolean) => {
    api.updateOrder(id, { paid });
    toast.success(paid ? 'Marked as paid' : 'Marked as unpaid');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-card border-r flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            SmartQR Admin
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'menu', label: 'Menu', icon: Menu },
            { id: 'orders', label: 'Orders', icon: ShoppingBag },
            { id: 'staff', label: 'Staff', icon: Users },
            { id: 'stocks', label: 'Stocks', icon: ShoppingBag },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'settings', label: 'Settings', icon: Edit },
          ].map(item => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                variant={selectedTab === item.id ? 'default' : 'ghost'}
                className="w-full justify-start gap-3"
                onClick={() => setSelectedTab(item.id)}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Button>
            );
          })}
        </nav>

        <div className="p-4 border-t">
          <Button variant="ghost" className="w-full gap-2" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">
            {selectedTab.charAt(0).toUpperCase() + selectedTab.slice(1)}
          </h2>
          <p className="text-muted-foreground">
            Manage your restaurant operations
          </p>
        </div>

        {/* Overview */}
        {selectedTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[ 
              { label: 'Total Orders', value: String(orders.length), change: '', color: 'text-primary' },
              { label: 'Menu Items', value: String(menu.length), change: '', color: 'text-purple-600' },
              { label: 'Stocks', value: String(stocks.length), change: '', color: 'text-accent' },
              { label: 'Kitchen Users', value: String(users.filter(u => u.role==='kitchen').length), change: '', color: 'text-blue-600' },
            ].map(stat => (
              <Card key={stat.label} className="p-6">
                <p className="text-sm text-muted-foreground mb-2">{stat.label}</p>
                <p className={`text-3xl font-bold ${stat.color} mb-1`}>{stat.value}</p>
                {!!stat.change && <p className="text-xs text-muted-foreground">{stat.change}</p>}
              </Card>
            ))}
          </div>
        )}

        {/* Menu Management */}
        {selectedTab === 'menu' && (
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">Menu Items</h3>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Item
                </Button>
              </div>
              
              <div className="space-y-3">
                {menu.map((m) => (
                  <div key={m.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                    <div>
                      <p className="font-semibold">{m.name}</p>
                      <p className="text-sm text-muted-foreground capitalize">{m.category} • ${m.price.toFixed(2)}</p>
                    </div>
                    <div className="flex gap-2 items-center">
                      <select
                        className="h-9 px-2 rounded-md border"
                        value={m.stockItemId || ''}
                        onChange={(e) => api.saveMenu({ ...m, stockItemId: e.target.value || undefined })}
                      >
                        <option value="">No stock</option>
                        {stocks.map((s: any) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                      <Input
                        type="number"
                        className="w-24"
                        placeholder="Usage"
                        value={m.stockUsage ?? ''}
                        onChange={(e) => api.saveMenu({ ...m, stockUsage: e.target.value ? parseFloat(e.target.value) : undefined })}
                      />
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => { api.deleteMenu(m.id); toast.success('Deleted'); }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Tables & QR Codes */}
        {selectedTab === 'tables' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 12 }, (_, i) => i + 1).map(num => (
              <Card key={num} className="p-6 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                  <QrCode className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Table {num}</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => generateQRCode(num.toString())}
                >
                  Generate QR Code
                </Button>
              </Card>
            ))}
          </div>
        )}

        {/* Analytics */}
        {selectedTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6">
                <p className="text-sm text-muted-foreground mb-2">Daily Orders</p>
                <p className="text-3xl font-bold text-primary">{orders.length}</p>
              </Card>
              <Card className="p-6">
                <p className="text-sm text-muted-foreground mb-2">Avg Order Value</p>
                <p className="text-3xl font-bold text-accent">—</p>
              </Card>
              <Card className="p-6">
                <p className="text-sm text-muted-foreground mb-2">Top Selling</p>
                <p className="text-xl font-bold">—</p>
              </Card>
            </div>
          </div>
        )}

        {/* Staff */}
        {selectedTab === 'staff' && (
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-6">Kitchen Registrations</h3>
            <div className="space-y-3">
              {users.filter(u => u.role === 'kitchen').map(u => (
                <div key={u.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div>
                    <p className="font-semibold">{u.email}</p>
                    <p className="text-sm text-muted-foreground">{u.approved ? 'Approved' : 'Pending'}</p>
                  </div>
                  <div className="flex gap-2">
                    {!u.approved && (
                      <>
                        <Button size="sm" onClick={() => approveKitchenUser(u.id, true)}>Accept</Button>
                        <Button size="sm" variant="destructive" onClick={() => approveKitchenUser(u.id, false)}>Deny</Button>
                      </>
                    )}
                    {u.approved && (
                      <Button size="sm" variant="ghost" onClick={() => approveKitchenUser(u.id, false)}>Remove</Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Stocks */}
        {selectedTab === 'stocks' && (
          <div className="space-y-6">
            <Card className="p-6 max-w-xl">
              <h3 className="text-xl font-semibold mb-6">Add Stock Item</h3>
              <div className="grid grid-cols-3 gap-3">
                <Input placeholder="Name" id="sName" className="col-span-1" />
                <Input placeholder="Category" id="sCat" className="col-span-1" />
                <Input type="number" placeholder="Quantity" id="sQty" className="col-span-1" />
              </div>
              <Button className="mt-4" onClick={() => {
                const name = (document.getElementById('sName') as HTMLInputElement).value;
                const category = (document.getElementById('sCat') as HTMLInputElement).value;
                const qty = parseFloat((document.getElementById('sQty') as HTMLInputElement).value || '0');
                if (!name || !category) { toast.error('Name and category required'); return; }
                api.addStock({ name, category, quantity: isNaN(qty) ? 0 : qty });
                toast.success('Stock item added');
              }}>Add</Button>
            </Card>

            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-4">Current Stock</h3>
              <div className="space-y-3">
                {stocks.map((s: any) => (
                  <div key={s.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                    <div>
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-sm text-muted-foreground">{s.category} • {s.quantity}</p>
                    </div>
                    <div className="flex gap-2">
                      <Input type="number" defaultValue={s.quantity} id={`qty-${s.id}`} className="w-24" />
                      <Button size="sm" onClick={() => {
                        const v = parseFloat((document.getElementById(`qty-${s.id}`) as HTMLInputElement).value || '0');
                        api.updateStock(s.id, { quantity: isNaN(v) ? s.quantity : v });
                        toast.success('Updated');
                      }}>Save</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Orders */}
        {selectedTab === 'orders' && (
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-6">Recent Orders</h3>
            <div className="space-y-3">
              {orders.map(order => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div>
                    <p className="font-semibold">{order.id}</p>
                    <p className="text-sm text-muted-foreground capitalize">{order.status}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">${order.total.toFixed(2)}</p>
                    <div className="mt-1">
                      <Button size="sm" variant={order.paid ? 'secondary' : 'default'} onClick={() => markPaid(order.id, !order.paid)}>
                        {order.paid ? 'Mark Unpaid' : 'Mark Paid'}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Settings */}
        {selectedTab === 'settings' && (
          <Card className="p-6 max-w-xl">
            <h3 className="text-xl font-semibold mb-6">Admin Settings</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Restaurant Name</Label>
                <Input defaultValue={api.getRestaurantName() || ''} id="restaurantName" />
              </div>
              <div className="space-y-2">
                <Label>Admin Email</Label>
                <Input placeholder="admin@restaurant.com" id="adminEmail" />
              </div>
              <div className="space-y-2">
                <Label>New Password</Label>
                <Input type="password" placeholder="••••••••" id="adminPassword" />
              </div>
              <Button
                onClick={() => {
                  const restaurantName = (document.getElementById('restaurantName') as HTMLInputElement).value;
                  const email = (document.getElementById('adminEmail') as HTMLInputElement).value;
                  const password = (document.getElementById('adminPassword') as HTMLInputElement).value;
                  api.updateAdminProfile({ restaurantName: restaurantName || undefined, email: email || undefined, password: password || undefined });
                  toast.success('Settings updated');
                }}
              >
                Save Changes
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
