import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import Index from "./pages/Index";
import Login from "./pages/Login";
import CustomerMenu from "./pages/CustomerMenu";
import Cart from "./pages/Cart";
import OrderTracking from "./pages/OrderTracking";
import KitchenDashboard from "./pages/KitchenDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";
import Signup from "./pages/Signup";
import Payment from "./pages/Payment";
import Waiter from "./pages/Waiter";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CartProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/menu" element={<CustomerMenu />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/track/:orderId" element={<OrderTracking />} />
            <Route path="/waiter" element={<Waiter />} />
            <Route path="/kitchen" element={<Guard role="kitchen"><KitchenDashboard /></Guard>} />
            <Route path="/admin" element={<Guard role="admin"><AdminDashboard /></Guard>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

function Guard({ role, children }: { role: 'admin' | 'kitchen'; children: React.ReactElement }) {
  const userRole = localStorage.getItem('userRole') as 'admin' | 'kitchen' | null;
  if (userRole !== role) return <Navigate to="/login" replace />;
  return children;
}
