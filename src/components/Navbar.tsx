import React, { useState, useEffect } from 'react';
import { Search, ShoppingBag, Menu, X, Pencil, Languages } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Language = 'en' | 'my';

interface NavbarLabels {
  menu: string;
  collections: string;
  journal: string;
  edit: string;
  delete: string;
  cart: string;
  language: string;
  english: string;
  burmese: string;
  menuItems: string[];
  instagram: string;
  pinterest: string;
  boutiqueSuffix: string;
}

interface NavbarProps {
  brandName: string;
  cartCount: number;
  onOpenCart: () => void;
  language: Language;
  onLanguageChange: (language: Language) => void;
  labels: NavbarLabels;
  isSuperAdmin?: boolean;
  onEditNavbar?: () => void;
  onDeleteNavbar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  brandName,
  cartCount,
  onOpenCart,
  language,
  onLanguageChange,
  labels,
  isSuperAdmin = false,
  onEditNavbar,
  onDeleteNavbar,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav 
      className={`fixed top-0 w-full z-50 transition-all duration-500 px-6 md:px-12 py-6 flex items-center justify-between ${
        isMenuOpen
          ? 'bg-aura-white py-4 border-b border-aura-black/10'
          : isScrolled
            ? 'bg-white/80 backdrop-blur-md py-4 border-b border-aura-black/5'
            : 'bg-transparent'
      }`}
    >
      {/* Left: Menu Toggle */}
      <div className="flex-1 flex items-center gap-8">
        <button 
          onClick={() => setIsMenuOpen(true)}
          className="flex items-center gap-2 group"
        >
          <div className="flex flex-col gap-1 w-6">
            <span className="h-[1px] w-full bg-aura-black transition-all group-hover:w-4" />
            <span className="h-[1px] w-full bg-aura-black" />
          </div>
          <span className="text-[10px] uppercase tracking-[0.2em] font-medium hidden sm:block">{labels.menu}</span>
        </button>
        
      </div>

      {/* Center: Logo */}
      <div className="flex-shrink-0">
        <a href="/" className="text-3xl font-serif tracking-widest uppercase">
          {brandName}
        </a>
      </div>

      {/* Right: Search & Cart */}
      <div className="flex-1 flex items-center justify-end gap-6 md:gap-8">
        {isSuperAdmin && (
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={onEditNavbar}
              className="flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors"
            >
              <Pencil size={14} strokeWidth={1.5} />
              {labels.edit}
            </button>
            <button
              type="button"
              onClick={onDeleteNavbar}
              className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-white text-aura-black font-semibold hover:bg-aura-black hover:text-white transition-colors"
            >
              {labels.delete}
            </button>
          </div>
        )}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsLanguageMenuOpen((prev) => !prev)}
            className="flex items-center gap-1"
            aria-label={labels.language}
          >
            <Languages size={18} strokeWidth={1.5} />
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.2em] font-medium">{labels.language}</span>
          </button>

          {isLanguageMenuOpen && (
            <div className="absolute right-0 mt-3 w-36 bg-aura-white border border-aura-black/10 shadow-md p-1 z-30">
              <button
                type="button"
                onClick={() => {
                  onLanguageChange('en');
                  setIsLanguageMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-[10px] uppercase tracking-[0.2em] transition-colors ${
                  language === 'en' ? 'bg-aura-black text-white' : 'hover:bg-aura-black/5'
                }`}
              >
                {labels.english}
              </button>
              <button
                type="button"
                onClick={() => {
                  onLanguageChange('my');
                  setIsLanguageMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-[10px] uppercase tracking-[0.2em] transition-colors ${
                  language === 'my' ? 'bg-aura-black text-white' : 'hover:bg-aura-black/5'
                }`}
              >
                {labels.burmese}
              </button>
            </div>
          )}
        </div>
        <button className="hidden sm:block">
          <Search size={20} strokeWidth={1.5} />
        </button>
        <button 
          onClick={onOpenCart}
          className="flex items-center gap-2 group relative"
        >
          <ShoppingBag size={20} strokeWidth={1.5} />
          <span className="text-[10px] font-medium absolute -top-1 -right-1 bg-aura-black text-white w-4 h-4 rounded-full flex items-center justify-center scale-75">
            {cartCount}
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] font-medium hidden sm:block">{labels.cart}</span>
        </button>
      </div>

      {/* Mobile/Full Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-aura-white z-[100] flex flex-col p-12"
          >
            <div className="flex justify-between items-center mb-24">
              <span className="text-3xl font-serif tracking-widest uppercase">{brandName}</span>
              <button onClick={() => setIsMenuOpen(false)} className="p-2">
                <X size={32} strokeWidth={1} />
              </button>
            </div>
            
            <div className="flex flex-col gap-8">
              {labels.menuItems.map((item, i) => (
                <motion.a
                  key={item}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  href="#"
                  className="text-5xl md:text-7xl font-serif hover:italic transition-all"
                >
                  {item}
                </motion.a>
              ))}
            </div>

            <div className="mt-auto flex flex-col md:flex-row justify-between gap-8 border-t border-aura-black/10 pt-8">
              <div className="flex gap-8">
                <a href="#" className="text-xs uppercase tracking-widest opacity-60 hover:opacity-100">{labels.instagram}</a>
                <a href="#" className="text-xs uppercase tracking-widest opacity-60 hover:opacity-100">{labels.pinterest}</a>
              </div>
              <span className="text-xs uppercase tracking-widest opacity-40">© 2026 {brandName} {labels.boutiqueSuffix}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
