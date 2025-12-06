import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Plus, LogIn } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { MenuItem } from '@/types';
import { api, subscribeDbChange } from '@/lib/api';

const CATEGORIES = ['All', 'starter', 'main course', 'sides/chakna', 'roti', 'soft drinks/beverages', 'liquor'] as const;

const CustomerMenu = () => {
  const navigate = useNavigate();
  const { items, addItem, total } = useCart();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [menu, setMenu] = useState<MenuItem[]>([]);

  useEffect(() => {
    const load = () => setMenu(api.getMenu());
    load();
    return subscribeDbChange(load);
  }, []);

  const categories = CATEGORIES;
  const filteredMenu = selectedCategory === 'All' 
    ? menu 
    : menu.filter(item => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <div className="bg-card border-b sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Menu</h1>
              <p className="text-muted-foreground text-sm">Select items to order</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => navigate(`/login`)}
                className="gap-2"
              >
                <LogIn className="h-4 w-4" />
                Staff Login
              </Button>
              <Button
                onClick={() => navigate(`/cart`)}
                className="gap-2"
                disabled={items.length === 0}
              >
                <ShoppingCart className="h-5 w-5" />
                {items.length > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {items.length}
                  </Badge>
                )}
                ₹{total.toFixed(2)}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map(category => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              onClick={() => setSelectedCategory(category)}
              className="whitespace-nowrap"
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <div className="container mx-auto px-4 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMenu.map(item => (
            <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow animate-fade-in">
              <div className="aspect-video overflow-hidden bg-muted">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-lg">{item.name}</h3>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                  <Badge variant="secondary" className="capitalize">{item.category}</Badge>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xl font-bold text-primary">₹{item.price.toFixed(2)}</span>
                  <Button
                    size="sm"
                    onClick={() => addItem(item)}
                    className="gap-1"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomerMenu;
