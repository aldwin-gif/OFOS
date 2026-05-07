import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingBag, 
  User as UserIcon, 
  LogOut, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle, 
  Clock, 
  ChevronRight,
  Menu,
  X,
  Package,
  LayoutDashboard,
  Utensils,
  Tags,
  ShoppingCart,
  CreditCard,
  XCircle,
  Eye,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Product, Category, Order, CartItem, OrderStatus } from './types';
import { db } from './db';

// --- Components ---

const Navbar = ({ 
  user, 
  cartCount, 
  onLogout, 
  onViewCart,
  onOpenAuth,
  onToggleSidebar
}: { 
  user: User | null, 
  cartCount: number, 
  onLogout: () => void,
  onViewCart: () => void,
  onOpenAuth: () => void,
  onToggleSidebar?: () => void
}) => (
  <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-3">
    <div className="max-w-7xl mx-auto flex items-center justify-between">
      <div className="flex items-center gap-4">
        {user?.role === 'admin' && (
          <button 
            onClick={onToggleSidebar}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
        )}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.href = '/'}>
          <div className="bg-orange-500 p-2 rounded-xl">
            <Utensils className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900">Crave<span className="text-orange-500">Point</span></span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user?.role !== 'admin' && (
          <button 
            onClick={onViewCart}
            className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors group"
          >
            <ShoppingBag className="w-6 h-6 text-gray-700 group-hover:text-orange-500" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 bg-orange-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-white">
                {cartCount}
              </span>
            )}
          </button>
        )}
        
        {user ? (
          <div className="flex items-center gap-3 ml-2 border-l border-gray-200 pl-4">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-medium text-gray-900">{user.name}</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">{user.role}</p>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 hover:bg-red-50 text-gray-500 hover:text-red-500 rounded-xl transition-all"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <button 
            onClick={onOpenAuth}
            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-xl hover:bg-gray-800 transition-all font-medium text-sm"
          >
            <UserIcon className="w-4 h-4" />
            Sign In
          </button>
        )}
      </div>
    </div>
  </nav>
);

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'store' | 'admin' | 'cart' | 'orders'>('store');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // UI State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isAdminSidebarOpen, setIsAdminSidebarOpen] = useState(true);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  // Admin Modal States
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  useEffect(() => {
    const currentUser = db.getCurrentUser();
    setUser(currentUser);
    setProducts(db.getProducts());
    setCategories(db.getCategories());
    setOrders(db.getOrders());
    if (currentUser?.role === 'admin') setView('admin');
  }, []);

  const notify = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const users = db.getUsers();
    
    if (authMode === 'login') {
      const foundUser = users.find(u => u.email === authForm.email && u.password === authForm.password);
      if (foundUser) {
        db.setCurrentUser(foundUser);
        setUser(foundUser);
        setIsAuthOpen(false);
        if (foundUser.role === 'admin') setView('admin');
        notify(`Welcome back, ${foundUser.name}!`);
      } else {
        notify('Invalid credentials', 'error');
      }
    } else {
      if (users.find(u => u.email === authForm.email)) {
        notify('Email already exists', 'error');
        return;
      }
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        email: authForm.email,
        name: authForm.name,
        role: 'customer',
        password: authForm.password
      };
      const updatedUsers = [...users, newUser];
      db.setUsers(updatedUsers);
      db.setCurrentUser(newUser);
      setUser(newUser);
      setIsAuthOpen(false);
      notify('Account created successfully!');
    }
  };

  const logout = () => {
    db.setCurrentUser(null);
    setUser(null);
    setView('store');
    setCart([]);
    notify('Logged out successfully');
  };

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    notify(`${product.name} added to cart`);
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return newQty === 0 ? null : { ...item, quantity: newQty };
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  };

  const totalCartPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const placeOrder = () => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    if (cart.length === 0) return;

    const newOrder: Order = {
      id: `ORD-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      userId: user.id,
      customerName: user.name,
      items: cart,
      total: totalCartPrice,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    const updatedOrders = [newOrder, ...orders];
    db.setOrders(updatedOrders);
    setOrders(updatedOrders);
    setCart([]);
    setView('orders');
    notify('Order placed successfully!');
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = !selectedCategory || p.categoryId === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  const stats = useMemo(() => {
    const revenue = orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + o.total, 0);
    const pending = orders.filter(o => o.status === 'pending').length;
    return { revenue, pending, totalOrders: orders.length, productsCount: products.length };
  }, [orders, products]);

  // Admin Actions
  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    const productData: Product = {
      id: editingProduct?.id || Math.random().toString(36).substr(2, 9),
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      price: Number(formData.get('price')),
      categoryId: formData.get('categoryId') as string,
      image: formData.get('image') as string || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop'
    };

    const updatedProducts = editingProduct 
      ? products.map(p => p.id === editingProduct.id ? productData : p)
      : [...products, productData];
    
    db.setProducts(updatedProducts);
    setProducts(updatedProducts);
    setIsProductModalOpen(false);
    setEditingProduct(null);
    notify(editingProduct ? 'Product updated' : 'Product added');
  };

  const deleteProduct = (id: string) => {
    const updated = products.filter(p => p.id !== id);
    db.setProducts(updated);
    setProducts(updated);
    notify('Product deleted', 'error');
  };

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    const updated = orders.map(o => o.id === id ? { ...o, status } : o);
    db.setOrders(updated);
    setOrders(updated);
    notify(`Order status updated to ${status}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <Navbar 
        user={user} 
        cartCount={cart.length} 
        onLogout={logout} 
        onViewCart={() => setView('cart')}
        onOpenAuth={() => { setAuthMode('login'); setIsAuthOpen(true); }}
        onToggleSidebar={() => setIsAdminSidebarOpen(!isAdminSidebarOpen)}
      />

      <main className={`max-w-7xl mx-auto px-4 py-8 ${user?.role === 'admin' ? 'flex flex-col md:flex-row gap-8' : ''}`}>
        
        {/* Admin Sidebar */}
        {user?.role === 'admin' && (
          <aside className={`${isAdminSidebarOpen ? 'w-full md:w-64' : 'w-20'} flex flex-col gap-2 transition-all duration-300 md:border-r border-gray-100 pr-4 mb-8 md:mb-0`}>
            <button 
              onClick={() => setView('admin')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${view === 'admin' ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'text-gray-600 hover:bg-white'}`}
            >
              <LayoutDashboard size={20} />
              {isAdminSidebarOpen && <span className="font-medium">Dashboard</span>}
            </button>
            <button 
              onClick={() => setView('admin')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-gray-600 hover:bg-white`}
            >
              <Package size={20} />
              {isAdminSidebarOpen && <span className="font-medium">Products</span>}
            </button>
            <button 
              onClick={() => setView('orders')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${view === 'orders' ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'text-gray-600 hover:bg-white'}`}
            >
              <ShoppingBag size={20} />
              {isAdminSidebarOpen && <span className="font-medium">Orders</span>}
            </button>
          </aside>
        )}

        <div className="flex-1 overflow-x-hidden">
          <AnimatePresence mode="wait">
            {/* Storefront View */}
            {view === 'store' && (
              <motion.div 
                key="store"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Hero Section */}
                <div className="relative h-64 rounded-3xl overflow-hidden bg-gray-900 flex items-center px-12 group">
                  <img 
                    src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop" 
                    className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-700" 
                    alt="Food Banner"
                  />
                  <div className="relative z-10 space-y-4">
                    <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">Delicious food, <br/>delivered to you.</h1>
                    <p className="text-gray-200 max-w-md">Discover the best eats in your area. Quick delivery, fresh ingredients, happy tummy.</p>
                  </div>
                </div>

                {/* Categories & Search */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                  <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                    <button 
                      onClick={() => setSelectedCategory(null)}
                      className={`px-5 py-2 rounded-full whitespace-nowrap transition-all text-sm font-medium ${!selectedCategory ? 'bg-orange-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
                    >
                      All Dishes
                    </button>
                    {categories.map(cat => (
                      <button 
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-5 py-2 rounded-full whitespace-nowrap transition-all text-sm font-medium ${selectedCategory === cat.id ? 'bg-orange-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                  <div className="relative w-full md:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                      type="text" 
                      placeholder="Search for food..." 
                      className="w-full bg-white border-gray-100 border rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                {/* Product Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredProducts.map(product => (
                    <motion.div 
                      key={product.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="bg-white rounded-2xl overflow-hidden border border-gray-50 hover:shadow-xl transition-all group"
                    >
                      <div className="relative h-48 overflow-hidden">
                        <img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={product.name} />
                        <div className="absolute top-3 right-3">
                          <span className="bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold text-gray-900">
                            ₱{product.price}
                          </span>
                        </div>
                      </div>
                      <div className="p-4 space-y-3">
                        <div>
                          <h3 className="font-bold text-gray-900 group-hover:text-orange-500 transition-colors">{product.name}</h3>
                          <p className="text-xs text-gray-500 line-clamp-2 mt-1">{product.description}</p>
                        </div>
                        <button 
                          onClick={() => addToCart(product)}
                          className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white py-2 rounded-xl text-sm font-semibold hover:bg-orange-500 transition-all active:scale-95"
                        >
                          <Plus size={16} />
                          Add to Cart
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
                
                {filteredProducts.length === 0 && (
                  <div className="text-center py-20 grayscale opacity-50">
                    <Utensils className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500 font-medium">No dishes found matching your criteria</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Cart View */}
            {view === 'cart' && (
              <motion.div 
                key="cart"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-2xl mx-auto space-y-8"
              >
                <div className="flex items-center gap-4">
                  <button onClick={() => setView('store')} className="p-2 hover:bg-white rounded-lg"><ChevronRight className="rotate-180" /></button>
                  <h2 className="text-2xl font-bold">Your Checkout Cart</h2>
                </div>

                {cart.length === 0 ? (
                  <div className="bg-white p-8 rounded-3xl text-center space-y-4 shadow-sm border border-gray-100">
                    <ShoppingBag className="w-12 h-12 mx-auto text-gray-200" />
                    <p className="text-gray-500 font-medium">Your cart is currently empty</p>
                    <button onClick={() => setView('store')} className="bg-orange-500 text-white px-6 py-2 rounded-xl text-sm font-bold">Start Shopping</button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 divide-y divide-gray-50">
                      {cart.map(item => (
                        <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                          <img src={item.image} className="w-20 h-20 rounded-xl object-cover" />
                          <div className="flex-1">
                            <h4 className="font-bold">{item.name}</h4>
                            <p className="text-xs text-gray-500">₱{item.price}</p>
                            <div className="flex items-center gap-3 mt-2">
                              <button onClick={() => updateCartQuantity(item.id, -1)} className="p-1 hover:bg-gray-100 rounded-lg"><XCircle className="w-4 h-4 text-gray-300" /></button>
                              <span className="text-sm font-bold">{item.quantity}</span>
                              <button onClick={() => updateCartQuantity(item.id, 1)} className="p-1 hover:bg-gray-100 rounded-lg"><Plus className="w-4 h-4 text-gray-900" /></button>
                            </div>
                          </div>
                          <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      ))}
                    </div>

                    <div className="bg-gray-900 rounded-3xl p-6 text-white space-y-6 shadow-xl shadow-gray-200">
                      <div className="space-y-2">
                        <div className="flex justify-between text-gray-400 text-sm">
                          <span>Subtotal</span>
                          <span>₱{totalCartPrice}</span>
                        </div>
                        <div className="flex justify-between text-gray-400 text-sm">
                          <span>Delivery Fee</span>
                          <span>₱50</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold pt-2 border-t border-white/10">
                          <span>Total</span>
                          <span className="text-orange-400">₱{totalCartPrice + 50}</span>
                        </div>
                      </div>
                      <button 
                        onClick={placeOrder}
                        className="w-full bg-white text-gray-900 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-orange-500 hover:text-white transition-all"
                      >
                        <CreditCard size={20} />
                        Place Order
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Orders History View */}
            {view === 'orders' && (
              <motion.div 
                key="orders"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">{user?.role === 'admin' ? 'Recent Food Orders' : 'Your Orders'}</h2>
                  {user?.role === 'admin' && (
                    <div className="text-xs text-gray-500 flex items-center gap-1 bg-white px-3 py-1.5 rounded-full border border-gray-100">
                      <Clock size={12} /> Live Updates Active
                    </div>
                  )}
                </div>

                <div className="grid gap-4">
                  {(user?.role === 'admin' ? orders : orders.filter(o => o.userId === user?.id)).length === 0 ? (
                    <div className="text-center py-20 grayscale">
                      <Package className="w-16 h-16 mx-auto mb-4 text-gray-200" />
                      <p className="text-gray-500 font-medium">No orders found</p>
                    </div>
                  ) : (
                    (user?.role === 'admin' ? orders : orders.filter(o => o.userId === user?.id)).map(order => (
                      <div key={order.id} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between gap-4 group">
                        <div className="flex gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                            order.status === 'completed' ? 'bg-green-50 text-green-500' :
                            order.status === 'processing' ? 'bg-blue-50 text-blue-500' :
                            order.status === 'cancelled' ? 'bg-red-50 text-red-500' :
                            'bg-orange-50 text-orange-500'
                          }`}>
                            {order.status === 'pending' ? <Clock size={20} /> : <CheckCircle size={20} />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-gray-900">{order.id}</h4>
                              <span className="text-xs text-gray-400">•</span>
                              <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              {order.items.length} items • <span className="font-bold text-gray-900">₱{order.total}</span>
                              {user?.role === 'admin' && <span className="ml-2 font-medium bg-gray-50 px-2 py-0.5 rounded italic">By: {order.customerName}</span>}
                            </p>
                            <div className="flex -space-x-2 mt-3">
                              {order.items.slice(0, 3).map(item => (
                                <img key={item.id} src={item.image} className="w-8 h-8 rounded-full border-2 border-white object-cover" title={item.name} />
                              ))}
                              {order.items.length > 3 && (
                                <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-400">
                                  +{order.items.length - 3}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {user?.role === 'admin' ? (
                            <select 
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                              className="text-xs font-bold bg-gray-50 border-none rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500"
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          ) : (
                            <div className={`text-[10px] uppercase font-bold tracking-widest px-3 py-1.5 rounded-full ${
                              order.status === 'completed' ? 'bg-green-100 text-green-700' :
                              order.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                              order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                              'bg-orange-100 text-orange-700'
                            }`}>
                              {order.status}
                            </div>
                          )}
                          <button className="p-2 hover:bg-gray-50 rounded-xl text-gray-400"><Eye size={18} /></button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* Admin Dashboard View */}
            {view === 'admin' && (
              <motion.div 
                key="admin"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Admin Management Center</h2>
                  <button 
                    onClick={() => { setEditingProduct(null); setIsProductModalOpen(true); }}
                    className="bg-gray-900 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold text-sm hover:bg-orange-500 transition-all shadow-lg shadow-gray-200"
                  >
                    <Plus size={18} /> Add New Dish
                  </button>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Sales</p>
                    <p className="text-3xl font-black text-gray-900">₱{stats.revenue.toLocaleString()}</p>
                    <div className="mt-4 flex items-center gap-1 text-[10px] text-green-500 font-bold">
                      <ChevronRight size={12} className="-rotate-90" /> +12% from last week
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Pending Orders</p>
                    <p className="text-3xl font-black text-gray-900">{stats.pending}</p>
                    <div className="mt-4 flex items-center gap-1 text-[10px] text-orange-500 font-bold">
                      <Clock size={12} /> Requires attention
                    </div>
                  </div>
                  <div className="bg-gray-900 p-6 rounded-3xl text-white shadow-xl shadow-gray-200">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Products</p>
                    <p className="text-3xl font-black">{stats.productsCount}</p>
                    <div className="mt-4 flex items-center gap-1 text-[10px] text-gray-400 font-bold">
                      <Package size={12} /> Active in store
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Lifetime Orders</p>
                    <p className="text-3xl font-black text-gray-900">{stats.totalOrders}</p>
                    <div className="mt-4 flex items-center gap-1 text-[10px] text-blue-400 font-bold">
                      <ShoppingCart size={12} /> Total transactions
                    </div>
                  </div>
                </div>

                {/* Manage Products Table */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <h3 className="font-bold text-gray-900 flex items-center gap-2">
                       <Utensils size={18} className="text-orange-500" />
                       Manage Inventory
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-[10px] uppercase tracking-widest text-gray-400 bg-gray-50/30">
                          <th className="px-6 py-4 font-black">Product</th>
                          <th className="px-6 py-4 font-black">Category</th>
                          <th className="px-6 py-4 font-black">Price</th>
                          <th className="px-4 py-4 text-center font-black">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {products.map(p => (
                          <tr key={p.id} className="hover:bg-gray-50/50 transition-colors group">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <img src={p.image} className="w-12 h-12 rounded-xl object-cover border border-gray-100" />
                                <div>
                                  <p className="text-sm font-bold text-gray-900">{p.name}</p>
                                  <p className="text-[10px] text-gray-500 line-clamp-1">{p.description}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-lg">
                                {categories.find(c => c.id === p.categoryId)?.name || 'Uncategorized'}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <p className="text-sm font-bold text-gray-900">₱{p.price}</p>
                            </td>
                            <td className="px-4 py-4 text-center">
                              <div className="flex items-center justify-center gap-2 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => { setEditingProduct(p); setIsProductModalOpen(true); }}
                                  className="p-2 hover:bg-white border border-transparent hover:border-gray-100 rounded-lg text-blue-500 transition-all"
                                >
                                  <Edit2 size={16} />
                                </button>
                                <button 
                                  onClick={() => deleteProduct(p.id)}
                                  className="p-2 hover:bg-white border border-transparent hover:border-gray-100 rounded-lg text-red-500 transition-all"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Auth Modal */}
      <AnimatePresence>
        {isAuthOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAuthOpen(false)}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6">
                 <button onClick={() => setIsAuthOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X size={20} /></button>
              </div>

              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-black text-gray-900">{authMode === 'login' ? 'Welcome Back' : 'Join CravePoint'}</h2>
                  <p className="text-gray-500 mt-1">{authMode === 'login' ? 'Sign in to place your next meal order.' : 'Create an account to start ordering delicious food.'}</p>
                </div>

                <form onSubmit={handleAuth} className="space-y-4">
                  {authMode === 'signup' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                      <input 
                        required 
                        type="text" 
                        placeholder="John Doe" 
                        className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-orange-500 transition-all"
                        value={authForm.name}
                        onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                      />
                    </div>
                  )}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
                    <input 
                      required 
                      type="email" 
                      placeholder="name@example.com" 
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-orange-500 transition-all"
                      value={authForm.email}
                      onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Password</label>
                    <input 
                      required 
                      type="password" 
                      placeholder="••••••••" 
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-orange-500 transition-all"
                      value={authForm.password}
                      onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    />
                  </div>
                  <button className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-orange-500 transition-all shadow-xl shadow-gray-200 mt-4">
                    {authMode === 'login' ? 'Sign In' : 'Sign Up'}
                  </button>
                </form>

                <div className="text-center">
                  <button 
                    onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                    className="text-sm font-bold text-gray-500 hover:text-orange-500 transition-colors"
                  >
                    {authMode === 'login' ? 'Need an account? Sign Up' : 'Already have an account? Log In'}
                  </button>
                </div>

                <div className="pt-4 border-t border-gray-50">
                   <p className="text-[10px] text-gray-400 text-center">Admin: admin@admin.com / admin123 (Simulated)</p>
                   <button 
                    type="button"
                    onClick={() => {
                      setAuthForm({ email: 'admin@admin.com', password: 'admin123', name: 'Admin One' });
                      setAuthMode('login');
                      const users = db.getUsers();
                      if (!users.find(u => u.email === 'admin@admin.com')) {
                        db.setUsers([...users, { id: 'admin', email: 'admin@admin.com', password: 'admin123', name: 'Admin One', role: 'admin' }]);
                      }
                    }}
                    className="w-full mt-2 text-[10px] font-bold text-blue-500 underline"
                   >
                     Auto-fill Admin Credentials
                   </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Product Modal */}
      <AnimatePresence>
        {isProductModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsProductModalOpen(false)} className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative bg-white w-full max-w-lg rounded-[2.5rem] p-8 shadow-2xl">
              <h2 className="text-2xl font-black text-gray-900 mb-6">{editingProduct ? 'Edit Dish' : 'Add New Dish'}</h2>
              <form onSubmit={handleProductSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Name</label>
                    <input name="name" defaultValue={editingProduct?.name} required className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Price (₱)</label>
                    <input name="price" type="number" defaultValue={editingProduct?.price} required className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Category</label>
                  <select name="categoryId" defaultValue={editingProduct?.categoryId} required className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm">
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Image URL</label>
                  <input name="image" defaultValue={editingProduct?.image} placeholder="https://..." className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Description</label>
                  <textarea name="description" defaultValue={editingProduct?.description} rows={3} className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm resize-none"></textarea>
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setIsProductModalOpen(false)} className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-2xl font-bold">Cancel</button>
                  <button type="submit" className="flex-1 bg-orange-500 text-white py-3 rounded-2xl font-bold shadow-lg shadow-orange-100">{editingProduct ? 'Update Product' : 'Add Product'}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: -24, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className={`fixed left-1/2 -translate-x-1/2 bottom-0 z-[200] px-6 py-3 rounded-2xl shadow-2xl font-bold text-sm flex items-center gap-3 ${
              notification.type === 'success' ? 'bg-gray-900 text-white' : 'bg-red-500 text-white'
            }`}
          >
            {notification.type === 'success' ? <CheckCircle className="text-green-400" size={18} /> : <XCircle size={18} />}
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer (Store view only) */}
      {view === 'store' && (
        <footer className="bg-white border-t border-gray-100 py-12 mt-20">
          <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
               <div className="flex items-center gap-2">
                <div className="bg-orange-500 p-2 rounded-xl">
                  <Utensils className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold tracking-tight text-gray-900">CravePoint</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">Serving the finest dishes from the best chefs straight to your doorstep. Quality ingredients, lightning-fast delivery.</p>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-4">Quick Links</h4>
              <ul className="text-xs text-gray-500 space-y-2">
                <li><button onClick={() => setView('store')} className="hover:text-orange-500">Menu</button></li>
                <li><button className="hover:text-orange-500">Popular Dishes</button></li>
                <li><button className="hover:text-orange-500">Track Order</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-4">Admin Dashboard</h4>
              <ul className="text-xs text-gray-500 space-y-2">
                <li><button onClick={() => { setAuthMode('login'); setIsAuthOpen(true); }} className="hover:text-orange-500">Admin Login</button></li>
                <li><button className="hover:text-orange-500">Manage Sales</button></li>
                <li><button className="hover:text-orange-500">Inventory</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-4">Contact Info</h4>
              <p className="text-xs text-gray-500">123 Street, Metro Manila<br/>support@cravepoint.com<br/>+63 123 456 7890</p>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-gray-50 text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">© 2026 CravePoint Food System. All Rights Reserved.</p>
          </div>
        </footer>
      )}
    </div>
  );
}
