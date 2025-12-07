import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { QrCode } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, subscribeDbChange } from '@/lib/api';

const Index = () => {
  const navigate = useNavigate();
  const [restaurantName, setRestaurantName] = useState<string>('Nexus Dine');

  useEffect(() => {
    const load = () => setRestaurantName(api.getRestaurantName() || 'Nexus Dine');
    load();
    return subscribeDbChange(load);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 border-b bg-card/70 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open Menu"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent shadow"
              onClick={() => navigate('/menu')}
            >
              <QrCode className="h-5 w-5 text-white" />
            </button>
            <span className="font-semibold tracking-tight">{restaurantName}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => navigate('/waiter')}>Waiter</Button>
            <Button variant="ghost" onClick={() => navigate('/login')}>Staff</Button>
            <Button onClick={() => navigate('/menu')}>Menu</Button>
          </div>
        </div>
      </div>

      {/* Hero */}
      <div className="container mx-auto px-4 py-16">
        <Card className="p-12 md:p-16 text-center bg-gradient-to-r from-primary/10 via-background to-accent/10 border-primary/20 shadow-sm">
          <div className="mx-auto mb-6 inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-primary to-accent">
            <QrCode className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Welcome
          </h2>
          <p className="text-base md:text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Scan and order in seconds. Tap Menu to start your order.
          </p>
          <div className="flex gap-3 justify-center">
            <Button size="lg" onClick={() => navigate('/menu')}>Browse Menu</Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Index;
