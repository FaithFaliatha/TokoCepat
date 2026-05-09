/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState, useMemo, Suspense, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/axios";
import axios from "axios";
import { ShoppingCart, FileText, Store, LogOut } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";

// Components
import Catalog from "@/components/dashboard/user/Catalog";
import Cart from "@/components/dashboard/user/Cart";
import History from "@/components/dashboard/user/History";

interface Product {
  id: number;
  nama_barang: string;
  harga: number;
  image: string | null;
  stok: number;
  deskripsi: string;
}

interface InvoiceDetail {
  barang_id?: number;
  nama_barang?: string;
  harga?: number;
  qty?: number;
  subtotal?: number;
  [key: string]: unknown;
}

interface HistoryItem {
  id_transaksi?: number;
  id?: number;
  tgl_transaksi?: string;
  created_at?: string;
  nama_user?: string;
  total?: number;
  detail?: InvoiceDetail[];
  [key: string]: unknown;
}

function UserDashboardContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const tabParam = searchParams.get("tab");
  const { cartItems, updateQuantity, removeFromCart, addToCart } = useCart();
  
  const [activeTab, setActiveTab] = useState<"catalog" | "bill" | "invoice">("catalog");
  const [products, setProducts] = useState<Product[]>([]);
  
  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    return products.filter(p => 
      p.nama_barang.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.deskripsi.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);
  
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<HistoryItem | null>(null);
  const [addedItem, setAddedItem] = useState<number | null>(null);
  const [checkedItems, setCheckedItems] = useState<number[]>([]);
  const [isNavVisible, setIsNavVisible] = useState(true);
  const lastScrollY = useRef(0);

  const baseUrlImage = "/api/image/";

  useEffect(() => {
    const handleScroll = () => {
      if (typeof window !== "undefined") {
        const currentScrollY = window.scrollY;
        if (currentScrollY > lastScrollY.current && currentScrollY > 50) {
          setIsNavVisible(false);
        } else {
          setIsNavVisible(true);
        }
        lastScrollY.current = currentScrollY;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (tabParam === "bill" || tabParam === "catalog" || tabParam === "invoice") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session?.user?.role?.toLowerCase() === "admin") {
      router.push("/dashboard/admin");
    }
  }, [status, session, router]);

  const productMap = useMemo(() => {
    const map = new Map<number, Product>();
    products.forEach(p => map.set(p.id, p));
    return map;
  }, [products]);

  // Fetch Data Effect
  useEffect(() => {
    let isMounted = true;
    
    const fetchCatalog = async () => {
      setLoading(true);
      try {
        const res = await api.get("/api/proxy/user/getbarang");
        if (isMounted && res.data?.data) {
          const fetchedProducts = Array.isArray(res.data.data) ? res.data.data : [];
          setProducts(fetchedProducts);
        }
      } catch (error: unknown) {
        if (!(error as Error & { __handled?: boolean })?.__handled) {
          console.error("Error fetching catalog:", error);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await api.get("/api/proxy/user/history_trans");
        if (isMounted && res.data?.data) {
          const fetchedHistory = Array.isArray(res.data.data) ? res.data.data : [];
          setHistory(fetchedHistory);
        }
      } catch (error: unknown) {
        if (!(error as Error & { __handled?: boolean })?.__handled) {
          console.error("Error fetching history:", error);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (status === "authenticated") {
      if (activeTab === "catalog" && products.length === 0) {
        fetchCatalog();
      } else if (activeTab === "invoice") {
        fetchHistory();
      } else if (activeTab === "bill") {
        setLoading(false);
      }
    }
    
    return () => { isMounted = false; };
  }, [activeTab, products.length, status]);

  // Sync Cart effect only runs when switching to bill tab
  useEffect(() => {
    if (activeTab === "bill") {
      setCheckedItems(cartItems.map(i => i.id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    setAddedItem(product.id);
    setTimeout(() => setAddedItem(null), 2000);
  };

  const handleCheckout = async () => {
    const itemsToCheckout = cartItems.filter(item => checkedItems.includes(item.id));
    if (itemsToCheckout.length === 0) {
      toast.error("Pilih setidaknya satu barang untuk checkout");
      return;
    }
    
    try {
      setLoading(true);
      const payload = {
        pesan: itemsToCheckout.map(item => ({
          barang_id: item.id,
          qty: item.qty
        }))
      };

      const res = await api.post("/api/proxy/user/transaksi", payload);
      if (res.data.status) {
        toast.success("Transaksi Berhasil!");
        itemsToCheckout.forEach(item => removeFromCart(item.id));
        setActiveTab("invoice");
      } else {
        toast.error("Gagal memproses transaksi: " + res.data.message);
      }
    } catch (error: unknown) {
      console.error("Checkout error", error);
      if (axios.isAxiosError(error)) {
        toast.error("Terjadi kesalahan sistem: " + (error.response?.data?.message?.[0] || error.message));
      } else {
        toast.error("Terjadi kesalahan yang tidak diketahui");
      }
    } finally {
      setLoading(false);
    }
  };

  const getInvoiceTotal = (inv: HistoryItem) => {
    if (inv.total && inv.total > 0) return inv.total;
    return (inv.detail || []).reduce((acc: number, item: InvoiceDetail) => {
      const subtotal = item.subtotal || 0;
      if (subtotal > 0) return acc + subtotal;
      let harga = item.harga || 0;
      if (harga === 0 && item.barang_id) {
        const productData = productMap.get(item.barang_id);
        if (productData) harga = productData.harga;
      }
      return acc + (harga * (item.qty || 0));
    }, 0);
  };

  if (status === "loading" || (status === "authenticated" && session?.user?.role?.toLowerCase() === "admin")) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary"></div>
        <p className="text-sm font-bold text-gray-400 animate-pulse">
          {session?.user?.role?.toLowerCase() === "admin" ? "Mengalihkan ke Dashboard Admin..." : "Memuat Dashboard..."}
        </p>
      </div>
    );
  }

  const navItems = [
    { id: "catalog", label: "Katalog", icon: <Store className="h-6 w-6" /> },
    { id: "bill", label: "Keranjang", icon: <ShoppingCart className="h-6 w-6" /> },
    { id: "invoice", label: "Riwayat", icon: <FileText className="h-6 w-6" /> },
  ] as const;

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      <main className="flex-1 flex flex-col w-full pb-20">
        <header className={`bg-white border-b border-gray-200 h-16 flex items-center px-4 lg:px-8 justify-between shrink-0 shadow-sm z-10 sticky top-0 transition-transform duration-300 ${isNavVisible ? "translate-y-0" : "-translate-y-full"}`}>
          <h1 className="text-xl font-bold text-gray-800">
            {activeTab === 'catalog' ? 'Mall TokoCepat' : activeTab === 'bill' ? 'Keranjang Anda' : 'Riwayat Transaksi'}
          </h1>
          <div className="text-sm font-medium text-primary bg-orange-50 px-4 py-1.5 rounded-full border border-orange-100">
            Dashboard Pembeli
          </div>
        </header>

        <div className="flex-1 p-4 lg:p-8">
          {activeTab === "catalog" && (
            <Catalog 
              loading={loading} 
              products={filteredProducts} 
              baseUrlImage={baseUrlImage} 
              addedItem={addedItem} 
              onAddToCart={handleAddToCart} 
            />
          )}

          {activeTab === "bill" && (
            <Cart 
              cartItems={cartItems} 
              checkedItems={checkedItems} 
              onToggleCheck={(id) => setCheckedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])} 
              onToggleCheckAll={() => setCheckedItems(checkedItems.length === cartItems.length ? [] : cartItems.map(i => i.id))} 
              onUpdateQuantity={updateQuantity} 
              onRemove={removeFromCart} 
              onCheckout={handleCheckout} 
              loading={loading} 
              baseUrlImage={baseUrlImage} 
              onGoToCatalog={() => setActiveTab("catalog")} 
            />
          )}

          {activeTab === "invoice" && (
            <History 
              loading={loading} 
              history={history} 
              getInvoiceTotal={getInvoiceTotal} 
              onSelectInvoice={setSelectedInvoice} 
              onGoToCatalog={() => setActiveTab("catalog")} 
              selectedInvoice={selectedInvoice} 
              onCloseModal={() => setSelectedInvoice(null)} 
              productMap={productMap} 
              sessionUser={session?.user || {}} 
            />
          )}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className={`fixed bottom-0 w-full bg-white border-t border-gray-200 flex justify-around items-center h-20 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] pb-safe transition-transform duration-300 ${isNavVisible ? "translate-y-0" : "translate-y-full"}`}>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setActiveTab(item.id);
              router.push(`/dashboard/user?tab=${item.id}`);
            }}
            className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors duration-300 ${
              activeTab === item.id ? "text-primary" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <div className={`p-2 rounded-2xl transition-all duration-300 ${activeTab === item.id ? "bg-orange-50 scale-110" : ""}`}>
              {item.icon}
            </div>
            <span className={`text-[10px] font-bold tracking-wide ${activeTab === item.id ? "text-primary" : "text-gray-500"}`}>
              {item.label}
            </span>
            {activeTab === item.id && (
              <div className="absolute top-0 w-12 h-1 bg-primary rounded-b-full"></div>
            )}
          </button>
        ))}
        
        {/* Logout Button */}
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex flex-col items-center justify-center w-full h-full gap-1 text-gray-400 hover:text-red-500 transition-colors duration-300 group"
        >
          <div className="p-2 rounded-2xl transition-all duration-300 group-hover:bg-red-50 group-hover:scale-110">
            <LogOut className="h-6 w-6" />
          </div>
          <span className="text-[10px] font-bold tracking-wide text-gray-500 group-hover:text-red-500">
            Keluar
          </span>
        </button>
      </nav>
    </div>
  );
}

export default function UserDashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>}>
      <UserDashboardContent />
    </Suspense>
  );
}
