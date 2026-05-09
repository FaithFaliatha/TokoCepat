"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Search, ShoppingCart, User, LogOut, Package } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef } from "react";

export function Navbar() {
  const { data: session } = useSession();
  const { cartItems } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [searchValue, setSearchValue] = useState(searchParams.get("search") || "");
  const [animateCart, setAnimateCart] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  
  const cartItemCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && cartItemCount > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnimateCart(true);
      const timer = setTimeout(() => setAnimateCart(false), 500);
      return () => clearTimeout(timer);
    }
  }, [cartItemCount, mounted]);

  useEffect(() => {
    const controlNavbar = () => {
      if (typeof window !== "undefined") {
        const currentScrollY = window.scrollY;
        if (currentScrollY > lastScrollY.current && currentScrollY > 80) { 
          // if scroll down hide the navbar
          setIsVisible(false);
        } else { 
          // if scroll up show the navbar
          setIsVisible(true);
        }
        // remember current page location to use in the next move
        lastScrollY.current = currentScrollY;
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("scroll", controlNavbar, { passive: true });
      // cleanup function
      return () => {
        window.removeEventListener("scroll", controlNavbar);
      };
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const targetDashboard = session?.user?.role === "admin" ? "/dashboard/admin" : "/dashboard/user";
    if (searchValue.trim()) {
      router.push(`${targetDashboard}?search=${encodeURIComponent(searchValue)}`);
    } else {
      router.push(targetDashboard);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchValue(searchParams.get("search") || "");
  }, [searchParams]);

  return (
    <nav className={`sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-100 shadow-[0_4px_30px_rgba(0,0,0,0.05)] transition-transform duration-300 ${isVisible ? "translate-y-0" : "-translate-y-full"}`}>
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 gap-8">
          <div className="shrink-0 flex items-center">
            <Link href="/" className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-yellow-400 flex items-center gap-2 hover:opacity-80 transition-opacity">
              <div className="bg-gradient-to-br from-orange-400 to-yellow-500 p-2 rounded-xl text-white shadow-lg shadow-orange-200">
                <Package className="h-7 w-7" />
              </div>
              TokoCepat
            </Link>
          </div>
          
          {/* Search Bar */}
          <div className="flex-1 max-w-3xl hidden md:block">
            <form onSubmit={handleSearch} className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
              </div>
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="block w-full pl-12 pr-4 py-3 border-2 border-gray-100 rounded-full bg-gray-50/50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500 transition-all duration-300 text-sm font-medium"
                placeholder="Cari apa saja di TokoCepat..."
              />
              <button type="submit" className="absolute inset-y-1.5 right-1.5 bg-orange-500 hover:bg-orange-600 text-white px-5 rounded-full text-sm font-semibold transition-colors shadow-sm">
                Cari
              </button>
            </form>
          </div>

          <div className="flex items-center gap-6">
            {mounted && session?.user?.role === "user" && (
              <Link href="/dashboard/user?tab=bill" className={`text-gray-600 hover:text-orange-500 transition-all duration-300 relative p-2 hover:bg-orange-50 rounded-full ${animateCart ? 'scale-125 text-orange-500' : ''}`}>
                <ShoppingCart className={`h-6 w-6 ${animateCart ? 'animate-bounce' : ''}`} />
                {cartItemCount > 0 && (
                  <span className={`absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-rose-500 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-md shadow-red-200 transition-transform ${animateCart ? 'scale-110' : ''}`}>
                    {cartItemCount > 99 ? '99+' : cartItemCount}
                  </span>
                )}
              </Link>
            )}
            
            {session ? (
              <div className="flex items-center gap-4 border-l border-gray-200 pl-6">
                <Link 
                  href={session.user.role === "admin" ? "/dashboard/admin" : "/dashboard/user"} 
                  className="flex items-center gap-3 text-sm font-semibold text-gray-700 hover:text-orange-500 transition-colors group"
                >
                  <div className="bg-orange-100 p-2 rounded-full text-orange-600 group-hover:bg-orange-200 transition-colors">
                    <User className="h-5 w-5" />
                  </div>
                  <span className="hidden md:block max-w-[120px] truncate">{session.user.name}</span>
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all duration-300"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
                <Link href="/login" className="px-5 py-2.5 text-sm font-semibold text-orange-600 bg-white border-2 border-orange-200 rounded-full hover:bg-orange-50 hover:border-orange-500 transition-all duration-300">
                  Masuk
                </Link>
                <Link href="/register" className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full hover:shadow-lg hover:shadow-orange-500/30 hover:-translate-y-0.5 transition-all duration-300">
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
