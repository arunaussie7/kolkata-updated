import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { api } from '@/lib/api';
import { toast } from 'sonner';

const Payment = () => {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCart();

  const billLines = useMemo(() => items.map(i => ({ name: i.name, qty: i.quantity, amount: i.price * i.quantity })), [items]);

  useEffect(() => {
    if (items.length === 0) {
      navigate('/menu');
    }
  }, [items.length, navigate]);

  const handlePayAtCounter = () => {
    const order = api.createOrder({
      items: items,
      total: total,
      status: 'pending',
      paid: false,
    });
    clearCart();
    toast.success('Order placed. Pay at counter.');
    navigate(`/track/${order.id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-3xl font-bold mb-6">Payment</h1>
        <Card className="p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Bill Summary</h2>
          <div className="space-y-2">
            {billLines.map((l, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span>{l.qty}x {l.name}</span>
                <span>₹{l.amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t mt-4 pt-4 flex justify-between font-bold">
            <span>Total</span>
            <span className="text-primary">₹{total.toFixed(2)}</span>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Payment Options</h2>
          <Button className="w-full h-12 text-lg" onClick={handlePayAtCounter}>
            Pay at Counter
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default Payment;

