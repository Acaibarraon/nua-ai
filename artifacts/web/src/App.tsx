import React, { useState } from 'react';
import { ShoppingCart, Star, Plus, Minus, ChevronRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Mock Data
const PRODUCTS = [
  {
    id: 1,
    name: 'Tigela Clássica',
    description: 'Açaí puro com banana, morango, granola e mel.',
    price: 24.90,
    image: 'https://images.unsplash.com/photo-1590165482129-1b8b27698780?auto=format&fit=crop&w=500&q=80',
    tags: ['Mais Vendido', 'Vegano']
  },
  {
    id: 2,
    name: 'Copo em Camadas',
    description: 'Açaí intercalado com leite ninho e leite condensado.',
    price: 19.90,
    image: 'https://images.unsplash.com/photo-1625938146369-adc83368bda7?auto=format&fit=crop&w=500&q=80',
    tags: ['Premium']
  }
];

export default function App() {
  const [cart, setCart] = useState<{id: number, qt: number}[]>([]);
  const [activeTab, setActiveTab] = useState('Destaques');

  const addToCart = (id: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === id);
      if (existing) {
        return prev.map(item => item.id === id ? { ...item, qt: item.qt + 1 } : item);
      }
      return [...prev, { id, qt: 1 }];
    });
  };

  const cartTotalItems = cart.reduce((acc, item) => acc + item.qt, 0);
  const cartTotalPrice = cart.reduce((acc, item) => {
    const p = PRODUCTS.find(prod => prod.id === item.id);
    return acc + (p?.price || 0) * item.qt;
  }, 0);

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-purple-500/30">
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">
              Açaí Premium
            </h1>
            <p className="text-xs text-zinc-400 font-medium">Cardápio Digital</p>
          </div>
          <button className="relative p-2 rounded-full bg-zinc-900 border border-white/5 hover:bg-zinc-800 transition-colors">
            <ShoppingCart className="w-5 h-5 text-purple-400" />
            <AnimatePresence>
              {cartTotalItems > 0 && (
                <motion.span 
                  initial={{ scale: 0 }} 
                  animate={{ scale: 1 }} 
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 flex items-center justify-center w-4 h-4 bg-purple-600 text-[10px] font-bold rounded-full"
                >
                  {cartTotalItems}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto pb-24">
        
        {/* Banner */}
        <div className="px-4 py-6">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-900/50 to-zinc-900 border border-purple-500/20 p-6">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-semibold mb-3">
                <Star className="w-3 h-3" fill="currentColor" />
                Novidade
              </span>
              <h2 className="text-xl font-bold mb-1">Monte do seu jeito!</h2>
              <p className="text-sm text-zinc-400 mb-4 max-w-[200px]">Escolha os ingredientes e crie o açaí perfeito.</p>
              <button className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold py-2 px-4 rounded-xl transition-colors">
                Montar Agora <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            {/* Decorative circles */}
            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-purple-500/30 rounded-full blur-2xl"></div>
            <div className="absolute -top-8 -left-8 w-24 h-24 bg-pink-500/20 rounded-full blur-2xl"></div>
          </div>
        </div>

        {/* Categories */}
        <div className="px-4 mb-6 overflow-x-auto no-scrollbar">
          <div className="flex gap-3">
            {['Destaques', 'Tradicionais', 'Zero Açúcar', 'Bebidas'].map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab 
                  ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
                  : 'bg-zinc-900 text-zinc-400 border border-white/5 hover:bg-zinc-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Product List */}
        <div className="px-4 flex flex-col gap-4">
          {PRODUCTS.map((product) => (
            <motion.div 
              key={product.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="group bg-zinc-900/50 backdrop-blur-sm border border-white/5 rounded-2xl p-3 flex gap-4 overflow-hidden relative"
            >
              {/* Image */}
              <div className="relative w-28 h-28 shrink-0 rounded-xl overflow-hidden bg-zinc-800">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500" />
              </div>
              
              {/* Details */}
              <div className="flex flex-col flex-1 py-1">
                <div className="flex gap-1.5 mb-1.5 flex-wrap">
                  {product.tags.map(tag => (
                    <span key={tag} className="text-[10px] font-bold uppercase tracking-wider text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded-md">
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="font-bold text-base leading-tight mb-1">{product.name}</h3>
                <p className="text-xs text-zinc-400 line-clamp-2 mb-auto">{product.description}</p>
                
                <div className="flex items-center justify-between mt-3">
                  <span className="font-bold text-white">
                    R$ {product.price.toFixed(2).replace('.', ',')}
                  </span>
                  <button 
                    onClick={() => addToCart(product.id)}
                    className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center hover:bg-purple-500 active:scale-95 transition-all shadow-[0_0_10px_rgba(147,51,234,0.3)] hover:shadow-[0_0_15px_rgba(147,51,234,0.5)]"
                  >
                    <Plus className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </main>

      {/* Floating Checkout Bar */}
      <AnimatePresence>
        {cartTotalItems > 0 && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 left-0 right-0 p-4 z-50"
          >
            <div className="max-w-md mx-auto bg-purple-600 rounded-2xl p-4 shadow-[0_-5px_30px_rgba(147,51,234,0.3)] flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs text-purple-200 font-medium">{cartTotalItems} {cartTotalItems === 1 ? 'item' : 'itens'}</span>
                <span className="font-bold text-lg">R$ {cartTotalPrice.toFixed(2).replace('.', ',')}</span>
              </div>
              <button className="flex items-center gap-2 bg-white text-purple-700 font-bold px-6 py-2.5 rounded-xl hover:bg-zinc-100 transition-colors">
                Finalizar
                <CheckCircle2 className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
