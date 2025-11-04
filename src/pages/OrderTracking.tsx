import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, CheckCircle2, Clock, ChefHat, Truck } from 'lucide-react';
import { OrderStatus } from '@/types';
import { api, subscribeDbChange } from '@/lib/api';

const OrderTracking = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<OrderStatus>('pending');

  useEffect(() => {
    const update = () => {
      const ord = api.getOrders().find(o => o.id === orderId);
      if (ord) setStatus(ord.status);
    };
    update();
    return subscribeDbChange(update);
  }, [orderId]);

  const statusSteps = [
    { status: 'pending', label: 'Order Received', icon: Clock },
    { status: 'approved', label: 'Kitchen Accepted', icon: CheckCircle2 },
    { status: 'preparing', label: 'Preparing', icon: ChefHat },
    { status: 'ready', label: 'Ready to Serve', icon: Truck },
  ];

  const currentIndex = statusSteps.findIndex(s => s.status === status);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <Button
          variant="ghost"
          onClick={() => navigate(`/menu`)}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Menu
        </Button>

        <Card className="p-6 mb-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-accent/20 rounded-full mb-4">
            <CheckCircle2 className="h-8 w-8 text-accent" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Order Placed Successfully!</h1>
          <p className="text-muted-foreground mb-4">Order ID: {orderId}</p>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">Order Status</h2>
          
          <div className="space-y-6">
            {statusSteps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentIndex;
              const isCompleted = index < currentIndex;
              
              return (
                <div key={step.status} className="flex items-center gap-4">
                  <div className={`
                    flex items-center justify-center w-12 h-12 rounded-full transition-all
                    ${isActive ? 'bg-primary text-primary-foreground animate-scale-in' : ''}
                    ${isCompleted ? 'bg-accent text-accent-foreground' : ''}
                    ${!isActive && !isCompleted ? 'bg-muted text-muted-foreground' : ''}
                  `}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <p className={`font-semibold ${isActive ? 'text-primary' : ''}`}>
                      {step.label}
                    </p>
                    {isActive && (
                      <p className="text-sm text-muted-foreground animate-fade-in">
                        In progress...
                      </p>
                    )}
                    {isCompleted && (
                      <p className="text-sm text-accent animate-fade-in">Completed</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {status === 'ready' && (
          <Card className="p-6 mt-6 bg-gradient-to-r from-accent/10 to-primary/10 border-accent/20 animate-fade-in">
            <p className="text-center text-lg font-semibold">
              🎉 Your order is ready! Please collect from the counter.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default OrderTracking;
