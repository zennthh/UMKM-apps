import React, { useState, useMemo } from 'react';
import { 
  Home as HomeIcon, 
  Package, 
  ShoppingCart, 
  MessageSquare,
  Search,
  Plus,
  Minus,
  CheckCircle2,
  Clock,
  Send,
  Loader2,
  TrendingUp,
  AlertCircle,
  ExternalLink,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_RAW_MATERIALS } from './constants';
import { Product, Order, OrderStatus, RawMaterial } from './types';
import { cn, formatIDR } from './lib/utils';
import { analyzeReview } from './services/gemini';

// --- Components ---

const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("bg-white p-4 rounded-2xl shadow-sm border border-slate-200", className)}>
    {children}
  </div>
);

const Badge = ({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'danger' | 'success' | 'warning' }) => {
  const variants = {
    default: 'bg-slate-100 text-slate-500 border border-slate-200',
    danger: 'bg-red-50 text-red-600 border border-red-200',
    success: 'bg-emerald-50 text-emerald-600 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-600 border border-amber-200',
  };
  return (
    <span className={cn("px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tighter", variants[variant])}>
      {children}
    </span>
  );
};

const ProductDetailsModal = ({ product, rawMaterials, onClose }: { product: Product, rawMaterials: RawMaterial[], onClose: () => void }) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
    />
    <motion.div 
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className="relative w-full max-w-xs bg-white rounded-[2.5rem] p-8 shadow-2xl border-4 border-slate-900"
    >
      <h2 className="text-xl font-black text-slate-900 italic mb-1 tracking-tight">{product.name}</h2>
      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-6">{product.category}</p>
      
      <div className="space-y-6">
        <div>
          <p className="text-[9px] text-indigo-600 font-black uppercase tracking-[0.2em] mb-3">Ingredients / Spec</p>
          <div className="grid grid-cols-1 gap-2">
            {product.ingredients_list && product.ingredients_list.length > 0 ? (
              product.ingredients_list.map((ing, idx) => {
                // Look up in current state first, then fallback to initial constants for names
                const materialState = rawMaterials.find(rm => rm.id === ing.materialId);
                const materialInitial = INITIAL_RAW_MATERIALS.find(rm => rm.id === ing.materialId);
                
                const name = materialInitial?.name || materialState?.name || 'Unknown Item';
                const stock = materialState?.stock ?? materialInitial?.stock ?? 0;
                const unit = materialInitial?.unit || materialState?.unit || 'Units';
                const isLow = stock < 5;

                return (
                  <div key={idx} className="flex justify-between items-center bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-700">{name}</span>
                      {isLow && <AlertCircle size={10} className="text-rose-500" />}
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "text-[10px] font-black",
                        isLow ? "text-rose-500" : "text-slate-900"
                      )}>
                        {Number(stock).toFixed(1)} {unit}
                      </p>
                      <p className="text-[7px] text-slate-400 font-bold uppercase tracking-wider">Stock Ready</p>
                    </div>
                  </div>
                );
              })
            ) : product.ingredients && product.ingredients.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {product.ingredients.map((ing, idx) => (
                  <span key={idx} className="bg-slate-50 border border-slate-100 text-slate-600 px-3 py-1.5 rounded-xl text-[10px] font-bold">
                    {ing}
                  </span>
                ))}
              </div>
            ) : (
              <div className="py-4 border-2 border-dashed border-slate-100 rounded-2xl flex items-center justify-center">
                <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest italic opacity-50">Specifications Not Available</span>
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
          <div>
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">Remaining Stock</p>
            <p className={cn(
              "text-2xl font-black italic",
              product.stock < 5 ? "text-rose-500" : "text-slate-900"
            )}>
              {product.stock} unit
            </p>
          </div>
          <button 
            onClick={onClose}
            className="w-12 h-12 bg-slate-900 text-white rounded-full flex items-center justify-center active:scale-90 transition-transform"
          >
            <CheckCircle2 size={24} />
          </button>
        </div>
      </div>
    </motion.div>
  </div>
);

// --- Pages ---

