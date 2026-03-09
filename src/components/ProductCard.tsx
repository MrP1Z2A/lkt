import React from 'react';
import { Plus, Pencil } from 'lucide-react';
import { Product } from '../types';
import { motion } from 'motion/react';

interface ProductCardLabels {
  essential: string;
  delete: string;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onOpenProduct?: (id: string) => void;
  isSuperAdmin?: boolean;
  onEditProduct?: (id: string) => void;
  onDeleteProduct?: (id: string) => void;
  labels: ProductCardLabels;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onOpenProduct,
  isSuperAdmin = false,
  onEditProduct,
  onDeleteProduct,
  labels,
}) => {
  const formattedPrice = Math.round(product.price).toLocaleString('en-US');

  const primaryImage = product.image
    .split(/\r?\n+/)
    .map((item) => item.trim())
    .filter(Boolean)[0] ?? '';

  return (
    <motion.div 
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="group cursor-pointer"
      onClick={() => onOpenProduct?.(product.id)}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-aura-cream mb-4">
        <img 
          src={primaryImage} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        
        {/* Quick Add Button */}
        <button 
          onClick={(event) => {
            event.stopPropagation();
            onAddToCart(product);
          }}
          className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg opacity-0 translate-y-4 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-aura-black hover:text-white"
        >
          <Plus size={20} strokeWidth={1.5} />
        </button>

        {product.isBestSeller && (
          <span className="absolute top-4 left-4 text-[9px] uppercase tracking-widest font-bold bg-aura-black text-white px-2 py-1">
            {labels.essential}
          </span>
        )}

        {isSuperAdmin && (
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onEditProduct?.(product.id);
              }}
              className="bg-aura-black text-white p-2.5 rounded-full ring-2 ring-white/70 shadow-md hover:bg-white hover:text-aura-black hover:ring-aura-black/20 transition-colors"
            >
              <Pencil size={14} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onDeleteProduct?.(product.id);
              }}
              className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-white text-aura-black font-semibold shadow-md hover:bg-aura-black hover:text-white transition-colors"
            >
              {labels.delete}
            </button>
          </div>
        )}
      </div>

      <div className="flex justify-between items-start gap-4">
        <div className="flex-1">
          <h3 className="text-sm font-medium tracking-tight mb-1 group-hover:opacity-60 transition-opacity">
            {product.name}
          </h3>
          <p className="text-[10px] uppercase tracking-widest text-aura-accent">
            {product.category}
          </p>
        </div>
        <span className="text-xl font-bold font-serif italic">
          {formattedPrice} Kyats
        </span>
      </div>
    </motion.div>
  );
};
