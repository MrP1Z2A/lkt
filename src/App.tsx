import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { CartDrawer } from './components/CartDrawer';
import { Category, Product, CartItem } from './types';
import { motion } from 'motion/react';
import { ArrowRight, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from './lib/supabase';

const PRODUCT_CATEGORIES = Object.values(Category).filter((category) => category !== Category.ALL);
type Language = 'en' | 'my';
const LANGUAGE_STORAGE_KEY = 'aura_language';
const DEFAULT_CATEGORY_LABELS_EN: Record<Category, string> = {
  [Category.ALL]: 'All',
  [Category.MENS]: "Men's Wear",
  [Category.WOMENS]: "Women's Wear",
  [Category.ACCESSORIES]: 'Accessories',
  [Category.FOOTWEAR]: 'Footwear',
};
const DEFAULT_CATEGORY_LABELS_MY: Record<Category, string> = {
  [Category.ALL]: 'အားလုံး',
  [Category.MENS]: 'အမျိုးသားဝတ်',
  [Category.WOMENS]: 'အမျိုးသမီးဝတ်',
  [Category.ACCESSORIES]: 'ဆက်စပ်ပစ္စည်း',
  [Category.FOOTWEAR]: 'ဖိနပ်',
};

const translations = {
  en: {
    navbar: {
      menu: 'Menu',
      collections: 'Collections',
      journal: 'Journal',
      edit: 'Edit',
      delete: 'Delete',
      cart: 'Cart',
      language: 'Language',
      english: 'English',
      burmese: 'မြန်မာဘာသာ',
      menuItems: ['New Arrivals', 'Women', 'Men', 'Accessories', 'Archive', 'About'],
      instagram: 'Instagram',
      pinterest: 'Pinterest',
      boutiqueSuffix: 'Boutique',
    },
    hero: {
      exploreShop: 'Explore Shop',
      scroll: 'Scroll',
    },
    story: {
      ourPhilosophy: 'Our Philosophy',
      readOurStory: 'Read Our Story',
    },
    newsletter: {
      emailAddress: 'Email Address',
      subscribe: 'Subscribe',
    },
    footer: {
      shop: 'Shop',
      support: 'Support',
      social: 'Social',
      newArrivals: 'New Arrivals',
      bestSellers: 'Best Sellers',
      collections: 'Collections',
      archive: 'Archive',
      shippingReturns: 'Shipping & Returns',
      sizeGuide: 'Size Guide',
      contactUs: 'Contact Us',
      faq: 'FAQ',
      privacyPolicy: 'Privacy Policy',
      termsOfService: 'Terms of Service',
      accessibility: 'Accessibility',
      logoutAdmin: 'Logout Admin',
      rightsReserved: 'Boutique. All rights reserved.',
    },
    cartDrawer: {
      title: 'Your Selection',
      empty: 'Your selection is empty',
      continueBrowsing: 'Continue Browsing',
      subtotal: 'Subtotal',
      checkoutNow: 'Checkout Now',
    },
    productCard: {
      essential: 'Essential',
      delete: 'Delete',
      addToCart: 'Add To Cart',
    },
    languageModal: {
      title: 'Choose Language',
      subtitle: 'Please select your preferred language.',
      english: 'English',
      burmese: 'မြန်မာ ဘာသာ',
    },
  },
  my: {
    navbar: {
      menu: 'မီနူး',
      collections: 'စုစည်းမှုများ',
      journal: 'ဂျာနယ်',
      edit: 'ပြင်ရန်',
      delete: 'ဖျက်ရန်',
      cart: 'စျေးတောင်း',
      language: 'ဘာသာစကား',
      english: 'အင်္ဂလိပ်',
      burmese: 'မြန်မာ',
      menuItems: ['အသစ်ရောက်', 'အမျိုးသမီး', 'အမျိုးသား', 'ဆက်စပ်ပစ္စည်း', 'ဟောင်းစုစည်းမှု', 'ကျွန်ုပ်တို့အကြောင်း'],
      instagram: 'Instagram',
      pinterest: 'Pinterest',
      boutiqueSuffix: 'Boutique',
    },
    hero: {
      exploreShop: 'ဝယ်ယူကြည့်ရှုရန်',
      scroll: 'အောက်သို့ရွှေ့ရန်',
    },
    story: {
      ourPhilosophy: 'ကျွန်ုပ်တို့၏ အတွေးအခေါ်',
      readOurStory: 'ကျွန်ုပ်တို့၏ ဇာတ်လမ်း ဖတ်ရန်',
    },
    newsletter: {
      emailAddress: 'အီးမေးလ် လိပ်စာ',
      subscribe: 'စာရင်းသွင်းရန်',
    },
    footer: {
      shop: 'ဆိုင်',
      support: 'အကူအညီ',
      social: 'လူမှုကွန်ယက်',
      newArrivals: 'အသစ်ရောက်',
      bestSellers: 'ရောင်းအားကောင်း',
      collections: 'စုစည်းမှုများ',
      archive: 'မှတ်တမ်းဟောင်း',
      shippingReturns: 'ပို့ဆောင်ခြင်း နှင့် ပြန်လဲ',
      sizeGuide: 'အရွယ်အစား လမ်းညွှန်',
      contactUs: 'ဆက်သွယ်ရန်',
      faq: 'မေးလေ့ရှိသော မေးခွန်းများ',
      privacyPolicy: 'ကိုယ်ရေးအချက်အလက် မူဝါဒ',
      termsOfService: 'ဝန်ဆောင်မှု စည်းမျဉ်းများ',
      accessibility: 'အသုံးပြုလွယ်ကူမှု',
      logoutAdmin: 'အက်ဒမင် ထွက်ရန်',
      rightsReserved: 'Boutique. မူပိုင်ခွင့်အားလုံး ရှိသည်။',
    },
    cartDrawer: {
      title: 'သင်ရွေးချယ်ထားသော ပစ္စည်းများ',
      empty: 'သင်၏ ရွေးချယ်မှုအိတ် ဗလာဖြစ်နေသည်',
      continueBrowsing: 'ဆက်လက် ကြည့်ရှုရန်',
      subtotal: 'စုစုပေါင်း (ခွဲ)',
      checkoutNow: 'ယခု ငွေချေရန်',
    },
    productCard: {
      essential: 'အဓိက',
      delete: 'ဖျက်ရန်',
      addToCart: 'စျေးခြင်းထဲသို့',
    },
    languageModal: {
      title: 'ဘာသာစကား ရွေးချယ်ပါ',
      subtitle: 'အသုံးပြုလိုသော ဘာသာစကားကို ရွေးချယ်ပါ။',
      english: 'English',
      burmese: 'မြန်မာ',
    },
  },
} as const;

export default function App() {
  type EditorSection = 'navbar' | 'hero' | 'featured' | 'story' | 'newsletter' | 'footer' | 'product';
  type TextFormatAction = 'upper' | 'lower' | 'title' | 'trim';

  const [selectedCategory, setSelectedCategory] = useState<Category>(Category.ALL);
  const [language, setLanguage] = useState<Language>('en');
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [brandName, setBrandName] = useState('');
  const [heroTagline, setHeroTagline] = useState('');
  const [heroTitleLineOne, setHeroTitleLineOne] = useState('');
  const [heroTitleLineTwo, setHeroTitleLineTwo] = useState('');
  const [heroBannerImage, setHeroBannerImage] = useState('');
  const [featuredTitle, setFeaturedTitle] = useState('');
  const [featuredDescription, setFeaturedDescription] = useState('');
  const [storyTitle, setStoryTitle] = useState('');
  const [storyDescription, setStoryDescription] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [newsletterTitle, setNewsletterTitle] = useState('');
  const [newsletterDescription, setNewsletterDescription] = useState('');
  const [footerDescription, setFooterDescription] = useState('');
  const [categoryLabelsEn, setCategoryLabelsEn] = useState<Record<Category, string>>(DEFAULT_CATEGORY_LABELS_EN);
  const [categoryLabelsMy, setCategoryLabelsMy] = useState<Record<Category, string>>(DEFAULT_CATEGORY_LABELS_MY);
  const [customCategoryTabsEn, setCustomCategoryTabsEn] = useState<string[]>([]);
  const [customCategoryTabsMy, setCustomCategoryTabsMy] = useState<string[]>([]);
  const [selectedCustomCategoryTab, setSelectedCustomCategoryTab] = useState<number | null>(null);

  const [accessibilityClickCount, setAccessibilityClickCount] = useState(0);
  const [showSuperAdminLogin, setShowSuperAdminLogin] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [isSuperAdminAuthenticated, setIsSuperAdminAuthenticated] = useState(false);

  const [activeEditor, setActiveEditor] = useState<EditorSection | null>(null);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [viewingProductId, setViewingProductId] = useState<string | null>(null);
  const [activeProductImageIndex, setActiveProductImageIndex] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmMessage, setDeleteConfirmMessage] = useState('');
  const [pendingDeleteAction, setPendingDeleteAction] = useState<(() => void) | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [pendingHeroFile, setPendingHeroFile] = useState<File | null>(null);
  const [pendingStoryFile, setPendingStoryFile] = useState<File | null>(null);
  const [pendingProductFiles, setPendingProductFiles] = useState<File[]>([]);
  const [productDescriptionTextSize, setProductDescriptionTextSize] = useState(14);
  const [productPriceTextSize, setProductPriceTextSize] = useState(32);
  const [heroFileInputKey, setHeroFileInputKey] = useState(0);
  const [storyFileInputKey, setStoryFileInputKey] = useState(0);
  const [productFileInputKey, setProductFileInputKey] = useState(0);
  const [isHydratingSiteContent, setIsHydratingSiteContent] = useState(true);
  const [isHydratingProducts, setIsHydratingProducts] = useState(true);
  const productSectionRef = useRef<HTMLElement | null>(null);

  const t = translations[language];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      return selectedCategory === Category.ALL || product.category === selectedCategory;
    });
  }, [products, selectedCategory]);

  const editingProduct = useMemo(() => {
    if (!editingProductId) {
      return null;
    }
    return products.find((product) => product.id === editingProductId) ?? null;
  }, [products, editingProductId]);

  const getProductImageList = (imageValue: string) => {
    return imageValue
      .split(/\r?\n+/)
      .map((item) => item.trim())
      .filter(Boolean);
  };

  const getPrimaryProductImage = (imageValue: string) => {
    const imageList = getProductImageList(imageValue);
    return imageList[0] ?? '';
  };

  const viewingProduct = useMemo(() => {
    if (!viewingProductId) {
      return null;
    }
    return products.find((product) => product.id === viewingProductId) ?? null;
  }, [products, viewingProductId]);

  const handleAddToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { ...product, image: getPrimaryProductImage(product.image), quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      }),
    );
  };

  const handleRemoveFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleProductFieldChange = (id: string, field: keyof Product, value: string) => {
    setProducts((prev) =>
      prev.map((product) => {
        if (product.id !== id) {
          return product;
        }

        if (field === 'price') {
          return { ...product, price: Number(value) || 0 };
        }
        if (field === 'rating') {
          return { ...product, rating: Number(value) || 0 };
        }
        if (field === 'reviews') {
          return { ...product, reviews: Number(value) || 0 };
        }
        if (field === 'isBestSeller') {
          return { ...product, isBestSeller: value === 'true' };
        }
        if (field === 'category') {
          return { ...product, category: value as Category };
        }
        return { ...product, [field]: value };
      }),
    );
  };

  const handleAddProduct = () => {
    const nextId = `${Date.now()}`;
    setProducts((prev) => [
      ...prev,
      {
        id: nextId,
        name: '',
        description: '',
        price: 0,
        category: Category.ACCESSORIES,
        image: '',
        rating: 0,
        reviews: 0,
        isBestSeller: false,
      },
    ]);
    setEditingProductId(nextId);
    setActiveEditor('product');
  };

  const handleRemoveProduct = async (id: string) => {
    setProducts((prev) => prev.filter((product) => product.id !== id));
    setCartItems((prev) => prev.filter((item) => item.id !== id));
    if (editingProductId === id) {
      setEditingProductId(null);
      setActiveEditor(null);
    }

    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      setUploadMessage(`Failed to delete product from Supabase: ${error.message}`);
      return;
    }

    setUploadMessage('Product deleted successfully.');
  };

  const handleAccessibilityClick = () => {
    setAccessibilityClickCount((prev) => {
      const nextCount = prev + 1;
      if (nextCount >= 5) {
        setShowSuperAdminLogin(true);
        return 0;
      }
      return nextCount;
    });
  };

  const handleSuperAdminLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (adminUsername === 'admin' && adminPassword === 'admin123') {
      setAdminError('');
      setIsSuperAdminAuthenticated(true);
      setShowSuperAdminLogin(false);
      setAdminUsername('');
      setAdminPassword('');
      return;
    }

    setAdminError('Invalid username or password.');
  };

  const openEditor = (section: EditorSection) => {
    if (!isSuperAdminAuthenticated) {
      return;
    }
    setActiveEditor(section);
  };

  const openProductEditor = (productId: string) => {
    if (!isSuperAdminAuthenticated) {
      return;
    }
    setEditingProductId(productId);
    setActiveEditor('product');
  };

  const openProductDetailPage = (productId: string) => {
    setViewingProductId(productId);
    setActiveProductImageIndex(0);
    setPendingProductFiles([]);
    setProductFileInputKey((prev) => prev + 1);
    setProductDescriptionTextSize(14);
    setProductPriceTextSize(32);
  };

  const closeProductDetailPage = () => {
    setViewingProductId(null);
    setActiveProductImageIndex(0);
    setPendingProductFiles([]);
    setProductFileInputKey((prev) => prev + 1);
    setProductDescriptionTextSize(14);
    setProductPriceTextSize(32);
  };

  const goToMainPage = () => {
    closeProductDetailPage();
    setSelectedCategory(Category.ALL);
    setSelectedCustomCategoryTab(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreShopClick = () => {
    setSelectedCategory(Category.ALL);
    setSelectedCustomCategoryTab(null);
    productSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLanguageChange = (nextLanguage: Language) => {
    setLanguage(nextLanguage);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    setShowLanguagePicker(false);
  };

  const handleCategoryTabLabelChange = (category: Category, value: string) => {
    if (language === 'en') {
      setCategoryLabelsEn((prev) => ({ ...prev, [category]: value }));
      return;
    }
    setCategoryLabelsMy((prev) => ({ ...prev, [category]: value }));
  };

  const getCategoryLabelSiteKeys = (category: Category) => {
    if (category === Category.ALL) {
      return { enKey: 'category_label_all_en', myKey: 'category_label_all_my' };
    }
    if (category === Category.MENS) {
      return { enKey: 'category_label_mens_en', myKey: 'category_label_mens_my' };
    }
    if (category === Category.WOMENS) {
      return { enKey: 'category_label_womens_en', myKey: 'category_label_womens_my' };
    }
    if (category === Category.ACCESSORIES) {
      return { enKey: 'category_label_accessories_en', myKey: 'category_label_accessories_my' };
    }
    return { enKey: 'category_label_footwear_en', myKey: 'category_label_footwear_my' };
  };

  const handleRemoveMainCategoryTabLabel = (category: Category) => {
    setCategoryLabelsEn((prev) => ({ ...prev, [category]: '' }));
    setCategoryLabelsMy((prev) => ({ ...prev, [category]: '' }));

    if (selectedCategory === category) {
      setSelectedCategory(Category.ALL);
      setSelectedCustomCategoryTab(null);
    }

    const { enKey, myKey } = getCategoryLabelSiteKeys(category);
    void upsertSiteContent({
      [enKey]: '',
      [myKey]: '',
    }).catch((error) => {
      const message = error instanceof Error ? error.message : 'Failed to remove tab label.';
      setUploadMessage(message);
    });
  };

  const handleCustomCategoryTabChange = (index: number, value: string) => {
    if (language === 'en') {
      setCustomCategoryTabsEn((prev) => prev.map((item, currentIndex) => (currentIndex === index ? value : item)));
      return;
    }
    setCustomCategoryTabsMy((prev) => prev.map((item, currentIndex) => (currentIndex === index ? value : item)));
  };

  const handleAddCategoryTabLabel = () => {
    if (language === 'en') {
      setCustomCategoryTabsEn((prev) => {
        const next = [...prev, ''];
        setSelectedCustomCategoryTab(next.length - 1);
        return next;
      });
    } else {
      setCustomCategoryTabsMy((prev) => {
        const next = [...prev, ''];
        setSelectedCustomCategoryTab(next.length - 1);
        return next;
      });
    }

    setSelectedCategory(Category.ALL);
  };

  const handleRemoveCategoryTabLabel = (index: number) => {
    if (language === 'en') {
      setCustomCategoryTabsEn((prev) => prev.filter((_, currentIndex) => currentIndex !== index));
    } else {
      setCustomCategoryTabsMy((prev) => prev.filter((_, currentIndex) => currentIndex !== index));
    }

    if (selectedCustomCategoryTab === null) {
      return;
    }

    if (selectedCustomCategoryTab === index) {
      setSelectedCustomCategoryTab(null);
      setSelectedCategory(Category.ALL);
      return;
    }

    if (selectedCustomCategoryTab > index) {
      setSelectedCustomCategoryTab((prev) => (prev === null ? null : prev - 1));
    }
  };

  const requestDeleteConfirmation = (message: string, onConfirm: () => void) => {
    setDeleteConfirmMessage(message);
    setPendingDeleteAction(() => onConfirm);
    setShowDeleteConfirm(true);
  };

  const closeDeleteConfirmation = () => {
    setShowDeleteConfirm(false);
    setDeleteConfirmMessage('');
    setPendingDeleteAction(null);
  };

  const confirmDelete = () => {
    pendingDeleteAction?.();
    closeDeleteConfirmation();
  };

  const handleDeleteNavbar = () => {
    requestDeleteConfirmation('Delete navbar content? This will clear the brand name.', () => {
      setBrandName('');
      void upsertSiteContent({
        brand_name: '',
      });
      if (activeEditor === 'navbar') {
        setActiveEditor(null);
      }
    });
  };

  const handleDeleteSection = (section: Exclude<EditorSection, 'product' | 'navbar'>) => {
    requestDeleteConfirmation(`Delete ${section} content?`, () => {
      if (section === 'hero') {
        setHeroTagline('');
        setHeroTitleLineOne('');
        setHeroTitleLineTwo('');
        setHeroBannerImage('');
        void upsertSiteContent({
          hero_tagline: '',
          hero_title_line_one: '',
          hero_title_line_two: '',
          hero_banner_image: '',
        });
      }

      if (section === 'featured') {
        setFeaturedTitle('');
        setFeaturedDescription('');
        setCustomCategoryTabsEn([]);
        setCustomCategoryTabsMy([]);
        setSelectedCustomCategoryTab(null);
        setProducts([]);
        setCartItems([]);
        setEditingProductId(null);
        void upsertSiteContent({
          featured_title: '',
          featured_description: '',
          custom_category_tabs_en: '[]',
          custom_category_tabs_my: '[]',
        });
        void clearProductsInSupabase();
      }

      if (section === 'story') {
        setStoryTitle('');
        setStoryDescription('');
        setProfileImage('');
        void upsertSiteContent({
          story_title: '',
          story_description: '',
          profile_image: '',
        });
      }

      if (section === 'newsletter') {
        setNewsletterTitle('');
        setNewsletterDescription('');
        void upsertSiteContent({
          newsletter_title: '',
          newsletter_description: '',
        });
      }

      if (section === 'footer') {
        setFooterDescription('');
        void upsertSiteContent({
          footer_description: '',
        });
      }

      if (activeEditor === section) {
        setActiveEditor(null);
      }
    });
  };

  const handleDeleteProduct = (productId: string) => {
    requestDeleteConfirmation('Delete this product?', () => {
      void handleRemoveProduct(productId);
    });
  };

  const upsertSiteContent = async (entries: Record<string, string>) => {
    const payload = Object.entries(entries).map(([key, value]) => ({
      key,
      value,
    }));

    const { error } = await supabase.from('site_content').upsert(payload, { onConflict: 'key' });

    if (error) {
      throw error;
    }
  };

  const saveProductsToSupabase = async (productsToSave: Product[]) => {
    const payload = productsToSave.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      image: product.image,
      rating: product.rating,
      reviews: product.reviews,
      is_best_seller: Boolean(product.isBestSeller),
    }));

    const { error } = await supabase.from('products').upsert(payload, { onConflict: 'id' });

    if (error) {
      throw error;
    }
  };

  const clearProductsInSupabase = async () => {
    const { error } = await supabase.from('products').delete().neq('id', '');

    if (error) {
      setUploadMessage(`Failed to clear products in Supabase: ${error.message}`);
      return;
    }

    setUploadMessage('Products cleared successfully.');
  };

  const handleSectionUpdate = async (sectionLabel: string) => {
    try {
      if (sectionLabel === 'Navbar') {
        await upsertSiteContent({
          brand_name: brandName,
        });
      }

      if (sectionLabel === 'Hero') {
        await upsertSiteContent({
          hero_tagline: heroTagline,
          hero_title_line_one: heroTitleLineOne,
          hero_title_line_two: heroTitleLineTwo,
          hero_banner_image: heroBannerImage,
        });
      }

      if (sectionLabel === 'Featured') {
        await upsertSiteContent({
          featured_title: featuredTitle,
          featured_description: featuredDescription,
          category_label_all_en: categoryLabelsEn[Category.ALL],
          category_label_mens_en: categoryLabelsEn[Category.MENS],
          category_label_womens_en: categoryLabelsEn[Category.WOMENS],
          category_label_accessories_en: categoryLabelsEn[Category.ACCESSORIES],
          category_label_footwear_en: categoryLabelsEn[Category.FOOTWEAR],
          category_label_all_my: categoryLabelsMy[Category.ALL],
          category_label_mens_my: categoryLabelsMy[Category.MENS],
          category_label_womens_my: categoryLabelsMy[Category.WOMENS],
          category_label_accessories_my: categoryLabelsMy[Category.ACCESSORIES],
          category_label_footwear_my: categoryLabelsMy[Category.FOOTWEAR],
          custom_category_tabs_en: JSON.stringify(customCategoryTabsEn),
          custom_category_tabs_my: JSON.stringify(customCategoryTabsMy),
        });
        await saveProductsToSupabase(products);
      }

      if (sectionLabel === 'Story') {
        await upsertSiteContent({
          story_title: storyTitle,
          story_description: storyDescription,
          profile_image: profileImage,
        });
      }

      if (sectionLabel === 'Newsletter') {
        await upsertSiteContent({
          newsletter_title: newsletterTitle,
          newsletter_description: newsletterDescription,
        });
      }

      if (sectionLabel === 'Footer') {
        await upsertSiteContent({
          footer_description: footerDescription,
        });
      }

      if (sectionLabel === 'Product') {
        await saveProductsToSupabase(products);
      }

      setUploadMessage(`${sectionLabel} updated successfully.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Update failed.';
      setUploadMessage(`Failed to update ${sectionLabel}: ${message}`);
    }
  };

  const applyTextFormat = (value: string, action: TextFormatAction) => {
    if (action === 'upper') {
      return value.toUpperCase();
    }
    if (action === 'lower') {
      return value.toLowerCase();
    }
    if (action === 'title') {
      return value
        .toLowerCase()
        .replace(/\b\w/g, (character) => character.toUpperCase());
    }
    return value.trim();
  };

  const renderTextFormatBar = (value: string, onChange: (next: string) => void) => (
    <div className="flex flex-wrap items-center gap-2 mb-2">
      <button
        type="button"
        onClick={() => onChange(applyTextFormat(value, 'upper'))}
        className="text-[10px] uppercase tracking-[0.2em] px-2 py-1 border border-aura-black/20 hover:bg-aura-black hover:text-white transition-colors"
      >
        Upper
      </button>
      <button
        type="button"
        onClick={() => onChange(applyTextFormat(value, 'lower'))}
        className="text-[10px] uppercase tracking-[0.2em] px-2 py-1 border border-aura-black/20 hover:bg-aura-black hover:text-white transition-colors"
      >
        Lower
      </button>
      <button
        type="button"
        onClick={() => onChange(applyTextFormat(value, 'title'))}
        className="text-[10px] uppercase tracking-[0.2em] px-2 py-1 border border-aura-black/20 hover:bg-aura-black hover:text-white transition-colors"
      >
        Title
      </button>
      <button
        type="button"
        onClick={() => onChange(applyTextFormat(value, 'trim'))}
        className="text-[10px] uppercase tracking-[0.2em] px-2 py-1 border border-aura-black/20 hover:bg-aura-black hover:text-white transition-colors"
      >
        Trim
      </button>
    </div>
  );

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const localizedCategoryLabels: Record<Category, string> = language === 'en' ? categoryLabelsEn : categoryLabelsMy;
  const activeCustomCategoryTabs = language === 'en' ? customCategoryTabsEn : customCategoryTabsMy;

  const hasHeroContent = Boolean(heroBannerImage || heroTagline || heroTitleLineOne || heroTitleLineTwo);

  const uploadImageToSupabase = async (
    file: File,
    bucket: 'content-images' | 'product-images',
    folder: string,
  ) => {
    const extension = file.name.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
    const filePath = `${folder}/${fileName}`;

    const { data, error } = await supabase.storage.from(bucket).upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (error) {
      throw error;
    }

    const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
    return publicUrlData.publicUrl;
  };

  const fetchLatestImageFromBucketFolder = async (
    bucket: 'content-images' | 'product-images',
    folder: string,
  ) => {
    const { data, error } = await supabase.storage.from(bucket).list(folder, {
      limit: 100,
      sortBy: { column: 'created_at', order: 'desc' },
    });

    if (error) {
      throw error;
    }

    const latestFile = data?.find((item) => !item.name.endsWith('/'));
    if (!latestFile) {
      return '';
    }

    const filePath = `${folder}/${latestFile.name}`;
    const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return publicUrlData.publicUrl;
  };

  const handleUploadError = (error: unknown) => {
    const errorMessage = error instanceof Error ? error.message : 'Image upload failed.';
    setUploadMessage(errorMessage);
  };

  const handleHeroFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setPendingHeroFile(file);
    setUploadMessage(file ? `Selected hero file: ${file.name}` : '');
  };

  const handleStoryFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setPendingStoryFile(file);
    setUploadMessage(file ? `Selected story file: ${file.name}` : '');
  };

  const handleProductFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    setPendingProductFiles(files);
    setUploadMessage(files.length > 0 ? `Selected ${files.length} product image(s).` : '');
  };

  const handleRemoveSelectedHeroFile = () => {
    setPendingHeroFile(null);
    setHeroFileInputKey((prev) => prev + 1);
    setUploadMessage('Removed selected hero file.');
  };

  const handleRemoveSelectedStoryFile = () => {
    setPendingStoryFile(null);
    setStoryFileInputKey((prev) => prev + 1);
    setUploadMessage('Removed selected story file.');
  };

  const handleRemoveSelectedProductFile = () => {
    setPendingProductFiles([]);
    setProductFileInputKey((prev) => prev + 1);
    setUploadMessage('Removed selected product files.');
  };

  const handleHeroImageUpdate = async () => {
    const file = pendingHeroFile;
    if (!file) {
      setUploadMessage('Please select a hero image first.');
      return;
    }

    setIsUploadingImage(true);
    setUploadMessage('Uploading hero image...');

    try {
      const publicUrl = await uploadImageToSupabase(file, 'content-images', 'hero');
      setHeroBannerImage(publicUrl);
      setUploadMessage('Hero image uploaded successfully.');
      setPendingHeroFile(null);
      setHeroFileInputKey((prev) => prev + 1);
    } catch (error) {
      handleUploadError(error);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleStoryImageUpdate = async () => {
    const file = pendingStoryFile;
    if (!file) {
      setUploadMessage('Please select a story image first.');
      return;
    }

    setIsUploadingImage(true);
    setUploadMessage('Uploading story image...');

    try {
      const publicUrl = await uploadImageToSupabase(file, 'content-images', 'story');
      setProfileImage(publicUrl);
      setUploadMessage('Story image uploaded successfully.');
      setPendingStoryFile(null);
      setStoryFileInputKey((prev) => prev + 1);
    } catch (error) {
      handleUploadError(error);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleProductImageUpdate = async (targetProductId?: string) => {
    const resolvedTargetProductId = targetProductId ?? editingProductId ?? viewingProductId;
    const targetProduct = resolvedTargetProductId
      ? products.find((product) => product.id === resolvedTargetProductId)
      : null;

    if (pendingProductFiles.length === 0 || !targetProduct) {
      if (pendingProductFiles.length === 0) {
        setUploadMessage('Please select product images first.');
      } else {
        setUploadMessage('Product not found for upload.');
      }
      return;
    }

    setIsUploadingImage(true);
    setUploadMessage(`Uploading ${pendingProductFiles.length} product image(s)...`);

    try {
      const uploadedUrls = await Promise.all(
        pendingProductFiles.map((file) => uploadImageToSupabase(file, 'product-images', 'products')),
      );

      const currentUrls = getProductImageList(targetProduct.image);
      const mergedUrls = [...currentUrls, ...uploadedUrls];

      setProducts((prev) =>
        prev.map((product) =>
          product.id === targetProduct.id
            ? { ...product, image: mergedUrls.join('\n') }
            : product,
        ),
      );
      setUploadMessage(`Uploaded ${uploadedUrls.length} product image(s) successfully.`);
      setPendingProductFiles([]);
      setProductFileInputKey((prev) => prev + 1);
    } catch (error) {
      handleUploadError(error);
    } finally {
      setIsUploadingImage(false);
    }
  };

  useEffect(() => {
    void supabase.auth.getSession();
  }, []);

  useEffect(() => {
    const loadPersistedData = async () => {
      try {
        const { data: siteContentRows, error: siteContentError } = await supabase
          .from('site_content')
          .select('key, value');

        if (siteContentError) {
          setUploadMessage(`Failed to load site content: ${siteContentError.message}`);
        } else if (siteContentRows) {
          const siteMap = new Map(siteContentRows.map((row) => [row.key, row.value]));

          if (siteMap.has('brand_name')) {
            setBrandName(siteMap.get('brand_name') ?? '');
          }
          if (siteMap.has('hero_tagline')) {
            setHeroTagline(siteMap.get('hero_tagline') ?? '');
          }
          if (siteMap.has('hero_title_line_one')) {
            setHeroTitleLineOne(siteMap.get('hero_title_line_one') ?? '');
          }
          if (siteMap.has('hero_title_line_two')) {
            setHeroTitleLineTwo(siteMap.get('hero_title_line_two') ?? '');
          }
          if (siteMap.has('hero_banner_image')) {
            setHeroBannerImage(siteMap.get('hero_banner_image') ?? '');
          }
          if (siteMap.has('featured_title')) {
            setFeaturedTitle(siteMap.get('featured_title') ?? '');
          }
          if (siteMap.has('featured_description')) {
            setFeaturedDescription(siteMap.get('featured_description') ?? '');
          }
          if (siteMap.has('story_title')) {
            setStoryTitle(siteMap.get('story_title') ?? '');
          }
          if (siteMap.has('story_description')) {
            setStoryDescription(siteMap.get('story_description') ?? '');
          }
          if (siteMap.has('profile_image')) {
            setProfileImage(siteMap.get('profile_image') ?? '');
          }
          if (siteMap.has('newsletter_title')) {
            setNewsletterTitle(siteMap.get('newsletter_title') ?? '');
          }
          if (siteMap.has('newsletter_description')) {
            setNewsletterDescription(siteMap.get('newsletter_description') ?? '');
          }
          if (siteMap.has('footer_description')) {
            setFooterDescription(siteMap.get('footer_description') ?? '');
          }
          setCategoryLabelsEn((prev) => ({
            ...prev,
            [Category.ALL]: siteMap.get('category_label_all_en') ?? prev[Category.ALL],
            [Category.MENS]: siteMap.get('category_label_mens_en') ?? prev[Category.MENS],
            [Category.WOMENS]: siteMap.get('category_label_womens_en') ?? prev[Category.WOMENS],
            [Category.ACCESSORIES]: siteMap.get('category_label_accessories_en') ?? prev[Category.ACCESSORIES],
            [Category.FOOTWEAR]: siteMap.get('category_label_footwear_en') ?? prev[Category.FOOTWEAR],
          }));
          setCategoryLabelsMy((prev) => ({
            ...prev,
            [Category.ALL]: siteMap.get('category_label_all_my') ?? prev[Category.ALL],
            [Category.MENS]: siteMap.get('category_label_mens_my') ?? prev[Category.MENS],
            [Category.WOMENS]: siteMap.get('category_label_womens_my') ?? prev[Category.WOMENS],
            [Category.ACCESSORIES]: siteMap.get('category_label_accessories_my') ?? prev[Category.ACCESSORIES],
            [Category.FOOTWEAR]: siteMap.get('category_label_footwear_my') ?? prev[Category.FOOTWEAR],
          }));

          const customTabsEnRaw = siteMap.get('custom_category_tabs_en');
          const customTabsMyRaw = siteMap.get('custom_category_tabs_my');

          if (customTabsEnRaw) {
            try {
              const parsedEn = JSON.parse(customTabsEnRaw);
              setCustomCategoryTabsEn(Array.isArray(parsedEn) ? parsedEn.map((item) => String(item)) : []);
            } catch {
              setCustomCategoryTabsEn([]);
            }
          }

          if (customTabsMyRaw) {
            try {
              const parsedMy = JSON.parse(customTabsMyRaw);
              setCustomCategoryTabsMy(Array.isArray(parsedMy) ? parsedMy.map((item) => String(item)) : []);
            } catch {
              setCustomCategoryTabsMy([]);
            }
          }
        }

        try {
          const latestHeroImage = await fetchLatestImageFromBucketFolder('content-images', 'hero');
          if (latestHeroImage) {
            setHeroBannerImage(latestHeroImage);
          }
        } catch (heroImageError) {
          const message = heroImageError instanceof Error ? heroImageError.message : 'Failed to load hero image.';
          setUploadMessage((prev) => {
            if (prev) {
              return `${prev} | ${message}`;
            }
            return message;
          });
        }

        const { data: productRows, error: productsError } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (productsError) {
          setUploadMessage((prev) => {
            if (prev) {
              return `${prev} | Failed to load products: ${productsError.message}`;
            }
            return `Failed to load products: ${productsError.message}`;
          });
        } else if (productRows) {
          const mappedProducts: Product[] = productRows.map((row) => ({
            id: String(row.id),
            name: String(row.name ?? ''),
            description: String(row.description ?? ''),
            price: Number(row.price ?? 0),
            category: Object.values(Category).includes(row.category as Category)
              ? (row.category as Category)
              : Category.ACCESSORIES,
            image: String(row.image ?? ''),
            rating: Number(row.rating ?? 0),
            reviews: Number(row.reviews ?? 0),
            isBestSeller: Boolean(row.is_best_seller ?? row.isBestSeller),
          }));

          setProducts(mappedProducts);
        }
      } finally {
        setIsHydratingSiteContent(false);
        setIsHydratingProducts(false);
      }
    };

    void loadPersistedData();
  }, []);

  useEffect(() => {
    if (isHydratingSiteContent) {
      return;
    }

    const debounceId = window.setTimeout(() => {
      void upsertSiteContent({
        brand_name: brandName,
        hero_tagline: heroTagline,
        hero_title_line_one: heroTitleLineOne,
        hero_title_line_two: heroTitleLineTwo,
        hero_banner_image: heroBannerImage,
        featured_title: featuredTitle,
        featured_description: featuredDescription,
        story_title: storyTitle,
        story_description: storyDescription,
        profile_image: profileImage,
        newsletter_title: newsletterTitle,
        newsletter_description: newsletterDescription,
        footer_description: footerDescription,
        category_label_all_en: categoryLabelsEn[Category.ALL],
        category_label_mens_en: categoryLabelsEn[Category.MENS],
        category_label_womens_en: categoryLabelsEn[Category.WOMENS],
        category_label_accessories_en: categoryLabelsEn[Category.ACCESSORIES],
        category_label_footwear_en: categoryLabelsEn[Category.FOOTWEAR],
        category_label_all_my: categoryLabelsMy[Category.ALL],
        category_label_mens_my: categoryLabelsMy[Category.MENS],
        category_label_womens_my: categoryLabelsMy[Category.WOMENS],
        category_label_accessories_my: categoryLabelsMy[Category.ACCESSORIES],
        category_label_footwear_my: categoryLabelsMy[Category.FOOTWEAR],
        custom_category_tabs_en: JSON.stringify(customCategoryTabsEn),
        custom_category_tabs_my: JSON.stringify(customCategoryTabsMy),
      }).catch((error) => {
        const message = error instanceof Error ? error.message : 'Auto sync failed.';
        setUploadMessage(`Failed to sync content: ${message}`);
      });
    }, 600);

    return () => window.clearTimeout(debounceId);
  }, [
    isHydratingSiteContent,
    brandName,
    heroTagline,
    heroTitleLineOne,
    heroTitleLineTwo,
    heroBannerImage,
    featuredTitle,
    featuredDescription,
    storyTitle,
    storyDescription,
    profileImage,
    newsletterTitle,
    newsletterDescription,
    footerDescription,
    categoryLabelsEn,
    categoryLabelsMy,
    customCategoryTabsEn,
    customCategoryTabsMy,
  ]);

  useEffect(() => {
    if (isHydratingProducts) {
      return;
    }

    const debounceId = window.setTimeout(() => {
      void saveProductsToSupabase(products).catch((error) => {
        const message = error instanceof Error ? error.message : 'Product sync failed.';
        setUploadMessage(`Failed to sync products: ${message}`);
      });
    }, 600);

    return () => window.clearTimeout(debounceId);
  }, [isHydratingProducts, products]);

  useEffect(() => {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLanguage === 'en' || savedLanguage === 'my') {
      setLanguage(savedLanguage);
    }
    setShowLanguagePicker(true);
  }, []);

  useEffect(() => {
    setUploadMessage('');
    setPendingHeroFile(null);
    setPendingStoryFile(null);
    setPendingProductFiles([]);
    setHeroFileInputKey((prev) => prev + 1);
    setStoryFileInputKey((prev) => prev + 1);
    setProductFileInputKey((prev) => prev + 1);
  }, [activeEditor]);

  useEffect(() => {
    setActiveProductImageIndex(0);
  }, [viewingProductId]);

  return (
    <div className="min-h-screen flex flex-col bg-aura-white">
      <Navbar
        brandName={brandName}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        language={language}
        onLanguageChange={handleLanguageChange}
        labels={t.navbar}
        isSuperAdmin={isSuperAdminAuthenticated}
        onEditNavbar={() => openEditor('navbar')}
        onDeleteNavbar={handleDeleteNavbar}
      />

      <main className="flex-1">
        {viewingProduct ? (
          <section className="py-24 px-6 md:px-12 max-w-[1400px] mx-auto">
            {(() => {
              const viewingProductImages = getProductImageList(viewingProduct.image);
              const currentViewingProductImage = viewingProductImages[activeProductImageIndex] ?? '';

              return (
                <>
            <button
              type="button"
              onClick={goToMainPage}
              className="mb-8 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] px-4 py-3 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors"
            >
              <ChevronLeft size={20} strokeWidth={1.8} />
              Back
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="relative bg-aura-cream aspect-[4/5] overflow-hidden">
                {currentViewingProductImage && (
                  <img
                    src={currentViewingProductImage}
                    alt={viewingProduct.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}

                {viewingProductImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveProductImageIndex((prev) =>
                          prev === 0 ? viewingProductImages.length - 1 : prev - 1,
                        )
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2 border border-white/80 bg-aura-black/70 text-white hover:bg-aura-white hover:text-aura-black transition-colors"
                      aria-label="Previous image"
                    >
                      <ChevronLeft size={18} strokeWidth={1.8} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveProductImageIndex((prev) =>
                          prev === viewingProductImages.length - 1 ? 0 : prev + 1,
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 border border-white/80 bg-aura-black/70 text-white hover:bg-aura-white hover:text-aura-black transition-colors"
                      aria-label="Next image"
                    >
                      <ChevronRight size={18} strokeWidth={1.8} />
                    </button>
                  </>
                )}
              </div>

              <div className="space-y-6">
                {isSuperAdminAuthenticated ? (
                  <>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Product Name</label>
                      <input
                        type="text"
                        value={viewingProduct.name}
                        onChange={(event) => handleProductFieldChange(viewingProduct.id, 'name', event.target.value)}
                        className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Image URL</label>
                      <input
                        type="url"
                        value={viewingProduct.image}
                        onChange={(event) => handleProductFieldChange(viewingProduct.id, 'image', event.target.value)}
                        className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Upload Product Image</label>
                      <input
                        key={productFileInputKey}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleProductFileSelect}
                        disabled={isUploadingImage}
                        className="w-full text-sm border border-aura-black/30 p-2 bg-white/60 file:mr-4 file:px-4 file:py-2 file:border file:border-aura-black file:bg-aura-black file:text-white file:uppercase file:tracking-[0.2em] file:text-[10px] file:font-semibold hover:file:bg-aura-white hover:file:text-aura-black hover:file:border-aura-black transition-colors"
                      />
                      {pendingProductFiles.length > 0 && (
                        <p className="text-xs text-aura-accent mt-2">
                          Selected: {pendingProductFiles.map((file) => file.name).join(', ')}
                        </p>
                      )}
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleProductImageUpdate(viewingProduct.id)}
                          disabled={isUploadingImage || pendingProductFiles.length === 0}
                          className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-aura-white hover:text-aura-black transition-colors"
                        >
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveSelectedProductFile}
                          disabled={isUploadingImage || pendingProductFiles.length === 0}
                          className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black/30 hover:bg-aura-black hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          Remove Selected File
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Description</label>
                      <div className="mb-2 w-40">
                        <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-1">Text Size (px)</label>
                        <input
                          type="number"
                          min={10}
                          max={48}
                          step={1}
                          value={productDescriptionTextSize}
                          onChange={(event) => {
                            const nextSize = Number(event.target.value);
                            if (!Number.isNaN(nextSize)) {
                              setProductDescriptionTextSize(Math.min(48, Math.max(10, nextSize)));
                            }
                          }}
                          className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black"
                        />
                      </div>
                      <textarea
                        value={viewingProduct.description}
                        onChange={(event) => handleProductFieldChange(viewingProduct.id, 'description', event.target.value)}
                        rows={5}
                        className="w-full bg-transparent border border-aura-black/20 p-3 text-sm focus:outline-none focus:border-aura-black"
                        style={{ fontSize: `${productDescriptionTextSize}px` }}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Price</label>
                        <div className="mb-2 w-40">
                          <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-1">Text Size (px)</label>
                          <input
                            type="number"
                            min={10}
                            max={48}
                            step={1}
                            value={productPriceTextSize}
                            onChange={(event) => {
                              const nextSize = Number(event.target.value);
                              if (!Number.isNaN(nextSize)) {
                                setProductPriceTextSize(Math.min(48, Math.max(10, nextSize)));
                              }
                            }}
                            className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black"
                          />
                        </div>
                        <input
                          type="number"
                          value={viewingProduct.price}
                          onChange={(event) => handleProductFieldChange(viewingProduct.id, 'price', event.target.value)}
                          className="w-full bg-transparent border-b border-aura-black/20 py-2 font-bold focus:outline-none focus:border-aura-black"
                          style={{ fontSize: `${productPriceTextSize}px` }}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Category</label>
                        <select
                          value={viewingProduct.category}
                          onChange={(event) => handleProductFieldChange(viewingProduct.id, 'category', event.target.value)}
                          className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black"
                        >
                          {PRODUCT_CATEGORIES.map((category) => (
                            <option key={category} value={category}>{category}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Rating</label>
                        <input
                          type="number"
                          step="0.1"
                          value={viewingProduct.rating}
                          onChange={(event) => handleProductFieldChange(viewingProduct.id, 'rating', event.target.value)}
                          className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Reviews</label>
                        <input
                          type="number"
                          value={viewingProduct.reviews}
                          onChange={(event) => handleProductFieldChange(viewingProduct.id, 'reviews', event.target.value)}
                          className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black"
                        />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-aura-accent">
                      <input
                        type="checkbox"
                        checked={Boolean(viewingProduct.isBestSeller)}
                        onChange={(event) => handleProductFieldChange(viewingProduct.id, 'isBestSeller', event.target.checked ? 'true' : 'false')}
                      />
                      Best Seller
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleSectionUpdate('Product')}
                        className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleDeleteProduct(viewingProduct.id);
                          closeProductDetailPage();
                        }}
                        className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black/30 hover:bg-aura-black hover:text-white transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <h1 className="text-4xl font-serif">{viewingProduct.name}</h1>
                    <p className="text-aura-accent text-sm uppercase tracking-[0.2em]">{viewingProduct.category}</p>
                    <p className="text-aura-accent text-sm leading-relaxed">{viewingProduct.description}</p>
                    <button
                      type="button"
                      onClick={() => handleAddToCart(viewingProduct)}
                      className="text-[10px] uppercase tracking-[0.2em] px-4 py-3 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors"
                    >
                      {t.productCard.addToCart}
                    </button>
                  </>
                )}
              </div>
            </div>
                </>
              );
            })()}
          </section>
        ) : (
          <>
        {(hasHeroContent || isSuperAdminAuthenticated) && (
        <section className={`relative h-screen w-full overflow-hidden flex items-center px-6 md:px-12 ${heroBannerImage ? '' : 'bg-aura-cream'}`}>
          {isSuperAdminAuthenticated && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEditor('hero')}
                className="text-[10px] uppercase tracking-[0.2em] px-4 py-2.5 border border-white bg-white text-aura-black font-semibold shadow-lg hover:bg-aura-black hover:text-white hover:border-aura-black transition-colors"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSection('hero')}
                className="text-[10px] uppercase tracking-[0.2em] px-4 py-2.5 border border-white bg-aura-black text-white font-semibold shadow-lg hover:bg-white hover:text-aura-black hover:border-aura-black transition-colors"
              >
                Delete
              </button>
            </div>
          )}
          <div className="absolute inset-0 z-0">
            {heroBannerImage && (
              <img
                src={heroBannerImage}
                alt="Hero"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            )}
            {heroBannerImage && <div className="absolute inset-0 bg-aura-black/20" />}
          </div>

          <div className={`relative z-10 max-w-4xl ${heroBannerImage ? 'text-white' : 'text-aura-black'}`}>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs uppercase tracking-[0.5em] mb-6 font-medium"
            >
              {heroTagline}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-7xl md:text-9xl font-serif mb-12 leading-tight"
            >
              {heroTitleLineOne} <br /> <span className="italic">{heroTitleLineTwo}</span>
            </motion.h1>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
              <button
                type="button"
                onClick={handleExploreShopClick}
                className={`group flex items-center gap-4 text-sm uppercase tracking-[0.3em] font-medium border-b pb-2 hover:gap-8 transition-all ${heroBannerImage ? 'border-white' : 'border-aura-black'}`}
              >
                {t.hero.exploreShop} <ArrowRight size={16} strokeWidth={1.5} />
              </button>
            </motion.div>
          </div>

          <div className={`absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 ${heroBannerImage ? 'text-white/60' : 'text-aura-accent'}`}>
            <span className="text-[10px] uppercase tracking-widest">{t.hero.scroll}</span>
            <div className={`w-[1px] h-12 ${heroBannerImage ? 'bg-gradient-to-b from-white to-transparent' : 'bg-gradient-to-b from-aura-black/60 to-transparent'}`} />
          </div>
        </section>
        )}

        <section ref={productSectionRef} className="relative py-24 px-6 md:px-12 max-w-[1800px] mx-auto">
          {isSuperAdminAuthenticated && (
            <div className="absolute top-8 right-6 flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEditor('featured')}
                className="text-[10px] uppercase tracking-[0.2em] px-4 py-2.5 border border-aura-black bg-aura-black text-white font-semibold shadow-md hover:bg-aura-white hover:text-aura-black transition-colors"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSection('featured')}
                className="text-[10px] uppercase tracking-[0.2em] px-4 py-2.5 border border-aura-black bg-aura-white text-aura-black font-semibold shadow-md hover:bg-aura-black hover:text-white transition-colors"
              >
                Delete
              </button>
            </div>
          )}
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div className="max-w-xl">
              <h2 className="text-4xl md:text-6xl font-serif mb-6">{featuredTitle}</h2>
              <p className="text-aura-accent text-sm leading-relaxed">{featuredDescription}</p>
            </div>

            <div className="flex gap-8 overflow-x-auto hide-scrollbar pb-2">
              {Object.values(Category)
                .filter((cat) => localizedCategoryLabels[cat].trim() !== '')
                .map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setSelectedCustomCategoryTab(null);
                    }}
                    className={`text-sm uppercase tracking-[0.3em] font-medium transition-all pb-1 border-b ${
                      selectedCategory === cat && selectedCustomCategoryTab === null
                        ? 'border-aura-black opacity-100'
                        : 'border-transparent opacity-40 hover:opacity-100'
                    }`}
                  >
                    {localizedCategoryLabels[cat]}
                  </button>
                ))}
              {activeCustomCategoryTabs.map((label, index) => (
                <button
                  key={`custom-tab-${index}`}
                  onClick={() => {
                    setSelectedCategory(Category.ALL);
                    setSelectedCustomCategoryTab(index);
                  }}
                  className={`text-sm uppercase tracking-[0.3em] font-medium transition-all pb-1 border-b ${
                    selectedCustomCategoryTab === index
                      ? 'border-aura-black opacity-100'
                      : 'border-transparent opacity-40 hover:opacity-100'
                  }`}
                >
                  {label || '+'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-8 gap-y-10 sm:gap-y-16">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                onOpenProduct={openProductDetailPage}
                isSuperAdmin={isSuperAdminAuthenticated}
                onEditProduct={openProductEditor}
                onDeleteProduct={handleDeleteProduct}
                labels={t.productCard}
              />
            ))}

            {isSuperAdminAuthenticated && (
              <button
                type="button"
                onClick={handleAddProduct}
                className={`${filteredProducts.length === 0 ? 'col-span-full' : ''} min-h-[220px] sm:min-h-[420px] border border-aura-black/20 bg-aura-cream/40 hover:bg-aura-cream transition-colors flex flex-col items-center justify-center gap-4`}
                aria-label="Add product"
              >
                <span className="text-7xl leading-none font-serif">+</span>
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold">Add Product</span>
              </button>
            )}
          </div>
        </section>

        <section className="relative grid grid-cols-1 lg:grid-cols-2 bg-aura-cream">
          {isSuperAdminAuthenticated && (
            <div className="absolute top-8 right-8 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEditor('story')}
                className="text-[10px] uppercase tracking-[0.2em] px-4 py-2.5 border border-aura-black bg-aura-black text-white font-semibold shadow-md hover:bg-aura-white hover:text-aura-black transition-colors"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSection('story')}
                className="text-[10px] uppercase tracking-[0.2em] px-4 py-2.5 border border-aura-black bg-aura-white text-aura-black font-semibold shadow-md hover:bg-aura-black hover:text-white transition-colors"
              >
                Delete
              </button>
            </div>
          )}
          <div className="p-12 md:p-24 flex flex-col justify-center">
            <span className="text-sm uppercase tracking-[0.5em] text-aura-accent mb-8">{t.story.ourPhilosophy}</span>
            <h2 className="text-4xl md:text-6xl font-serif mb-8 italic">{storyTitle}</h2>
            <p className="text-aura-accent text-sm leading-relaxed mb-12 max-w-md">{storyDescription}</p>
            <button className="w-fit text-base uppercase tracking-[0.3em] font-medium border-b border-aura-black pb-2 hover:opacity-60 transition-opacity">
              {t.story.readOurStory}
            </button>
          </div>
          <div className="h-[600px] lg:h-auto">
            {profileImage && (
              <img
                src={profileImage}
                alt="Story"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            )}
          </div>
        </section>

        <section className="relative py-32 px-6 text-center max-w-2xl mx-auto">
          {isSuperAdminAuthenticated && (
            <div className="absolute top-4 right-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEditor('newsletter')}
                className="text-[10px] uppercase tracking-[0.2em] px-4 py-2.5 border border-aura-black bg-aura-black text-white font-semibold shadow-md hover:bg-aura-white hover:text-aura-black transition-colors"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSection('newsletter')}
                className="text-[10px] uppercase tracking-[0.2em] px-4 py-2.5 border border-aura-black bg-aura-white text-aura-black font-semibold shadow-md hover:bg-aura-black hover:text-white transition-colors"
              >
                Delete
              </button>
            </div>
          )}
          <h2 className="text-4xl font-serif mb-8">{newsletterTitle}</h2>
          <p className="text-aura-accent text-sm mb-12">{newsletterDescription}</p>
          <form className="flex flex-col sm:flex-row gap-4">
            <input
              type="email"
              placeholder={t.newsletter.emailAddress}
              className="flex-1 bg-transparent border-b border-aura-black/20 py-3 text-sm focus:outline-none focus:border-aura-black transition-colors"
            />
            <button className="text-xs uppercase tracking-[0.3em] font-medium border-b border-aura-black pb-1 hover:opacity-60 transition-opacity">
              {t.newsletter.subscribe}
            </button>
          </form>
        </section>
          </>
        )}
      </main>

      <footer className="relative bg-aura-cream py-24 px-6 md:px-12 border-t border-aura-black/5">
        {isSuperAdminAuthenticated && (
          <div className="absolute top-8 right-8 flex items-center gap-2">
            <button
              type="button"
              onClick={() => openEditor('footer')}
              className="text-[10px] uppercase tracking-[0.2em] px-4 py-2.5 border border-aura-black bg-aura-black text-white font-semibold shadow-md hover:bg-aura-white hover:text-aura-black transition-colors"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => handleDeleteSection('footer')}
              className="text-[10px] uppercase tracking-[0.2em] px-4 py-2.5 border border-aura-black bg-aura-white text-aura-black font-semibold shadow-md hover:bg-aura-black hover:text-white transition-colors"
            >
              Delete
            </button>
          </div>
        )}
        <div className="max-w-[1800px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16">
          <div className="lg:col-span-1">
            <a href="/" className="text-3xl font-serif tracking-widest uppercase mb-8 block">{brandName}</a>
            <p className="text-aura-accent text-xs leading-relaxed max-w-xs">{footerDescription}</p>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.3em] font-bold mb-8">{t.footer.shop}</h4>
            <ul className="space-y-4 text-xs text-aura-accent">
              <li className="hover:text-aura-black cursor-pointer">{t.footer.newArrivals}</li>
              <li className="hover:text-aura-black cursor-pointer">{t.footer.bestSellers}</li>
              <li className="hover:text-aura-black cursor-pointer">{t.footer.collections}</li>
              <li className="hover:text-aura-black cursor-pointer">{t.footer.archive}</li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.3em] font-bold mb-8">{t.footer.support}</h4>
            <ul className="space-y-4 text-xs text-aura-accent">
              <li className="hover:text-aura-black cursor-pointer">{t.footer.shippingReturns}</li>
              <li className="hover:text-aura-black cursor-pointer">{t.footer.sizeGuide}</li>
              <li className="hover:text-aura-black cursor-pointer">{t.footer.contactUs}</li>
              <li className="hover:text-aura-black cursor-pointer">{t.footer.faq}</li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.3em] font-bold mb-8">{t.footer.social}</h4>
            <ul className="space-y-4 text-xs text-aura-accent">
              <li className="hover:text-aura-black cursor-pointer">Instagram</li>
              <li className="hover:text-aura-black cursor-pointer">Pinterest</li>
              <li className="hover:text-aura-black cursor-pointer">Twitter</li>
              <li className="hover:text-aura-black cursor-pointer">LinkedIn</li>
            </ul>
          </div>
        </div>

        <div className="max-w-[1800px] mx-auto mt-24 pt-8 border-t border-aura-black/5 flex flex-col md:flex-row justify-between gap-8 text-[10px] uppercase tracking-widest text-aura-accent">
          <div className="flex gap-8">
            <span>{t.footer.privacyPolicy}</span>
            <span>{t.footer.termsOfService}</span>
            <button type="button" onClick={handleAccessibilityClick} className="hover:text-aura-black transition-colors">
              {t.footer.accessibility}
            </button>
            {isSuperAdminAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setIsSuperAdminAuthenticated(false);
                  setActiveEditor(null);
                }}
                className="hover:text-aura-black transition-colors"
              >
                {t.footer.logoutAdmin}
              </button>
            )}
          </div>
          <span>© 2026 {brandName} {t.footer.rightsReserved}</span>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemove={handleRemoveFromCart}
        labels={t.cartDrawer}
      />

      {showLanguagePicker && (
        <div className="fixed inset-0 z-[240] bg-aura-black/50 flex items-center justify-center px-6">
          <div className="w-full max-w-md border border-aura-black/10 p-8 md:p-10 bg-aura-cream text-center">
            <h2 className="text-3xl font-serif mb-3">{t.languageModal.title}</h2>
            <p className="text-xs uppercase tracking-[0.2em] text-aura-accent mb-8">{t.languageModal.subtitle}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleLanguageChange('en')}
                className="text-[10px] uppercase tracking-[0.2em] px-4 py-3 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors"
              >
                {t.languageModal.english}
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('my')}
                className="text-[10px] uppercase tracking-[0.2em] px-4 py-3 border border-aura-black bg-aura-white text-aura-black font-semibold hover:bg-aura-black hover:text-white transition-colors"
              >
                {t.languageModal.burmese}
              </button>
            </div>
          </div>
        </div>
      )}

      {showSuperAdminLogin && !isSuperAdminAuthenticated && (
        <div className="fixed inset-0 z-[210] bg-aura-black/50 flex items-center justify-center px-6">
          <div className="w-full max-w-md border border-aura-black/10 p-8 md:p-10 bg-aura-cream">
            <h1 className="text-3xl font-serif mb-2">Super Admin Mode</h1>
            <p className="text-xs uppercase tracking-[0.2em] text-aura-accent mb-8">Restricted access</p>

            <form className="space-y-6" onSubmit={handleSuperAdminLogin}>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Username</label>
                <input
                  type="text"
                  value={adminUsername}
                  onChange={(event) => setAdminUsername(event.target.value)}
                  className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Password</label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(event) => setAdminPassword(event.target.value)}
                  className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black transition-colors"
                  required
                />
              </div>

              {adminError && <p className="text-xs text-aura-accent">{adminError}</p>}

              <div className="flex items-center justify-between gap-6">
                <button
                  type="submit"
                  className="text-xs uppercase tracking-[0.3em] font-medium border-b border-aura-black pb-1 hover:opacity-60 transition-opacity"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSuperAdminLogin(false);
                    setAccessibilityClickCount(0);
                    setAdminUsername('');
                    setAdminPassword('');
                    setAdminError('');
                  }}
                  className="text-xs uppercase tracking-[0.3em] font-medium border-b border-aura-black/30 pb-1 hover:opacity-60 transition-opacity"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isSuperAdminAuthenticated && activeEditor && (
        <div className="fixed inset-0 z-[220] bg-aura-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-aura-black/10 p-8 bg-aura-cream">
            <div className="flex items-center justify-between gap-4 mb-8">
              <h2 className="text-2xl font-serif capitalize">Edit {activeEditor}</h2>
              <button type="button" onClick={() => setActiveEditor(null)} className="p-2 hover:opacity-60 transition-opacity">
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            {uploadMessage && (
              <p className="text-xs uppercase tracking-[0.2em] text-aura-accent mb-6">{uploadMessage}</p>
            )}

            {activeEditor === 'navbar' && (
              <div className="space-y-4">
                <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Brand Name</label>
                {renderTextFormatBar(brandName, setBrandName)}
                <input
                  type="text"
                  value={brandName}
                  onChange={(event) => setBrandName(event.target.value)}
                  className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black"
                />
                <button type="button" onClick={() => handleSectionUpdate('Navbar')} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors">Update</button>
              </div>
            )}

            {activeEditor === 'hero' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Hero Tagline</label>
                  {renderTextFormatBar(heroTagline, setHeroTagline)}
                  <input type="text" value={heroTagline} onChange={(event) => setHeroTagline(event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Hero Tagline" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Hero Title Line 1</label>
                  {renderTextFormatBar(heroTitleLineOne, setHeroTitleLineOne)}
                  <input type="text" value={heroTitleLineOne} onChange={(event) => setHeroTitleLineOne(event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Hero Title Line 1" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Hero Title Line 2</label>
                  {renderTextFormatBar(heroTitleLineTwo, setHeroTitleLineTwo)}
                  <input type="text" value={heroTitleLineTwo} onChange={(event) => setHeroTitleLineTwo(event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Hero Title Line 2" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Banner Image URL</label>
                  <input type="url" value={heroBannerImage} onChange={(event) => setHeroBannerImage(event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Banner Image URL" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Upload Banner Image</label>
                  <input key={heroFileInputKey} type="file" accept="image/*" onChange={handleHeroFileSelect} disabled={isUploadingImage} className="w-full text-sm border border-aura-black/30 p-2 bg-white/60 file:mr-4 file:px-4 file:py-2 file:border file:border-aura-black file:bg-aura-black file:text-white file:uppercase file:tracking-[0.2em] file:text-[10px] file:font-semibold hover:file:bg-aura-white hover:file:text-aura-black hover:file:border-aura-black transition-colors" />
                  {pendingHeroFile && <p className="text-xs text-aura-accent mt-2">Selected: {pendingHeroFile.name}</p>}
                  <div className="mt-3 flex items-center gap-2">
                    <button type="button" onClick={handleHeroImageUpdate} disabled={isUploadingImage || !pendingHeroFile} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-aura-white hover:text-aura-black transition-colors">Update</button>
                    <button type="button" onClick={handleRemoveSelectedHeroFile} disabled={isUploadingImage || !pendingHeroFile} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black/30 hover:bg-aura-black hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Remove Selected File</button>
                  </div>
                </div>
                <button type="button" onClick={() => handleSectionUpdate('Hero')} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors">Update</button>
              </div>
            )}

            {activeEditor === 'featured' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Featured Title</label>
                  {renderTextFormatBar(featuredTitle, setFeaturedTitle)}
                  <input type="text" value={featuredTitle} onChange={(event) => setFeaturedTitle(event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Featured Title" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Featured Description</label>
                  {renderTextFormatBar(featuredDescription, setFeaturedDescription)}
                  <textarea value={featuredDescription} onChange={(event) => setFeaturedDescription(event.target.value)} className="w-full bg-transparent border border-aura-black/20 p-3 text-sm focus:outline-none focus:border-aura-black" rows={4} placeholder="Featured Description" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.values(Category).map((cat) => (
                    <div key={cat}>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Tab Label: {cat}</label>
                      {renderTextFormatBar(localizedCategoryLabels[cat], (value) => handleCategoryTabLabelChange(cat, value))}
                      <input
                        type="text"
                        value={localizedCategoryLabels[cat]}
                        onChange={(event) => handleCategoryTabLabelChange(cat, event.target.value)}
                        className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black"
                        placeholder={`Tab label: ${cat}`}
                      />
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => handleRemoveMainCategoryTabLabel(cat)}
                          className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black/30 hover:bg-aura-black hover:text-white transition-colors"
                        >
                          Remove Tab Label
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-aura-accent">Custom Tab Labels</span>
                    <button
                      type="button"
                      onClick={handleAddCategoryTabLabel}
                      className="text-[14px] leading-none px-2 py-1 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors"
                      aria-label="Add category tab label"
                    >
                      +
                    </button>
                  </div>
                  {activeCustomCategoryTabs.map((label, index) => (
                    <div key={`custom-tab-input-${index}`}>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Custom Tab Label {index + 1}</label>
                      {renderTextFormatBar(label, (value) => handleCustomCategoryTabChange(index, value))}
                      <input
                        type="text"
                        value={label}
                        onChange={(event) => handleCustomCategoryTabChange(index, event.target.value)}
                        className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black"
                        placeholder={`Custom tab label ${index + 1}`}
                      />
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => handleRemoveCategoryTabLabel(index)}
                          className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black/30 hover:bg-aura-black hover:text-white transition-colors"
                        >
                          Remove Tab Label
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={handleAddProduct} className="text-xs uppercase tracking-[0.3em] font-medium border-b border-aura-black pb-1 hover:opacity-60 transition-opacity">Add Product</button>
                  <button type="button" onClick={() => handleSectionUpdate('Featured')} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors">Update</button>
                </div>
              </div>
            )}

            {activeEditor === 'story' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Story Title</label>
                  {renderTextFormatBar(storyTitle, setStoryTitle)}
                  <input type="text" value={storyTitle} onChange={(event) => setStoryTitle(event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Story Title" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Story Description</label>
                  {renderTextFormatBar(storyDescription, setStoryDescription)}
                  <textarea value={storyDescription} onChange={(event) => setStoryDescription(event.target.value)} className="w-full bg-transparent border border-aura-black/20 p-3 text-sm focus:outline-none focus:border-aura-black" rows={4} placeholder="Story Description" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Profile Image URL</label>
                  <input type="url" value={profileImage} onChange={(event) => setProfileImage(event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Profile Image URL" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Upload Story Image</label>
                  <input key={storyFileInputKey} type="file" accept="image/*" onChange={handleStoryFileSelect} disabled={isUploadingImage} className="w-full text-sm border border-aura-black/30 p-2 bg-white/60 file:mr-4 file:px-4 file:py-2 file:border file:border-aura-black file:bg-aura-black file:text-white file:uppercase file:tracking-[0.2em] file:text-[10px] file:font-semibold hover:file:bg-aura-white hover:file:text-aura-black hover:file:border-aura-black transition-colors" />
                  {pendingStoryFile && <p className="text-xs text-aura-accent mt-2">Selected: {pendingStoryFile.name}</p>}
                  <div className="mt-3 flex items-center gap-2">
                    <button type="button" onClick={handleStoryImageUpdate} disabled={isUploadingImage || !pendingStoryFile} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-aura-white hover:text-aura-black transition-colors">Update</button>
                    <button type="button" onClick={handleRemoveSelectedStoryFile} disabled={isUploadingImage || !pendingStoryFile} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black/30 hover:bg-aura-black hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Remove Selected File</button>
                  </div>
                </div>
                <button type="button" onClick={() => handleSectionUpdate('Story')} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors">Update</button>
              </div>
            )}

            {activeEditor === 'newsletter' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Newsletter Title</label>
                  {renderTextFormatBar(newsletterTitle, setNewsletterTitle)}
                  <input type="text" value={newsletterTitle} onChange={(event) => setNewsletterTitle(event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Newsletter Title" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Newsletter Description</label>
                  {renderTextFormatBar(newsletterDescription, setNewsletterDescription)}
                  <textarea value={newsletterDescription} onChange={(event) => setNewsletterDescription(event.target.value)} className="w-full bg-transparent border border-aura-black/20 p-3 text-sm focus:outline-none focus:border-aura-black" rows={4} placeholder="Newsletter Description" />
                </div>
                <button type="button" onClick={() => handleSectionUpdate('Newsletter')} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors">Update</button>
              </div>
            )}

            {activeEditor === 'footer' && (
              <div className="space-y-4">
                <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Footer Description</label>
                {renderTextFormatBar(footerDescription, setFooterDescription)}
                <textarea
                  value={footerDescription}
                  onChange={(event) => setFooterDescription(event.target.value)}
                  className="w-full bg-transparent border border-aura-black/20 p-3 text-sm focus:outline-none focus:border-aura-black"
                  rows={4}
                  placeholder="Footer Description"
                />
                <button type="button" onClick={() => handleSectionUpdate('Footer')} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors">Update</button>
              </div>
            )}

            {activeEditor === 'product' && editingProduct && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Product Name</label>
                  {renderTextFormatBar(editingProduct.name, (value) => handleProductFieldChange(editingProduct.id, 'name', value))}
                  <input type="text" value={editingProduct.name} onChange={(event) => handleProductFieldChange(editingProduct.id, 'name', event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Product Name" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Image URL</label>
                  <input type="url" value={editingProduct.image} onChange={(event) => handleProductFieldChange(editingProduct.id, 'image', event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Image URL" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Upload Product Image</label>
                  <input key={productFileInputKey} type="file" accept="image/*" multiple onChange={handleProductFileSelect} disabled={isUploadingImage} className="w-full text-sm border border-aura-black/30 p-2 bg-white/60 file:mr-4 file:px-4 file:py-2 file:border file:border-aura-black file:bg-aura-black file:text-white file:uppercase file:tracking-[0.2em] file:text-[10px] file:font-semibold hover:file:bg-aura-white hover:file:text-aura-black hover:file:border-aura-black transition-colors" />
                  {pendingProductFiles.length > 0 && <p className="text-xs text-aura-accent mt-2">Selected: {pendingProductFiles.map((file) => file.name).join(', ')}</p>}
                  <div className="mt-3 flex items-center gap-2">
                    <button type="button" onClick={() => handleProductImageUpdate(editingProduct.id)} disabled={isUploadingImage || pendingProductFiles.length === 0} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-aura-white hover:text-aura-black transition-colors">Update</button>
                    <button type="button" onClick={handleRemoveSelectedProductFile} disabled={isUploadingImage || pendingProductFiles.length === 0} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black/30 hover:bg-aura-black hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Remove Selected File</button>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Description</label>
                  {renderTextFormatBar(editingProduct.description, (value) => handleProductFieldChange(editingProduct.id, 'description', value))}
                  <textarea value={editingProduct.description} onChange={(event) => handleProductFieldChange(editingProduct.id, 'description', event.target.value)} className="w-full bg-transparent border border-aura-black/20 p-3 text-sm focus:outline-none focus:border-aura-black" rows={3} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Price</label>
                    <input type="number" value={editingProduct.price} onChange={(event) => handleProductFieldChange(editingProduct.id, 'price', event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-2xl font-bold focus:outline-none focus:border-aura-black" placeholder="Price" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Category</label>
                    <select value={editingProduct.category} onChange={(event) => handleProductFieldChange(editingProduct.id, 'category', event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black">
                      {PRODUCT_CATEGORIES.map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Rating</label>
                    <input type="number" step="0.1" value={editingProduct.rating} onChange={(event) => handleProductFieldChange(editingProduct.id, 'rating', event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Rating" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-aura-accent mb-2">Reviews</label>
                    <input type="number" value={editingProduct.reviews} onChange={(event) => handleProductFieldChange(editingProduct.id, 'reviews', event.target.value)} className="w-full bg-transparent border-b border-aura-black/20 py-2 text-sm focus:outline-none focus:border-aura-black" placeholder="Reviews" />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-aura-accent">
                  <input type="checkbox" checked={Boolean(editingProduct.isBestSeller)} onChange={(event) => handleProductFieldChange(editingProduct.id, 'isBestSeller', event.target.checked ? 'true' : 'false')} />
                  Best Seller
                </label>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => handleSectionUpdate('Product')} className="text-[10px] uppercase tracking-[0.2em] px-3 py-2 border border-aura-black bg-aura-black text-white font-semibold hover:bg-aura-white hover:text-aura-black transition-colors">Update</button>
                  <button type="button" onClick={() => handleRemoveProduct(editingProduct.id)} className="text-xs uppercase tracking-[0.2em] border-b border-aura-black/30 pb-1 hover:opacity-60">Remove Product</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {isSuperAdminAuthenticated && showDeleteConfirm && (
        <div className="fixed inset-0 z-[230] bg-aura-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md border border-aura-black/10 p-8 bg-aura-cream">
            <h2 className="text-2xl font-serif mb-3">Confirm Delete</h2>
            <p className="text-sm text-aura-accent mb-8">{deleteConfirmMessage}</p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeDeleteConfirmation}
                className="text-xs uppercase tracking-[0.2em] px-4 py-2 border border-aura-black/30 hover:bg-aura-black hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="text-xs uppercase tracking-[0.2em] px-4 py-2 border border-aura-black bg-aura-black text-white hover:bg-aura-white hover:text-aura-black transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
