import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  LayoutDashboard, 
  Menu, 
  ShoppingBag, 
  Users, 
  LogOut,
  Plus,
  Edit,
  Trash2,
  Package
} from 'lucide-react';
import { toast } from 'sonner';
import { api, subscribeDbChange } from '@/lib/api';
import { Order, UserAccount, MenuItem } from '@/types';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [stocks, setStocks] = useState<any[]>([]);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    price: '',
    available: true,
    temporarilyStopped: false,
  });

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

  const handleEditClick = (item: MenuItem) => {
    setEditingItem(item);
    setEditForm({
      name: item.name,
      price: item.price.toString(),
      available: item.available !== false,
      temporarilyStopped: item.temporarilyStopped === true,
    });
  };

  const handleSaveEdit = () => {
    if (!editingItem) return;
    if (!editForm.name || !editForm.price) {
      toast.error('Name and price are required');
      return;
    }
    const priceNum = parseFloat(editForm.price);
    if (isNaN(priceNum)) {
      toast.error('Invalid price');
      return;
    }
    api.saveMenu({
      ...editingItem,
      name: editForm.name,
      price: priceNum,
      available: editForm.available,
      temporarilyStopped: editForm.temporarilyStopped,
    });
    toast.success('Menu item updated');
    setEditingItem(null);
  };

  const handleStockChange = (item: MenuItem, hasStock: boolean) => {
    api.saveMenu({
      ...item,
      stockItemId: hasStock ? (item.stockItemId || '') : undefined,
      stockUsage: hasStock ? (item.stockUsage || 1) : undefined,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-card border-r flex flex-col shadow-sm">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-blue-600">
            SWAT Hospitality
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'menu', label: 'Menu', icon: Menu },
            { id: 'orders', label: 'Orders', icon: ShoppingBag },
            { id: 'staff', label: 'Staff', icon: Users },
            { id: 'stocks', label: 'Stocks', icon: Package },
          ].map(item => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                variant={selectedTab === item.id ? 'default' : 'ghost'}
                className={`w-full justify-start gap-3 ${selectedTab === item.id ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}`}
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
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[ 
                { label: 'Total Orders', value: String(orders.length), icon: ShoppingBag, color: 'bg-blue-100 text-blue-600' },
                { label: 'Menu Items', value: String(menu.length), icon: Menu, color: 'bg-purple-100 text-purple-600' },
                { label: 'Stocks', value: String(stocks.length), icon: Package, color: 'bg-green-100 text-green-600' },
                { label: 'Kitchen Users', value: String(users.filter(u => u.role==='kitchen').length), icon: Users, color: 'bg-orange-100 text-orange-600' },
              ].map(stat => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label} className="p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">{stat.label}</p>
                        <p className="text-3xl font-bold">{stat.value}</p>
                      </div>
                      <div className={`p-3 rounded-lg ${stat.color}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Orders</h3>
                <div className="space-y-3">
                  {orders.slice(0, 5).map(order => (
                    <div key={order.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{order.id}</p>
                        <p className="text-xs text-muted-foreground capitalize">{order.status}</p>
                      </div>
                      <p className="font-semibold text-blue-600">₹{order.total.toFixed(2)}</p>
                    </div>
                  ))}
                  {orders.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No orders yet</p>
                  )}
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Menu Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Items</span>
                    <span className="font-semibold">{menu.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Available</span>
                    <span className="font-semibold text-green-600">{menu.filter(m => m.available !== false).length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Temporarily Stopped</span>
                    <span className="font-semibold text-orange-600">{menu.filter(m => m.temporarilyStopped === true).length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Not Available</span>
                    <span className="font-semibold text-red-600">{menu.filter(m => m.available === false).length}</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Menu Management */}
        {selectedTab === 'menu' && (
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">Menu Items</h3>
                <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4" />
                  Add Item
                </Button>
              </div>
              
              <div className="space-y-3">
                {menu.map((m) => (
                  <div key={m.id} className="flex items-center justify-between p-4 bg-muted rounded-lg hover:bg-muted/80 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{m.name}</p>
                        {m.temporarilyStopped && (
                          <span className="text-xs px-2 py-0.5 bg-orange-100 text-orange-700 rounded">Temporarily Stopped</span>
                        )}
                        {m.available === false && (
                          <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded">Not Available</span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground capitalize">{m.category} • ₹{m.price.toFixed(2)}</p>
                    </div>
                    <div className="flex gap-2 items-center">
                      <select
                        className="h-9 px-3 rounded-md border bg-background"
                        value={m.stockItemId ? 'stock' : 'nostock'}
                        onChange={(e) => handleStockChange(m, e.target.value === 'stock')}
                      >
                        <option value="nostock">No Stock</option>
                        <option value="stock">Stock</option>
                      </select>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
                        onClick={() => handleEditClick(m)}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Modify
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => { api.deleteMenu(m.id); toast.success('Deleted'); }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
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
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => approveKitchenUser(u.id, true)}>Accept</Button>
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
              <Button className="mt-4 bg-blue-600 hover:bg-blue-700" onClick={() => {
                const name = (document.getElementById('sName') as HTMLInputElement).value;
                const category = (document.getElementById('sCat') as HTMLInputElement).value;
                const qty = parseFloat((document.getElementById('sQty') as HTMLInputElement).value || '0');
                if (!name || !category) { toast.error('Name and category required'); return; }
                api.addStock({ name, category, quantity: isNaN(qty) ? 0 : qty });
                toast.success('Stock item added');
                (document.getElementById('sName') as HTMLInputElement).value = '';
                (document.getElementById('sCat') as HTMLInputElement).value = '';
                (document.getElementById('sQty') as HTMLInputElement).value = '';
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
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => {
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
                    <p className="font-semibold">₹{order.total.toFixed(2)}</p>
                    <div className="mt-1">
                      <Button 
                        size="sm" 
                        className={order.paid ? 'bg-gray-600 hover:bg-gray-700' : 'bg-blue-600 hover:bg-blue-700'} 
                        onClick={() => markPaid(order.id, !order.paid)}
                      >
                        {order.paid ? 'Mark Unpaid' : 'Mark Paid'}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Edit Menu Item Dialog */}
      <Dialog open={editingItem !== null} onOpenChange={(open) => !open && setEditingItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modify Menu Item</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Item Name *</Label>
              <Input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Item name"
              />
            </div>
            <div className="space-y-2">
              <Label>Price (₹) *</Label>
              <Input
                type="number"
                value={editForm.price}
                onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label>Availability</Label>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={editForm.available && !editForm.temporarilyStopped}
                    onChange={() => setEditForm({ ...editForm, available: true, temporarilyStopped: false })}
                  />
                  <span>Available</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={!editForm.available && !editForm.temporarilyStopped}
                    onChange={() => setEditForm({ ...editForm, available: false, temporarilyStopped: false })}
                  />
                  <span>Not Available</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={editForm.temporarilyStopped}
                    onChange={() => setEditForm({ ...editForm, available: true, temporarilyStopped: true })}
                  />
                  <span>Temporarily Stopped</span>
                </label>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-4">
              <Button variant="outline" onClick={() => setEditingItem(null)}>Cancel</Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSaveEdit}>Save Changes</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
