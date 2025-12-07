import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ChefHat } from 'lucide-react';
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 p-4">
      <Card className="w-full max-w-md p-8 shadow-xl border-0">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-600 mb-4">
            <ChefHat className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Kitchen Registration
          </h1>
          <p className="text-gray-600 text-sm">Register for kitchen staff access</p>
        </div>
        <div className="space-y-5">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Email Address</Label>
            <Input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="kitchen@restaurant.com"
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Password</Label>
            <Input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="Enter your password"
              className="h-11"
            />
          </div>
          <Button 
            className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm" 
            onClick={onSubmit} 
            disabled={loading}
          >
            {loading ? 'Signing up...' : 'Sign up'}
          </Button>
          <p className="text-xs text-gray-600 text-center mt-4">
            Already have an account? <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium underline">Sign in</Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Signup;

