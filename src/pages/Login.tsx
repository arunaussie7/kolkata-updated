import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChefHat, Shield, User } from 'lucide-react';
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 p-4">
      <Card className="w-full max-w-md p-8 shadow-xl border-0">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-600 mb-4">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            SWAT Hospitality
          </h1>
          <p className="text-gray-600 text-sm">Sign in to access your dashboard</p>
        </div>

        <Tabs defaultValue="admin" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6 bg-gray-100">
            <TabsTrigger 
              value="admin" 
              className="gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
            >
              <Shield className="h-4 w-4" />
              Admin
            </TabsTrigger>
            <TabsTrigger 
              value="kitchen" 
              className="gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
            >
              <ChefHat className="h-4 w-4" />
              Kitchen
            </TabsTrigger>
          </TabsList>

          <TabsContent value="admin" className="space-y-5 mt-6">
            <div className="space-y-2">
              <Label htmlFor="admin-email" className="text-sm font-medium text-gray-700">Email Address</Label>
              <Input
                id="admin-email"
                type="email"
                placeholder="admin@restaurant.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-password" className="text-sm font-medium text-gray-700">Password</Label>
              <Input
                id="admin-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11"
              />
            </div>
            <Button 
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm" 
              onClick={() => handleLogin('admin')}
            >
              Sign in as Admin
            </Button>
          </TabsContent>

          <TabsContent value="kitchen" className="space-y-5 mt-6">
            <div className="space-y-2">
              <Label htmlFor="kitchen-email" className="text-sm font-medium text-gray-700">Email Address</Label>
              <Input
                id="kitchen-email"
                type="email"
                placeholder="kitchen@restaurant.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kitchen-password" className="text-sm font-medium text-gray-700">Password</Label>
              <Input
                id="kitchen-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11"
              />
            </div>
            <Button 
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm" 
              onClick={() => handleLogin('kitchen')}
            >
              Sign in as Kitchen Staff
            </Button>
            <p className="text-xs text-gray-600 text-center mt-4">
              New kitchen staff? <Link to="/signup" className="text-blue-600 hover:text-blue-700 font-medium underline">Sign up here</Link>
            </p>
          </TabsContent>
        </Tabs>

        {/* Waiter Portal Link */}
        <div className="mt-6 pt-6 border-t">
          <Button
            variant="outline"
            className="w-full h-11 border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
            onClick={() => navigate('/waiter')}
          >
            <User className="h-4 w-4 mr-2" />
            Go to Waiter Portal
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Login;
