import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from './ui/button';
import { ShoppingBag, ShoppingCart, Menu, X } from 'lucide-react';
import { useCart } from '../contexts/CartContext';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { getUniqueItemsCount } = useCart();
  const itemCount = getUniqueItemsCount();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 z-50 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center space-x-2 flex-shrink-0"
              onClick={closeMobileMenu}
            >
              <ShoppingBag className="h-6 w-6 sm:h-7 sm:w-7" />
              <span className="text-lg sm:text-xl font-bold">Eric Tech</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-2 lg:space-x-4">
              <Link to="/">
                <Button
                  variant={isActive('/') ? 'default' : 'ghost'}
                  className="text-sm lg:text-base"
                >
                  Home
                </Button>
              </Link>
              <Link to="/products">
                <Button
                  variant={isActive('/products') ? 'default' : 'ghost'}
                  className="text-sm lg:text-base"
                >
                  Products
                </Button>
              </Link>
              <Link to="/cart">
                <Button
                  variant={isActive('/cart') ? 'default' : 'ghost'}
                  className="relative text-sm lg:text-base"
                >
                  <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" />
                  {itemCount > 0 && (
                    <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-semibold">
                      {itemCount > 99 ? '99+' : itemCount}
                    </span>
                  )}
                  <span className="hidden lg:inline ml-2">Cart</span>
                </Button>
              </Link>
            </nav>

            {/* Mobile Cart Button & Menu Toggle */}
            <div className="flex items-center space-x-2 md:hidden">
              <Link to="/cart" className="relative">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="h-5 w-5" />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-semibold">
                      {itemCount > 99 ? '99+' : itemCount}
                    </span>
                  )}
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t animate-in slide-in-from-top-2">
              <nav className="px-2 pt-2 pb-4 space-y-1">
                <Link
                  to="/"
                  onClick={closeMobileMenu}
                  className="block"
                >
                  <Button
                    variant={isActive('/') ? 'default' : 'ghost'}
                    className="w-full justify-start"
                  >
                    Home
                  </Button>
                </Link>
                <Link
                  to="/products"
                  onClick={closeMobileMenu}
                  className="block"
                >
                  <Button
                    variant={isActive('/products') ? 'default' : 'ghost'}
                    className="w-full justify-start"
                  >
                    Products
                  </Button>
                </Link>
              </nav>
            </div>
          )}
        </div>
      </header>
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

