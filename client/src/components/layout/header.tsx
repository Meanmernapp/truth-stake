import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Menu, X, Shield, User, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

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
    id: 1,
    username: "JohnDebater",
    balance: 125.50,
    isAdmin: true, // Mock admin flag for demo purposes
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=40&h=40",
  };

  const navigateTo = (path: string) => {
    // Using window.location.href to avoid nested <a> tags issue
    window.location.href = path;
  };

  return (
    <header className="bg-primary shadow-md">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div onClick={() => navigateTo("/")} className="cursor-pointer">
              <span className="text-white text-2xl font-bold">DebateStake</span>
            </div>
            <span className="ml-2 bg-secondary text-white text-xs px-2 py-1 rounded">BETA</span>
          </div>
          
          <nav className="hidden md:flex space-x-8">
            {navItems.map((item) => (
              <div 
                key={item.href} 
                onClick={() => navigateTo(item.href)} 
                className={`text-white hover:text-neutral cursor-pointer ${location === item.href ? 'font-bold' : ''}`}
              >
                {item.label}
              </div>
            ))}
            {user.isAdmin && (
              <div 
                onClick={() => navigateTo("/admin")} 
                className={`text-white hover:text-neutral flex items-center cursor-pointer ${location === '/admin' ? 'font-bold' : ''}`}
              >
                <Shield className="mr-1 h-4 w-4" />
                Admin
              </div>
            )}
          </nav>
          
          <div className="flex items-center space-x-4">
            <div className="hidden md:block text-white">
              <span className="font-bold">${user.balance.toFixed(2)}</span>
              <span className="text-xs ml-1">BALANCE</span>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0 hover:bg-primary-700">
                  <Avatar className="h-8 w-8 border-2 border-white">
                    <AvatarImage src={user.avatar} alt={user.username} />
                    <AvatarFallback>{user.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.username}</p>
                    <div className="flex items-center">
                      <span className="text-xs leading-none text-muted-foreground">
                        ${user.balance.toFixed(2)}
                      </span>
                      {user.isAdmin && (
                        <Badge variant="outline" className="ml-2 bg-primary/20 text-primary text-xs">
                          Admin
                        </Badge>
                      )}
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigateTo(`/profile/${user.id}`)}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                {user.isAdmin && (
                  <DropdownMenuItem onClick={() => navigateTo('/admin')}>
                    <Shield className="mr-2 h-4 w-4" />
                    <span>Admin Dashboard</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <button 
              className="md:hidden text-white"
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
              <div 
                key={item.href} 
                onClick={() => navigateTo(item.href)} 
                className={`block py-2 text-white hover:text-neutral cursor-pointer ${location === item.href ? 'font-bold' : ''}`}
              >
                {item.label}
              </div>
            ))}
            {user.isAdmin && (
              <div 
                onClick={() => navigateTo("/admin")} 
                className={`block py-2 text-white hover:text-neutral flex items-center cursor-pointer ${location === '/admin' ? 'font-bold' : ''}`}
              >
                <Shield className="mr-1 h-4 w-4" />
                Admin Dashboard
              </div>
            )}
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
