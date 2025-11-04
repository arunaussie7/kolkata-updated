import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChefHat, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (expected: 'admin' | 'kitchen') => {
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }
    const res = api.login(email, password);
    if (!res.ok || res.role !== expected) {
      toast.error(expected === 'kitchen' ? 'Invalid or not yet approved' : 'Invalid credentials for selected role');
      return;
    }
    localStorage.setItem('userRole', res.role!);
    toast.success(`Logged in as ${res.role}`);
    navigate(res.role === 'admin' ? '/admin' : '/kitchen');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            SmartQR Order System
          </h1>
          <p className="text-muted-foreground mt-2">Sign in to continue</p>
        </div>

        <Tabs defaultValue="admin" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="admin" className="gap-2">
              <Shield className="h-4 w-4" />
              Admin
            </TabsTrigger>
            <TabsTrigger value="kitchen" className="gap-2">
              <ChefHat className="h-4 w-4" />
              Kitchen
            </TabsTrigger>
          </TabsList>

          <TabsContent value="admin" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email</Label>
              <Input
                id="admin-email"
                type="email"
                placeholder="admin@restaurant.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button 
              className="w-full" 
              onClick={() => handleLogin('admin')}
            >
              Sign in as Admin
            </Button>
          </TabsContent>

          <TabsContent value="kitchen" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="kitchen-email">Email</Label>
              <Input
                id="kitchen-email"
                type="email"
                placeholder="kitchen@restaurant.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kitchen-password">Password</Label>
              <Input
                id="kitchen-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button 
              className="w-full" 
              onClick={() => handleLogin('kitchen')}
            >
              Sign in as Kitchen Staff
            </Button>
            <p className="text-xs text-muted-foreground text-center mt-2">
              New kitchen staff? <Link to="/signup" className="underline">Sign up</Link>
            </p>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
};

export default Login;
