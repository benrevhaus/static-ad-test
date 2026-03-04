import { Link, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import { Sparkles, LayoutDashboard, Shield, Leaf } from 'lucide-react';

const NAV = [
  { href: '/', label: 'Create Ad', icon: Sparkles },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin', label: 'Admin', icon: Shield },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  return (
    <div className="min-h-screen bg-brand-cream font-sans">
      <header className="bg-white border-b border-brand-beige sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Leaf size={20} className="text-brand-sage" />
            <span className="font-semibold text-brand-sage-dark text-sm">Static Ad Generator</span>
            <span className="hidden sm:inline text-xs text-gray-300 ml-2">Wellness Brand Creative Suite</span>
          </Link>
          <nav className="flex items-center gap-1">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = location.pathname === href;
              return (
                <Link
                  key={href}
                  to={href}
                  className={clsx(
                    'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                    active ? 'bg-brand-sage text-white' : 'text-brand-neutral hover:bg-brand-beige'
                  )}
                >
                  <Icon size={14} />
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
