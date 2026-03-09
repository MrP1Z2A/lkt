import React from 'react';
import { X, Trash2, Plus, Minus } from 'lucide-react';
import { CartItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CartDrawerLabels {
  title: string;
  empty: string;
  continueBrowsing: string;
  subtotal: string;
  checkoutNow: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  labels: CartDrawerLabels;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ 
  isOpen, 
  onClose, 
  items, 
  onUpdateQuantity, 
  onRemove,
  labels,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-aura-black/20 backdrop-blur-sm z-[60]"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-aura-cream z-[70] shadow-2xl flex flex-col"
          >
            <div className="p-8 border-b border-aura-black/5 flex items-center justify-between">
              <h2 className="text-2xl font-serif">{labels.title}</h2>
              <button onClick={onClose} className="p-2 hover:bg-aura-black/5 rounded-full transition-colors">
                <X size={24} strokeWidth={1} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-aura-accent gap-6">
                  <p className="font-serif italic text-xl">{labels.empty}</p>
                  <button 
                    onClick={onClose}
                    className="text-xs uppercase tracking-[0.3em] border-b border-aura-accent pb-1"
                  >
                    {labels.continueBrowsing}
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-6">
                    <div className="w-24 aspect-[3/4] flex-shrink-0 bg-white overflow-hidden">
                      <img 
                        src={item.image.split(/\r?\n+/).map((value) => value.trim()).filter(Boolean)[0] ?? ''} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-sm tracking-tight">{item.name}</h3>
                      </div>
                      <p className="text-[10px] uppercase tracking-widest text-aura-accent mb-4">{item.category}</p>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="text-aura-accent hover:text-aura-black transition-colors"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-xs font-medium">{item.quantity}</span>
                          <button 
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="text-aura-accent hover:text-aura-black transition-colors"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button 
                          onClick={() => onRemove(item.id)}
                          className="text-aura-accent hover:text-aura-black transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-8 bg-white border-t border-aura-black/5">
                <button className="w-full bg-aura-black text-white py-4 rounded-none text-xs uppercase tracking-[0.3em] font-medium hover:bg-aura-accent transition-colors">
                  {labels.checkoutNow}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
