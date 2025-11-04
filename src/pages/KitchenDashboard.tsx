import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LogOut, Plus, CheckCircle, Clock, ChefHat, Truck, Trash2 } from 'lucide-react';
import { Order, OrderStatus, MenuItem } from '@/types';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { api, subscribeDbChange } from '@/lib/api';

const KitchenDashboard = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);

  const [newItem, setNewItem] = useState({
    name: '',
    price: '',
    category: 'starter',
    description: '',
    image: '',
  });

  useEffect(() => {
    const load = () => {
      setOrders(api.getOrders());
      setMenu(api.getMenu());
    };
    load();
    return subscribeDbChange(load);
  }, []);

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    api.updateOrder(orderId, { status: newStatus });
    toast.success(`Order ${orderId} updated to ${newStatus}`);
  };

  const handleAddMenuItem = () => {
    if (!newItem.name || !newItem.price || !newItem.category) {
      toast.error('Please fill all required fields');
      return;
    }
    const priceNum = parseFloat(newItem.price as unknown as string);
    if (Number.isNaN(priceNum)) {
      toast.error('Invalid price');
      return;
    }
    api.addMenu({
      name: newItem.name,
      price: priceNum,
      category: newItem.category as any,
      description: newItem.description,
      image: newItem.image || 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400',
    });
    toast.success('Menu item added successfully');
    setNewItem({ name: '', price: '', category: 'starter', description: '', image: '' });
  };

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  const getStatusButton = (order: Order) => {
    const statusFlow: { [key in OrderStatus]: { next: OrderStatus; label: string; icon: any; onAdvance?: () => void } } = {
      pending: { next: 'approved', label: 'Approve', icon: CheckCircle },
      approved: { next: 'preparing', label: 'Start Preparing', icon: ChefHat },
      preparing: { next: 'ready', label: 'Mark Ready', icon: Truck },
      ready: { next: 'served', label: 'Served', icon: CheckCircle },
      served: { next: 'served', label: 'Completed', icon: CheckCircle },
    };

    const config = statusFlow[order.status];
    const Icon = config.icon;

    if (order.status === 'served') {
      return null;
    }

    return (
      <Button
        size="sm"
        onClick={() => {
          if (order.status === 'pending') {
            api.applyStockForOrder(order.id);
          }
          updateOrderStatus(order.id, config.next);
        }}
        className="gap-2"
      >
        <Icon className="h-4 w-4" />
        {config.label}
      </Button>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Kitchen Dashboard</h1>
            <p className="text-slate-400 text-sm">Manage orders and menu</p>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="gap-2">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="menu">Menu</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="space-y-4">
            {orders.length === 0 ? (
              <Card className="p-12 text-center bg-slate-900 border-slate-800">
                <Clock className="h-12 w-12 mx-auto mb-4 text-slate-600" />
                <p className="text-slate-400">No orders yet</p>
              </Card>
            ) : (
              <div className="grid gap-4">
                {orders.map(order => (
                  <Card key={order.id} className="p-6 bg-slate-900 border-slate-800">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold">Order</h3>
                          <Badge 
                            variant={order.status === 'pending' ? 'destructive' : 'secondary'}
                            className="capitalize"
                          >
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-400">Order ID: {order.id} • {new Date(order.timestamp).toLocaleTimeString()}</p>
                      </div>
                      {getStatusButton(order)}
                    </div>

                    <div className="space-y-2 mb-4">
                      {order.items.map(item => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span>{item.quantity}x {item.name}</span>
                          <span className="text-slate-400">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-slate-800">
                      <div className="flex justify-between font-bold">
                        <span>Total</span>
                        <span className="text-primary">${order.total.toFixed(2)}</span>
                      </div>
                      <div className="mt-2">
                        <Badge variant={order.paid ? 'secondary' : 'destructive'}>{order.paid ? 'Paid' : 'Pending Payment'}</Badge>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="menu">
            <Card className="p-6 bg-slate-900 border-slate-800">
              <h2 className="text-xl font-bold mb-6">Add New Menu Item</h2>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Item Name *</Label>
                    <Input
                      placeholder="e.g., Grilled Salmon"
                      value={newItem.name}
                      onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                      className="bg-slate-800 border-slate-700"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Price *</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={newItem.price}
                      onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                      className="bg-slate-800 border-slate-700"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Category *</Label>
                  <select
                    className="bg-slate-800 border border-slate-700 rounded-md h-10 px-3 w-full"
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  >
                    {['starter', 'main course', 'sides/chakna', 'roti', 'soft drinks/beverages', 'liquor'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Describe the dish..."
                    value={newItem.description}
                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                    className="bg-slate-800 border-slate-700"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input
                    placeholder="https://..."
                    value={newItem.image}
                    onChange={(e) => setNewItem({ ...newItem, image: e.target.value })}
                    className="bg-slate-800 border-slate-700"
                  />
                </div>

                <Button onClick={handleAddMenuItem} className="w-full gap-2">
                  <Plus className="h-4 w-4" />
                  Add Menu Item
                </Button>
              </div>
            </Card>

            <div className="grid md:grid-cols-2 gap-4 mt-4">
              {menu.map(m => (
                <Card key={m.id} className="p-4 bg-slate-900 border-slate-800">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold">{m.name}</p>
                      <p className="text-xs text-slate-400 capitalize">{m.category}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge>${m.price.toFixed(2)}</Badge>
                      <Button variant="ghost" size="icon" onClick={() => { api.deleteMenu(m.id); toast.success('Deleted'); }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default KitchenDashboard;
