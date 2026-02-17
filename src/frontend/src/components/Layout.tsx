import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Menu, X, Heart, Shield } from 'lucide-react';
import { useState } from 'react';
import { useIsCallerAdmin } from '../hooks/useQueries';

export default function Layout() {
  const { identity, login, clear, isLoggingIn } = useInternetIdentity();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const routerState = useRouterState();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: isAdmin } = useIsCallerAdmin();

  const isAuthenticated = !!identity;
  const currentPath = routerState.location.pathname;

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
      navigate({ to: '/' });
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Education', path: '/education' },
    ...(isAuthenticated ? [{ label: 'Dashboard', path: '/dashboard' }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => navigate({ to: '/' })}
              className="flex items-center hover:opacity-80 transition-opacity"
            >
              <img
                src="/assets/generated/company-logo-transparent.dim_300x100.png"
                alt="Trust Services Logo"
                className="h-8 w-auto md:h-10"
              />
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => navigate({ to: item.path })}
                  className={`text-sm font-medium transition-colors hover:text-primary ${
                    currentPath === item.path ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {!isAuthenticated && (
              <Button
                onClick={() => navigate({ to: '/book-consultation' })}
                variant="outline"
                className="hidden md:inline-flex"
              >
                Book Consultation
              </Button>
            )}
            {isAdmin && (
              <Button
                onClick={() => navigate({ to: '/admin' })}
                variant="secondary"
                className="hidden md:inline-flex"
              >
                <Shield className="mr-2 h-4 w-4" />
                Admin Portal
              </Button>
            )}
            <Button onClick={handleAuth} disabled={isLoggingIn}>
              {isLoggingIn ? 'Loading...' : isAuthenticated ? 'Logout' : 'Login'}
            </Button>
            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t">
            <nav className="container py-4 flex flex-col gap-4">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate({ to: item.path });
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left text-sm font-medium transition-colors hover:text-primary ${
                    currentPath === item.path ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {!isAuthenticated && (
                <Button
                  onClick={() => {
                    navigate({ to: '/book-consultation' });
                    setMobileMenuOpen(false);
                  }}
                  variant="outline"
                  className="w-full"
                >
                  Book Consultation
                </Button>
              )}
              {isAdmin && (
                <Button
                  onClick={() => {
                    navigate({ to: '/admin' });
                    setMobileMenuOpen(false);
                  }}
                  variant="secondary"
                  className="w-full"
                >
                  <Shield className="mr-2 h-4 w-4" />
                  Admin Portal
                </Button>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t bg-muted/50">
        <div className="container py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex flex-col items-center md:items-start gap-3">
              <img
                src="/assets/generated/company-logo-transparent.dim_300x100.png"
                alt="Trust Services Logo"
                className="h-8 w-auto"
              />
              <p className="text-sm text-muted-foreground text-center md:text-left">
                © 2025. Built with <Heart className="inline h-4 w-4 text-red-500 fill-red-500" /> using{' '}
                <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                  caffeine.ai
                </a>
              </p>
            </div>
            <div className="flex gap-4 text-sm text-muted-foreground">
              <button onClick={() => navigate({ to: '/' })} className="hover:text-primary transition-colors">
                Privacy Policy
              </button>
              <button onClick={() => navigate({ to: '/' })} className="hover:text-primary transition-colors">
                Terms of Service
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
