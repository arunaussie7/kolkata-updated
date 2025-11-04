import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { api } from '@/lib/api';

const Signup = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = () => {
    if (!email || !password) {
      toast.error('Please fill all fields');
      return;
    }
    setLoading(true);
    const res = api.registerKitchen(email, password);
    setLoading(false);
    if (!res.ok) {
      toast.error(res.error || 'Registration failed');
      return;
    }
    toast.success('Registration submitted. Await admin approval.');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <h1 className="text-2xl font-bold mb-6">Kitchen Signup</h1>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="kitchen@restaurant.com" />
          </div>
          <div className="space-y-2">
            <Label>Password</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <Button className="w-full" onClick={onSubmit} disabled={loading}>{loading ? 'Signing up...' : 'Sign up'}</Button>
        </div>
      </Card>
    </div>
  );
};

export default Signup;

