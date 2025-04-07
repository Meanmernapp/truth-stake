import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Menu, X } from "lucide-react";

type NavItem = {
  label: string;
  href: string;
};

const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Active Debates", href: "/active-debates" },
  { label: "Rankings", href: "/rankings" },
  { label: "How It Works", href: "/how-it-works" },
];

export default function Header() {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Mock user data until we have authentication
  const user = {
    balance: 125.50,
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=40&h=40",
  };

  return (
    <header className="bg-primary shadow-md">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Link href="/">
              <a className="text-white text-2xl font-bold">DebateStake</a>
            </Link>
            <span className="ml-2 bg-secondary text-white text-xs px-2 py-1 rounded">BETA</span>
          </div>
          
          <nav className="hidden md:flex space-x-8">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <a className={`text-white hover:text-neutral ${location === item.href ? 'font-bold' : ''}`}>
                  {item.label}
                </a>
              </Link>
            ))}
          </nav>
          
          <div className="flex items-center">
            <div className="hidden md:block mr-4 text-white">
              <span className="font-bold">${user.balance.toFixed(2)}</span>
              <span className="text-xs ml-1">BALANCE</span>
            </div>
            <img 
              src={user.avatar} 
              alt="User Profile" 
              className="rounded-full h-8 w-8 border-2 border-white"
            />
            <button 
              className="md:hidden ml-4 text-white"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 py-2 border-t border-primary-700">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <a className={`block py-2 text-white hover:text-neutral ${location === item.href ? 'font-bold' : ''}`}>
                  {item.label}
                </a>
              </Link>
            ))}
            <div className="py-2 text-white">
              <span className="font-bold">${user.balance.toFixed(2)}</span>
              <span className="text-xs ml-1">BALANCE</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