const HomePage = ({ products, orders, onSelectProduct }: { products: Product[], orders: Order[], onSelectProduct: (p: Product) => void }) => {
  const chartData = [
    { day: 'Senin', profit: 120000 },
    { day: 'Selasa', profit: 150000 },
    { day: 'Rabu', profit: 80000 },
    { day: 'Kamis', profit: 200000 },
    { day: 'Jumat', profit: 170000 },
    { day: 'Sabtu', profit: 320000 },
    { day: 'Minggu', profit: 280000 },
  ];

  const summary = useMemo(() => {
    const totalIncome = orders.reduce((acc, curr) => acc + curr.totalPrice, 0);
    const totalExpense = totalIncome * 0.4;
    return {
      income: totalIncome,
      expense: totalExpense,
      profit: totalIncome - totalExpense
    };
  }, [orders]);

  const topProducts = [...products]
    .sort((a, b) => b.stock - a.stock) 
    .slice(0, 3);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const currentProfit = payload[0].value;
      const index = chartData.findIndex(d => d.day === label);
      const prevProfit = index > 0 ? chartData[index - 1].profit : currentProfit;
      const filterIsUp = currentProfit >= prevProfit;

      return (
        <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{label}</p>
          <div className="flex items-center gap-2">
            <span className="text-sm font-black italic">{formatIDR(currentProfit)}</span>
            {filterIsUp ? (
              <ArrowUpRight size={14} className="text-emerald-400" strokeWidth={3} />
            ) : (
              <ArrowDownRight size={14} className="text-rose-400" strokeWidth={3} />
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-5 pb-24">
      <header className="px-6 pt-8 pb-4 flex justify-between items-center text-left">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight italic leading-[1.1]">
          Sang Bos<br />
          <span className="text-indigo-600">Cerdas.</span>
        </h1>
        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
          <TrendingUp size={20} className="text-indigo-600" />
        </div>
      </header>

      <div className="grid grid-cols-3 gap-3 px-5">
        <div className="bg-indigo-600 p-3 rounded-2xl shadow-sm">
          <p className="text-[9px] text-indigo-100 uppercase font-black tracking-widest text-center">Income</p>
          <p className="text-[10px] font-black text-white mt-1 text-center truncate">{formatIDR(summary.income).split(',')[0]}</p>
        </div>
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest text-center">Expense</p>
          <p className="text-[10px] font-black text-rose-500 mt-1 text-center truncate">{formatIDR(summary.expense).split(',')[0]}</p>
        </div>
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest text-center">Profit</p>
          <p className="text-[10px] font-black text-emerald-500 mt-1 text-center truncate">{formatIDR(summary.profit).split(',')[0]}</p>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {products.filter(p => p.stock < 5).length > 0 && (
        <div className="px-5">
          <div className="flex justify-between items-center mb-3 px-1">
            <h3 className="text-[10px] font-black text-rose-600 uppercase tracking-widest flex items-center gap-2">
              <AlertCircle size={14} className="animate-pulse" /> Stok Menipis
            </h3>
            <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest italic underline">Restock Soon</span>
          </div>
          <div className="space-y-2">
            {products.filter(p => p.stock < 5).map(p => (
              <Card key={p.id} className="p-3 border-l-4 border-l-rose-500 bg-rose-50/30">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-[11px] font-black text-slate-900 italic leading-none mb-1">{p.name}</h4>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-2">{p.category}</p>
                    <div className="flex flex-wrap gap-1">
                      {p.ingredients?.slice(0, 2).map((ing, idx) => (
                        <span key={idx} className="text-[7px] bg-white border border-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md font-bold">
                          {ing}
                        </span>
                      ))}
                      {(p.ingredients?.length ?? 0) > 2 && <span className="text-[7px] text-slate-400 font-bold self-center">+{p.ingredients!.length - 2} more</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[14px] font-black text-rose-600 italic">{p.stock} <span className="text-[8px] uppercase not-italic opacity-60">Pcs</span></p>
                    <button 
                      onClick={() => onSelectProduct(p)}
                      className="text-[8px] font-black text-indigo-600 underline uppercase tracking-widest mt-1 block w-full text-right"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="px-5">
        <Card className="rounded-[2rem] p-5">
          <div className="flex justify-between items-end mb-6">
            <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest italic">Weekly Overview</h3>
            <span className="text-[9px] text-slate-400 font-bold">Trend Laba</span>
          </div>
          <div className="h-32 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <XAxis 
                    dataKey="day" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 8, fill: '#94a3b8', fontWeight: '900' }}
                    interval={0}
                  />
                  <YAxis hide domain={['dataMin - 10000', 'dataMax + 10000']} />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#4F46E5', strokeWidth: 1, strokeDasharray: '4 4' }} />
                  <Line 
                    type="monotone" 
                    dataKey="profit" 
                    stroke="#4F46E5" 
                    strokeWidth={4} 
                    dot={{ r: 4, fill: '#4F46E5', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6, fill: '#fff', stroke: '#4F46E5', strokeWidth: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-[10px] font-black uppercase">
                Insufficient Data
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="px-5">
        <div className="flex justify-between items-center mb-4 px-1">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Top Sellers</h3>
          <span className="text-[10px] text-indigo-600 font-bold underline cursor-pointer">View All</span>
        </div>
        <div className="space-y-2">
          {topProducts.map((p, i) => (
            <Card key={p.id} className="flex items-center justify-between p-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center font-black text-slate-400 italic">
                  #{i + 1}
                </div>
                <div>
                  <p className="text-[11px] font-black text-slate-800 leading-none mb-1">{p.name}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{p.category}</p>
                  <button 
                    onClick={() => onSelectProduct(p)}
                    className="text-[8px] font-black text-indigo-600 underline uppercase tracking-widest mt-1"
                  >
                    Details
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-indigo-600">{formatIDR(p.price)}</p>
                {p.stock < 5 && <Badge variant="danger">Low Stock</Badge>}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

const StockPage = ({ products, setProducts, rawMaterials, setRawMaterials, onSelectProduct }: { 
  products: Product[], 
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>, 
  rawMaterials: RawMaterial[],
  setRawMaterials: React.Dispatch<React.SetStateAction<RawMaterial[]>>,
  onSelectProduct: (p: Product) => void 
}) => {
  const [search, setSearch] = useState('');

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const updateStock = (id: string, delta: number) => {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const newStock = Math.max(0, product.stock + delta);
    
    // Deduction Logic: If stock decreases (delta < 0), reduce raw materials
    if (delta < 0 && product.ingredients_list) {
      setRawMaterials(prevRaw => prevRaw.map(rm => {
        const req = product.ingredients_list?.find(ing => ing.materialId === rm.id);
        if (req) {
          const deduction = req.quantity * Math.abs(delta);
          return { ...rm, stock: Math.max(0, rm.stock - deduction) };
        }
        return rm;
      }));
    }

    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, stock: Math.floor(newStock) };
      }
      return p;
    }));
  };

  return (
    <div className="pb-24">
      <header className="px-6 pt-8 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight italic">Stok Produk.</h1>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Inventory Management</p>
      </header>

      <div className="px-5 mb-5">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="CARI PRODUK..."
            className="w-full pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/10 text-[11px] font-black tracking-widest uppercase shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="px-5 space-y-3">
        {filteredProducts.map(p => (
          <Card key={p.id} className="flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-black text-slate-900 text-sm leading-tight italic">{p.name}</h4>
                  {p.stock < 5 && <Badge variant="danger">Low Stock: {p.stock}</Badge>}
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{p.category}</p>
                  <button 
                    onClick={() => onSelectProduct(p)}
                    className="text-[9px] font-black text-indigo-600 underline uppercase tracking-widest"
                  >
                    Details
                  </button>
                </div>
              </div>
              <p className="font-black text-indigo-600 text-xs">{formatIDR(p.price)}</p>
            </div>
            
            <div className="flex items-center justify-between pt-3 border-t border-slate-50">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">STOCK:</span>
                <span className={cn("text-base font-black", p.stock < 10 ? "text-rose-500" : "text-slate-900")}>
                  {p.stock}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => updateStock(p.id, -1)}
                  className="w-11 h-11 flex items-center justify-center bg-slate-100 rounded-xl active:scale-95 transition-transform"
                >
                  <Minus size={16} className="text-slate-800" strokeWidth={3} />
                </button>
                <button 
                  onClick={() => updateStock(p.id, 1)}
                  className="w-11 h-11 flex items-center justify-center bg-indigo-600 rounded-xl active:scale-95 transition-transform"
                >
                  <Plus size={16} className="text-white" strokeWidth={3} />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const OrdersPage = ({ orders, setOrders }: { orders: Order[], setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) => {
  const toggleStatus = (id: string, current: OrderStatus) => {
    const nextMap: Record<OrderStatus, OrderStatus> = {
      'Pending': 'Process',
      'Process': 'Done',
      'Done': 'Pending'
    };
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: nextMap[current] } : o));
  };

  const shareWA = (order: Order) => {
    const text = `Halo Bos, pesanan Anda atas nama ${order.customerName} (${order.id}) saat ini berstatus: ${order.status.toUpperCase()}. Total: ${formatIDR(order.totalPrice)}. Terima kasih!`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="pb-24">
      <header className="px-6 pt-8 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight italic leading-tight">Order<br /><span className="text-indigo-600">History.</span></h1>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Transaction List</p>
      </header>

      <div className="px-5 space-y-4">
        {orders.map(order => (
          <Card key={order.id} className="relative overflow-hidden">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">{order.id}</p>
                <h4 className="text-base font-black text-slate-900 italic">{order.customerName}</h4>
              </div>
              <button 
                onClick={() => toggleStatus(order.id, order.status)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tighter transition-all active:scale-95 border",
                  order.status === 'Pending' && "bg-amber-50 text-amber-600 border-amber-200",
                  order.status === 'Process' && "bg-indigo-50 text-indigo-600 border-indigo-200",
                  order.status === 'Done' && "bg-emerald-50 text-emerald-600 border-emerald-200"
                )}
              >
                {order.status === 'Pending' && <Clock size={12} />}
                {order.status === 'Process' && <Loader2 size={12} className="animate-spin" />}
                {order.status === 'Done' && <CheckCircle2 size={12} />}
                {order.status}
              </button>
            </div>

            <div className="space-y-1 mb-4">
              {order.items.map((item, idx) => (
                <p key={idx} className="text-xs text-slate-500 font-bold flex justify-between">
                  <span>{item.name} <span className="text-slate-400">x{item.quantity}</span></span>
                </p>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
              <p className="text-xs font-black text-slate-900 uppercase tracking-wide">{formatIDR(order.totalPrice)}</p>
              <button 
                onClick={() => shareWA(order)}
                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-600 underline active:text-emerald-700 decoration-2 underline-offset-4"
              >
                WA Share
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const AIChatPage = () => {
  const [reviewText, setReviewText] = useState('');
  const [analysis, setAnalysis] = useState<{positives: string[], improvements: string[]} | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!reviewText.trim()) return;
    setLoading(true);
    setAnalysis(null);
    try {
      const result = await analyzeReview(reviewText);
      setAnalysis(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-24">
      <header className="px-6 pt-8 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight italic">AI Review<br /><span className="text-indigo-600">Assistant.</span></h1>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Smart Feedback Analysis</p>
      </header>

      <div className="px-5 space-y-6">
        <div className="bg-slate-900 rounded-[2rem] p-6 text-white space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-[10px] text-slate-400 uppercase tracking-widest">Customer Review</h3>
            <div className={cn("w-2 h-2 rounded-full", loading ? "bg-indigo-500 animate-pulse" : "bg-emerald-500")} />
          </div>
          <textarea 
            className="w-full h-32 bg-slate-800 border-0 rounded-2xl p-4 text-[11px] font-bold text-slate-300 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none"
            placeholder="PASTE REVIEWS HERE..."
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
          />
          <button 
            onClick={handleAnalyze}
            disabled={loading || !reviewText.trim()}
            className="w-full bg-indigo-600 text-white text-xs font-black uppercase tracking-widest py-4 rounded-2xl disabled:opacity-50 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : <MessageSquare size={16} />}
            {loading ? 'Analyzing...' : 'Analyze With Intelligence'}
          </button>
        </div>

        <AnimatePresence>
          {analysis && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-4"
            >
              <Card className="border-l-4 border-l-emerald-500 rounded-2xl">
                <h4 className="font-black text-emerald-700 text-[10px] uppercase tracking-widest mb-3 flex items-center gap-2">
                  <CheckCircle2 size={14} /> Positives
                </h4>
                <ul className="space-y-2">
                  {analysis.positives.map((p, i) => (
                    <li key={i} className="text-[11px] font-bold text-slate-600 flex gap-2">
                      <span className="text-emerald-500 leading-none">○</span> {p}
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="border-l-4 border-l-amber-500 rounded-2xl">
                <h4 className="font-black text-amber-700 text-[10px] uppercase tracking-widest mb-3 flex items-center gap-2">
                  <AlertCircle size={14} /> Improvements
                </h4>
                <ul className="space-y-2">
                  {analysis.improvements.map((p, i) => (
                    <li key={i} className="text-[11px] font-bold text-slate-600 flex gap-2">
                      <span className="text-amber-500 leading-none">○</span> {p}
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// --- App Shell ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'stock' | 'orders' | 'ai'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  const [products, setProducts] = useLocalStorage<Product[]>('sbc-products-v2', INITIAL_PRODUCTS);
  const [orders, setOrders] = useLocalStorage<Order[]>('sbc-orders-v2', INITIAL_ORDERS);
  const [rawMaterials, setRawMaterials] = useLocalStorage<RawMaterial[]>('sbc-raw-materials-v2', INITIAL_RAW_MATERIALS);

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <HomePage products={products} orders={orders} onSelectProduct={setSelectedProduct} />;
      case 'stock': return <StockPage products={products} setProducts={setProducts} rawMaterials={rawMaterials} setRawMaterials={setRawMaterials} onSelectProduct={setSelectedProduct} />;
      case 'orders': return <OrdersPage orders={orders} setOrders={setOrders} />;
      case 'ai': return <AIChatPage />;
      default: return <HomePage products={products} orders={orders} onSelectProduct={setSelectedProduct} />;
    }
  };

  const navItems = [
    { id: 'home', label: 'Beranda', icon: HomeIcon },
    { id: 'orders', label: 'Pesanan', icon: ShoppingCart },
    { id: 'stock', label: 'Stok', icon: Package },
    { id: 'ai', label: 'AI Review', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen max-w-md mx-auto relative flex flex-col bg-slate-50 overflow-hidden shadow-2xl border-x border-slate-100">
      <main className="flex-1 overflow-y-auto no-scrollbar scroll-smooth">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-200 h-20 px-8 flex justify-between items-center pb-4 z-50">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "flex flex-col items-center gap-1 transition-all relative py-1",
                isActive ? "text-indigo-600 opacity-100" : "text-slate-900 opacity-40"
              )}
            >
              <Icon size={20} strokeWidth={isActive ? 3 : 2.5} />
              <span className={cn(
                "text-[9px] uppercase tracking-tighter",
                isActive ? "font-black" : "font-bold text-slate-800"
              )}>
                {item.id === 'ai' ? 'Chat' : item.label}
              </span>
              {isActive && (
                <motion.div 
                  layoutId="activeTabIndicator"
                  className="absolute -top-3 w-8 h-1 bg-indigo-600 rounded-full"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Product Details Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductDetailsModal 
            product={selectedProduct} 
            rawMaterials={rawMaterials}
            onClose={() => setSelectedProduct(null)} 
          />
        )}
      </AnimatePresence>

      {/* Home Indicator Simulation */}
      <div className="fixed bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-200 rounded-full z-[60] max-w-md pointer-events-none"></div>
    </div>
  );
}
