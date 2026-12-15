import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { useEffect } from 'react';
import { Route, Switch, Router as WouterRouter, useLocation } from 'wouter';

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  return null;
}

import { CartProvider } from '@/hooks/use-cart';
import { MenuStoreProvider } from '@/hooks/use-menu-store';

import Home from '@/pages/home';
import MenuPage from '@/pages/menu';
import ProductPage from '@/pages/product';
import CartPage from '@/pages/cart';
import OrderStatusPage from '@/pages/order-status';
import AdminPage from '@/pages/admin';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 60000,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/cardapio" component={MenuPage} />
      <Route path="/produto/:id" component={ProductPage} />
      <Route path="/carrinho" component={CartPage} />
      <Route path="/pedido/:id" component={OrderStatusPage} />
      <Route path="/admin" component={AdminPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <MenuStoreProvider>
          <CartProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
              <ScrollToTop />
              <Router />
            </WouterRouter>
          </CartProvider>
        </MenuStoreProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
