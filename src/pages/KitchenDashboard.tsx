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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Kitchen Dashboard</h1>
            <p className="text-muted-foreground text-sm mt-1">Manage orders and menu</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-8">
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="menu">Menu</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="space-y-4">
            {orders.length === 0 ? (
              <Card className="p-12 text-center">
                <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground text-lg">No orders yet</p>
                <p className="text-sm text-muted-foreground mt-2">New orders will appear here</p>
              </Card>
            ) : (
              <div className="grid gap-6">
                {orders.map(order => (
                  <Card key={order.id} className="p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold">Order {order.id}</h3>
                          <Badge 
                            variant={order.status === 'pending' ? 'destructive' : order.status === 'ready' ? 'default' : 'secondary'}
                            className="capitalize"
                          >
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {order.customerName && <span className="font-medium text-foreground">Customer: {order.customerName} • </span>}
                          {new Date(order.timestamp).toLocaleString()}
                        </p>
                      </div>
                      {getStatusButton(order)}
                    </div>

                    <div className="space-y-2 mb-4 bg-muted/50 p-4 rounded-lg">
                      {order.items.map(item => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span className="font-medium">{item.quantity}x {item.name}</span>
                          <span className="text-muted-foreground">₹{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Total</p>
                          <p className="text-2xl font-bold text-primary">₹{order.total.toFixed(2)}</p>
                        </div>
                        <Badge variant={order.paid ? 'default' : 'destructive'} className="text-sm px-3 py-1">
                          {order.paid ? 'Paid' : 'Pending Payment'}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="menu" className="space-y-6">
            <Card className="p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-6">Add New Menu Item</h2>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Item Name *</Label>
                    <Input
                      placeholder="e.g., Grilled Salmon"
                      value={newItem.name}
                      onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Price (₹) *</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={newItem.price}
                      onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Category *</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input
                    placeholder="https://..."
                    value={newItem.image}
                    onChange={(e) => setNewItem({ ...newItem, image: e.target.value })}
                  />
                </div>

                <Button onClick={handleAddMenuItem} className="w-full gap-2" size="lg">
                  <Plus className="h-4 w-4" />
                  Add Menu Item
                </Button>
              </div>
            </Card>

            <div>
              <h3 className="text-lg font-semibold mb-4">Current Menu Items</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {menu.map(m => (
                  <Card key={m.id} className="p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-base">{m.name}</p>
                        <p className="text-xs text-muted-foreground capitalize mt-1">{m.category}</p>
                        {m.description && (
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{m.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t">
                      <Badge variant="secondary" className="text-sm">₹{m.price.toFixed(2)}</Badge>
                      <Button variant="ghost" size="icon" onClick={() => { api.deleteMenu(m.id); toast.success('Deleted'); }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default KitchenDashboard;
