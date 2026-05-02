import { motion, AnimatePresence } from "motion/react";
import { 
  QrCode, 
  Search, 
  MapPin, 
  ShoppingCart, 
  Globe, 
  Car, 
  History, 
  Bell, 
  ChevronRight, 
  Wallet,
  Menu,
  User,
  Zap,
  CreditCard,
  FileText,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownLeft,
  X,
  Plus,
  Bus,
  Plane,
  LogOut,
  ChevronLeft
} from "lucide-react";
import React, { useState, useEffect, createContext, useContext } from "react";
import { 
  onAuthStateChanged, 
  User as FirebaseUser
} from "firebase/auth";
import { 
  doc, 
  onSnapshot, 
  setDoc, 
  getDoc, 
  updateDoc, 
  collection, 
  addDoc, 
  serverTimestamp,
  increment,
  query,
  orderBy,
  limit
} from "firebase/firestore";
import { auth, db, loginWithGoogle, logout } from "./lib/firebase";

// --- Types & Interfaces ---
type Screen = "home" | "services" | "market" | "wallet" | "profile" | "transport" | "utilities" | "history";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

// --- Error Handling ---
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- Context ---
interface AuthContextType {
  user: FirebaseUser | null;
  profile: any | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, profile: null, loading: true });

const FirebaseProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Ensure user document exists
        const userDocRef = doc(db, "users", u.uid);
        try {
          const userDoc = await getDoc(userDocRef);
          
          if (!userDoc.exists()) {
            await setDoc(userDocRef, {
              uid: u.uid,
              name: u.displayName || "Колдонуучу",
              email: u.email,
              balance: 1000, 
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
              phoneNumber: u.phoneNumber || ""
            });
          }

          const unsubscribeProfile = onSnapshot(userDocRef, (snapshot) => {
            setProfile(snapshot.data());
          }, (error) => {
            handleFirestoreError(error, OperationType.GET, `users/${u.uid}`);
          });

          setLoading(false);
          return () => unsubscribeProfile();
        } catch (e) {
          handleFirestoreError(e, OperationType.GET, `users/${u.uid}`);
          setLoading(false);
        }
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => useContext(AuthContext);

// --- Helpers ---
const getGreetingPrefix = () => {
  const hour = new Date().getHours();
  if (hour < 6) return "Кутман түн";
  if (hour < 12) return "Кутман таң";
  if (hour < 18) return "Кутман күн";
  return "Кутман кеч";
};

// --- UI Components ---

const ShyrdakWatermark = () => (
  <div className="fixed inset-0 shyrdak-bg opacity-[0.03] pointer-events-none -z-10 bg-repeat bg-[length:120px_120px]" />
);

const BentoCard = ({ 
  children, 
  className = "", 
  delay = 0,
  onClick
}: { 
  children: React.ReactNode; 
  className?: string;
  delay?: number;
  onClick?: () => void;
  key?: React.Key;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay, ease: "easeOut" }}
    onClick={onClick}
    className={`glass rounded-[32px] p-6 relative overflow-hidden group cursor-pointer active:scale-[0.98] transition-all hover:shadow-xl hover:bg-white/60 ${className}`}
  >
    {children}
  </motion.div>
);

// --- Auth Gate ---
const AuthGate = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full"
        />
        <p className="text-xs font-black text-slate-400 animate-pulse uppercase tracking-widest">Бирге жүктөлүүдө...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-slate-50 relative overflow-hidden">
        <ShyrdakWatermark />
        <div className="w-24 h-24 bg-emerald-600 rounded-[32px] flex items-center justify-center text-white mb-8 shadow-2xl shadow-emerald-500/30">
          <ShieldCheck size={48} />
        </div>
        <h1 className="text-4xl font-black italic tracking-tighter text-slate-800 mb-2">BIRGE</h1>
        <p className="text-slate-500 text-center mb-12 font-medium">Кыргызстандын биринчи улуттук супер-апп экосистемасы</p>
        
        <button 
          onClick={loginWithGoogle}
          className="w-full max-w-xs py-5 bg-slate-900 text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl flex items-center justify-center gap-4 active:scale-95 transition-all"
        >
          <Globe size={20} /> Google менен кирүү
        </button>
        
        <div className="mt-12 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">
          Бирге болуп, өлкөнү санариптештирели
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

// --- Screens ---

const HomeScreen = ({ onNavigate }: { onNavigate: (screen: Screen) => void }) => {
  const { profile } = useAuth();
  const [showBalance, setShowBalance] = useState(true);

  const handleDeposit = async () => {
    if (!auth.currentUser) return;
    try {
      const userRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userRef, {
        balance: increment(500),
        updatedAt: serverTimestamp()
      });
      await addDoc(collection(db, "users", auth.currentUser.uid, "transactions"), {
        userId: auth.currentUser.uid,
        amount: 500,
        type: "deposit",
        description: "Балансты толуктоо (Симуляция)",
        timestamp: serverTimestamp(),
        status: "completed"
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `users/${auth.currentUser.uid}`);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 space-y-5">
      <motion.div initial={{ x: -10 }} animate={{ x: 0 }} className="pt-2">
        <h2 className="text-3xl font-black text-slate-800 tracking-tight italic leading-none">
          {getGreetingPrefix()},<br />
          <span className="text-emerald-600 font-sans not-italic text-4xl">{profile?.name?.split(' ')[0] || "Бирге"}!</span>
        </h2>
        <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">Күндүзүңүз ийгиликтүү болсун</p>
      </motion.div>

      <BentoCard className="bg-slate-900 !border-none !p-7 shadow-2xl shadow-emerald-500/20 text-white group overflow-hidden">
        <div className="absolute inset-0 shyrdak-bg opacity-5 mix-blend-overlay" />
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/20 rounded-full blur-[80px]" />
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div onClick={() => onNavigate("wallet")} className="cursor-pointer">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em]">Менин балансым</p>
                <button 
                  onClick={(e) => { e.stopPropagation(); setShowBalance(!showBalance); }}
                  className="text-white/40 hover:text-white"
                >
                  {showBalance ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
              <h3 className="text-4xl font-black tabular-nums tracking-tighter">
                {showBalance ? profile?.balance?.toLocaleString() || "0" : "••••••"}
                <span className="text-xl opacity-40 ml-1 italic font-medium">сом</span>
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-xl flex items-center justify-center border border-white/10 shadow-inner">
              <Wallet size={24} className="text-emerald-400" />
            </div>
          </div>
          <div className="flex gap-3">
            <motion.button 
              whileTap={{ scale: 0.95 }}
              onClick={handleDeposit}
              className="flex-1 py-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
            >
              <Plus size={18} /> Толуктоо
            </motion.button>
            <motion.button 
              whileTap={{ scale: 0.95 }}
              className="w-16 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/5 shadow-lg hover:bg-white/20 transition-all"
            >
              <QrCode size={24} />
            </motion.button>
          </div>
        </div>
      </BentoCard>

      <div className="grid grid-cols-2 gap-4">
        <BentoCard delay={0.1} onClick={() => onNavigate("services")} className="bg-blue-500/5 !border-blue-500/10 min-h-[160px] flex flex-col justify-between">
          <div className="w-12 h-12 bg-blue-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20"><Globe size={24} /></div>
          <div><h4 className="font-extrabold text-slate-800 text-lg leading-tight uppercase italic tracking-tighter">Түндүк</h4></div>
        </BentoCard>

        <BentoCard delay={0.15} onClick={() => onNavigate("market")} className="bg-orange-500/5 !border-orange-500/10 min-h-[160px] flex flex-col justify-between">
          <div className="w-12 h-12 bg-orange-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20"><ShoppingCart size={24} /></div>
          <div><h4 className="font-extrabold text-slate-800 text-lg leading-tight uppercase italic tracking-tighter">Market</h4></div>
        </BentoCard>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <BentoCard delay={0.2} onClick={() => onNavigate("transport")} className="bg-purple-500/5 !border-purple-500/10">
          <div className="flex justify-between items-start mb-4">
             <div className="w-10 h-10 bg-purple-500 text-white rounded-xl flex items-center justify-center shadow-md shadow-purple-500/20"><Car size={20} /></div>
             <ChevronRight size={16} className="text-slate-300" />
          </div>
          <h4 className="font-extrabold text-slate-800 text-sm leading-tight uppercase tracking-tighter italic">Жол-Кире</h4>
        </BentoCard>

        <BentoCard delay={0.25} onClick={() => onNavigate("utilities")} className="bg-indigo-500/5 !border-indigo-500/10">
          <div className="flex justify-between items-start mb-4">
             <div className="w-10 h-10 bg-indigo-500 text-white rounded-xl flex items-center justify-center shadow-md shadow-indigo-500/20"><Zap size={20} /></div>
             <ChevronRight size={16} className="text-slate-300" />
          </div>
          <h4 className="font-extrabold text-slate-800 text-sm leading-tight uppercase tracking-tighter italic">ЖКХ</h4>
        </BentoCard>
      </div>
    </motion.div>
  );
};

const TundukScreen = () => {
  const [activeId, setActiveId] = useState<number | null>(null);
  const { profile } = useAuth();
  
  const docs = [
    { 
        id: 1, 
        title: "ID-карта (Паспорт)", 
        subtitle: "AN 2849102", 
        icon: <User size={24} />, 
        color: "from-blue-600 to-blue-800", 
        details: {
            "ИИН": "10101199500123",
            "Аты-жөнү": profile?.name || "Колдонуучу",
            "Жарактуу мөөнөтү": "12.05.2030",
            "Берилген жери": "МКК 40-02"
        }
    },
    { 
        id: 2, 
        title: "Техпаспорт (Унаа)", 
        subtitle: "01KG 777 ABC", 
        icon: <Car size={24} />, 
        color: "from-emerald-600 to-emerald-800", 
        details: {
            "Унаа": "TOYOTA CAMRY",
            "VIN": "JHLRD18507XXXX",
            "Чыккан жылы": "2022",
            "Ээси": profile?.name || "Колдонуучу"
        }
    },
    { 
        id: 3, 
        title: "Айдоочулук күбөлүк", 
        subtitle: "KG №0012345", 
        icon: <ShieldCheck size={24} />, 
        color: "from-orange-600 to-orange-800", 
        details: {
            "Категория": "A, B, C",
            "Берилди": "10.02.2020",
            "Мөөнөтү": "10.02.2030",
            "Статус": "Жарактуу"
        }
    }
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 space-y-6 pb-32">
      <div className="pt-2">
          <h2 className="text-3xl font-black italic uppercase text-slate-800 leading-none">Түндүк</h2>
          <p className="text-[10px] font-black text-slate-400 mt-2 uppercase tracking-widest">Санариптик документтер</p>
      </div>

      <div className="space-y-4">
        {docs.map((doc, idx) => (
          <motion.div 
            key={doc.id} 
            layout
            onClick={() => setActiveId(activeId === doc.id ? null : doc.id)} 
            className="bg-white rounded-[32px] p-6 border border-slate-50 shadow-xl shadow-slate-200/40 cursor-pointer overflow-hidden relative group active:scale-[0.98] transition-all"
          >
            <div className={`absolute -right-8 -top-8 w-32 h-32 rounded-full blur-3xl opacity-10 bg-gradient-to-br ${doc.color}`} />
            
            <div className="flex items-center gap-4 relative z-10">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white bg-gradient-to-br shadow-lg ${doc.color} group-hover:scale-105 transition-transform`}>
                {doc.icon}
              </div>
              <div className="flex-1">
                <h4 className="font-black text-slate-800 text-base italic leading-tight">{doc.title}</h4>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">{doc.subtitle}</p>
              </div>
              <motion.div
                animate={{ rotate: activeId === doc.id ? 180 : 0 }}
                className="text-slate-300"
              >
                <Plus size={20} className={activeId === doc.id ? "rotate-45" : ""} />
              </motion.div>
            </div>

            <AnimatePresence>
                {activeId === doc.id && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0, marginTop: 0 }}
                        animate={{ height: "auto", opacity: 1, marginTop: 24 }}
                        exit={{ height: 0, opacity: 0, marginTop: 0 }}
                        className="overflow-hidden relative z-10 border-t border-slate-50 pt-6"
                    >
                        <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                            {Object.entries(doc.details).map(([key, val]) => (
                                <div key={key}>
                                    <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest mb-1">{key}</p>
                                    <p className="text-xs font-bold text-slate-700">{val as string}</p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 flex gap-3">
                            <button className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest">Чоңойтуу</button>
                            <button className="flex-1 py-3 bg-slate-50 text-slate-400 rounded-xl text-[9px] font-black uppercase tracking-widest">QR көрсөтүү</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      <div className="bg-emerald-50 rounded-[28px] p-6 border border-emerald-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg"><ShieldCheck size={24} /></div>
          <div>
              <h4 className="font-black text-emerald-900 text-sm italic uppercase">Cloud Signature</h4>
              <p className="text-[9px] text-emerald-600/70 font-bold uppercase tracking-widest">ОЭП ийгиликтүү кошулган</p>
          </div>
      </div>
    </motion.div>
  );
};

// --- Market Components ---

interface MarketProduct {
    id: number;
    product_name: string;
    manufacturer: string;
    price: number;
    priceLabel: string;
    img?: string;
    desc?: string;
}

interface MarketCategory {
    id: string;
    name: string;
    icon: string;
    products: MarketProduct[];
}

const MARKET_DATA: MarketCategory[] = [
    {
        id: "rice",
        name: "Өзгөн гүрүч",
        icon: "🍚",
        products: [
            { id: 101, product_name: "Classic Uzgen Rice", manufacturer: "Uzgen Agro", price: 120, priceLabel: "120 сом / кг", img: "🍚", desc: "Салттуу Өзгөн күрүчү, эң сонун даам." },
            { id: 102, product_name: "Premium Uzgen Rice", manufacturer: "Golden Grain", price: 150, priceLabel: "150 сом / кг", img: "🌾", desc: "Тандалган дандуу жогорку сапаттагы күрүч." },
            { id: 103, product_name: "Dauir Rice", manufacturer: "Kyrgyz Field", price: 135, priceLabel: "135 сом / кг", img: "🥣", desc: "Күн нуруна кургатылган нукура продукция." },
            { id: 104, product_name: "Black Uzgen", manufacturer: "Uzgen Agro", price: 200, priceLabel: "200 сом / кг", img: "🖤", desc: "Өзгөчө баалуу кара күрүч." },
        ]
    },
    {
        id: "honey",
        name: "Ат-Башы балы",
        icon: "🍯",
        products: [
            { id: 201, product_name: "White Mountain Honey", manufacturer: "Naryn Eco", price: 850, priceLabel: "850 сом / кг", img: "🍯", desc: "Бийик тоолуу Ат-Башынын ак балы." },
            { id: 202, product_name: "Floral Blend", manufacturer: "Beekeeper KG", price: 600, priceLabel: "600 сом / кг", img: "🌸", desc: "Ар түрдүү гүлдөрдүн ширесинен жасалган." },
        ]
    },
    {
        id: "textile",
        name: "Улуттук кийимдер",
        icon: "🧥",
        products: [
            { id: 301, product_name: "Felt Shyrdak", manufacturer: "Craft Masters", price: 8500, priceLabel: "8500 сом", img: "🏮", desc: "Нукура жүн менен жасалган кол шырдагы." },
            { id: 302, product_name: "Silk Scarf", manufacturer: "Osh Silk", price: 1200, priceLabel: "1200 сом", img: "🧣", desc: "Оштун назик жибек жоолугу." },
        ]
    }
];

const CategoryButton: React.FC<{ category: MarketCategory; onClick: () => void }> = ({ category, onClick }) => (
    <BentoCard 
        onClick={onClick}
        className="flex flex-col items-center justify-center gap-4 h-40 bg-white border-slate-50 shadow-xl shadow-slate-200/40 text-center"
    >
        <div className="text-4xl group-hover:scale-125 transition-transform duration-500">{category.icon}</div>
        <h4 className="font-black text-slate-800 text-xs uppercase italic tracking-tighter leading-tight">{category.name}</h4>
    </BentoCard>
);

const ProductCard: React.FC<{ product: MarketProduct; onOrder: (p: MarketProduct, qty: number) => void }> = ({ product, onOrder }) => {
    const [localQty, setLocalQty] = useState(1);

    return (
        <motion.div 
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-[32px] p-5 flex flex-col justify-between border border-white hover:bg-white/80 transition-all shadow-lg shadow-slate-200/50"
        >
            <div>
                <div className="h-32 bg-slate-50/50 rounded-2xl flex items-center justify-center text-5xl mb-4">
                    {product.img || "📦"}
                </div>
                <h4 className="font-extrabold text-slate-800 text-xs italic leading-tight mb-1">{product.product_name}</h4>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{product.manufacturer}</p>
            </div>
            
            <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                    <span className="font-black text-slate-900 text-xs italic tracking-tighter">{product.priceLabel}</span>
                    <div className="flex items-center gap-2 bg-slate-50 rounded-lg p-1">
                        <button onClick={() => setLocalQty(Math.max(1, localQty - 1))} className="w-5 h-5 flex items-center justify-center text-slate-400"><Plus size={10} className="rotate-45" /></button>
                        <span className="text-[10px] font-black w-3 text-center">{localQty}</span>
                        <button onClick={() => setLocalQty(localQty + 1)} className="w-5 h-5 flex items-center justify-center text-slate-800"><Plus size={10} /></button>
                    </div>
                </div>
                
                <button 
                    onClick={() => { onOrder(product, localQty); setLocalQty(1); }}
                    className="w-full py-2.5 bg-emerald-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-500/20 active:scale-90 transition-all flex items-center justify-center gap-2"
                >
                    <Plus size={12} /> Себетке
                </button>
            </div>
        </motion.div>
    );
};

const MarketScreen = () => {
    const [view, setView] = useState<"categories" | "products" | "checkout" | "payment" | "receipt">("categories");
    const [selectedCategory, setSelectedCategory] = useState<MarketCategory | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState<"none" | "low" | "high">("none");
    const [cart, setCart] = useState<{product: MarketProduct, qty: number}[]>([]);
    const [orderInfo, setOrderInfo] = useState({ name: "", phone: "", address: "" });
    const [currentOrder, setCurrentOrder] = useState<any>(null);
    const { profile } = useAuth();

    const cartTotal = cart.reduce((sum, item) => sum + (item.product.price * item.qty), 0);
    const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

    const addToCart = (product: MarketProduct, qty: number) => {
        setCart(prev => {
            const existing = prev.find(i => i.product.id === product.id);
            if (existing) return prev.map(i => i.product.id === product.id ? { ...i, qty: i.qty + qty } : i);
            return [...prev, { product, qty }];
        });
        
        // Show a brief logic for success message or just visual feedback is handled by cartCount
    };

    const updateQty = (id: number, delta: number) => {
        setCart(prev => prev.map(i => i.product.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i));
    };

    const removeFromCart = (id: number) => {
        setCart(prev => prev.filter(i => i.product.id !== id));
    };

    const handleStartCheckout = () => {
        if (cart.length === 0) return;
        setView("checkout");
    };

    const handleConfirmInfo = () => {
        if (!orderInfo.name || !orderInfo.phone || !orderInfo.address) {
            alert("Сураныч, бардык талааларды толтуруңуз!");
            return;
        }
        setView("payment");
    };

    const handlePaid = async () => {
        const orderId = `BGE-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        const newOrder = {
            id: orderId,
            date: new Date().toLocaleString("ky-KG"),
            items: [...cart],
            total: cartTotal,
            customer: orderInfo,
            status: "Төлөндү"
        };
        
        setCurrentOrder(newOrder);
        
        // Save to Firestore if possible
        if (auth.currentUser) {
            try {
                await addDoc(collection(db, "users", auth.currentUser.uid, "orders"), {
                    ...newOrder,
                    timestamp: serverTimestamp()
                });
            } catch (e) {
                console.error("Failed to save order", e);
            }
        }
        
        setView("receipt");
        setCart([]);
    };

    // Sub-views -----------------------------------------------------------

    const CategoriesView = () => (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="pt-2">
                <h2 className="text-4xl font-black italic uppercase text-slate-800 leading-none">Мекен<br/>өндүрүшү</h2>
                <p className="text-[10px] font-black text-slate-400 mt-2 uppercase tracking-[0.2em]">Кыргызстандын мыкты продукциялары</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
                {MARKET_DATA.map((cat, idx) => (
                    <CategoryButton 
                        key={cat.id} 
                        category={cat} 
                        onClick={() => { setSelectedCategory(cat); setView("products"); }} 
                    />
                ))}
            </div>
            {cartCount > 0 && (
                <button 
                    onClick={() => setView("checkout")}
                    className="fixed bottom-32 right-6 left-6 py-5 bg-slate-900 text-white rounded-[28px] shadow-2xl flex items-center justify-between px-8 z-50 active:scale-95 transition-all"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] font-black">{cartCount}</div>
                        <span className="text-[10px] font-black uppercase tracking-widest">Себетти көрүү</span>
                    </div>
                    <span className="text-sm font-black italic">{cartTotal} c.</span>
                </button>
            )}
        </motion.div>
    );

    const ProductsView = () => {
        const products = selectedCategory?.products.filter(p => 
            p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.manufacturer.toLowerCase().includes(searchQuery.toLowerCase())
        ) || [];

        return (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                <div className="flex items-center gap-4 pt-4">
                    <button onClick={() => setView("categories")} className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm border border-slate-50 active:scale-90 transition-all"><ChevronLeft size={24} /></button>
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">{selectedCategory?.icon}</span>
                            <h2 className="text-xl font-black italic uppercase text-slate-800">{selectedCategory?.name}</h2>
                        </div>
                    </div>
                    {cartCount > 0 && (
                        <button onClick={() => setView("checkout")} className="relative w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-800 shadow-sm border border-slate-50 scale-95">
                            <ShoppingCart size={20} />
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-600 text-white text-[8px] font-black rounded-full flex items-center justify-center border-2 border-white">{cartCount}</span>
                        </button>
                    )}
                </div>

                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Продукцияны издөө..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white rounded-2xl py-4 pl-12 pr-4 text-xs font-bold border border-slate-50 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    {products.length > 0 ? (
                        products.map(p => (
                            <ProductCard key={p.id} product={p} onOrder={addToCart} />
                        ))
                    ) : (
                        <div className="col-span-full py-20 text-center opacity-50">
                            <p className="text-slate-400 text-xs font-black uppercase tracking-widest italic">Эч нерсе табылган жок...</p>
                        </div>
                    )}
                </div>
            </motion.div>
        );
    };

    const CheckoutView = () => (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 pb-40">
            <div className="flex items-center gap-4 pt-4">
                <button onClick={() => setView("categories")} className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm border border-slate-50"><ChevronLeft size={24} /></button>
                <h2 className="text-2xl font-black italic uppercase text-slate-800">Буйрутма берүү</h2>
            </div>

            <div className="bg-white rounded-[32px] p-6 shadow-xl shadow-slate-200/40 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Себеттеги товарлар</h3>
                {cart.map(item => (
                    <div key={item.product.id} className="flex items-center justify-between py-2">
                        <div className="flex items-center gap-3">
                            <span className="text-xl">{item.product.img}</span>
                            <div>
                                <h4 className="text-[11px] font-bold text-slate-800 italic">{item.product.product_name}</h4>
                                <p className="text-[9px] text-slate-400 font-bold">{item.product.price} c. × {item.qty}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => updateQty(item.product.id, -1)} className="w-7 h-7 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400"> <Plus size={14} className="rotate-45" /> </button>
                            <span className="text-xs font-black w-4 text-center">{item.qty}</span>
                            <button onClick={() => updateQty(item.product.id, 1)} className="w-7 h-7 bg-slate-50 rounded-lg flex items-center justify-center text-slate-800"> <Plus size={14} /> </button>
                        </div>
                    </div>
                ))}
                <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
                    <span className="text-xs font-black text-slate-800 uppercase tracking-widest">Жалпы:</span>
                    <span className="text-lg font-black text-emerald-600">{cartTotal} c.</span>
                </div>
            </div>

            <div className="bg-white rounded-[32px] p-8 shadow-xl shadow-slate-200/40 space-y-6">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Жеткирүү маалыматы</h3>
                <div className="space-y-4">
                    <input 
                        placeholder="Аты-жөнүңүз" 
                        value={orderInfo.name}
                        onChange={e => setOrderInfo({...orderInfo, name: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                    <input 
                        placeholder="Телефон номериңиз" 
                        value={orderInfo.phone}
                        onChange={e => setOrderInfo({...orderInfo, phone: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs font-bold focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                    <textarea 
                        placeholder="Дарегиңиз (шаар, көчө, үй)" 
                        value={orderInfo.address}
                        onChange={e => setOrderInfo({...orderInfo, address: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs font-bold h-24 focus:ring-2 focus:ring-emerald-500/20 outline-none resize-none"
                    />
                </div>
                <button 
                    onClick={handleConfirmInfo}
                    className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all shadow-xl"
                >
                    Төлөөгө өтүү
                </button>
            </div>
        </motion.div>
    );

    const PaymentView = () => (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8 flex flex-col items-center justify-center min-h-[70vh] text-center">
            <div className="w-64 h-64 bg-white p-6 rounded-[48px] shadow-2xl relative overflow-hidden flex flex-col items-center justify-center border-4 border-emerald-500/10">
                <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500/20 animate-pulse" />
                <QrCode size={120} className="text-slate-800 mb-4" />
                <div className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-600">ELQR Pay</div>
                <div className="text-xl font-black italic text-slate-900 tabular-nums mt-2">{cartTotal} c.</div>
            </div>
            
            <div className="space-y-3 px-12">
                <h3 className="text-xl font-black italic uppercase text-slate-800">Төлөмдү күтүүдө</h3>
                <p className="text-xs text-slate-400 font-bold leading-relaxed lowercase italic">Төлөмдү аяктоо үчүн жогорудагы QR-кодду каалаган банктык колдонмодон сканерлеңиз</p>
            </div>

            <div className="w-full px-6 space-y-4">
                <button 
                    onClick={handlePaid}
                    className="w-full py-5 bg-emerald-600 text-white rounded-[24px] font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-500/30 active:scale-95 transition-all"
                >
                    Мен төлөдүм
                </button>
                <button onClick={() => setView("checkout")} className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Артка</button>
            </div>
        </motion.div>
    );

    const ReceiptView = () => (
        <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 pb-40">
            <div className="pt-4 text-center">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 border-4 border-white shadow-xl">✅</div>
                <h2 className="text-3xl font-black italic uppercase text-slate-800">Бирге Чек</h2>
                <p className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest">Төлөм ийгиликтүү аяктады</p>
            </div>

            <div className="bg-white rounded-[40px] p-10 shadow-2xl relative overflow-hidden border border-slate-50">
                <div className="absolute top-0 inset-x-0 h-2 bg-emerald-500/20" />
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest mb-1">Буйрутма №</p>
                        <h4 className="text-sm font-black italic text-slate-800">{currentOrder?.id}</h4>
                    </div>
                    <div className="text-right">
                        <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest mb-1">Дата</p>
                        <h4 className="text-[10px] font-bold text-slate-800">{currentOrder?.date}</h4>
                    </div>
                </div>

                <div className="space-y-4 mb-8">
                    <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Продукциялар</p>
                    {currentOrder?.items.map((item: any) => (
                        <div key={item.product.id} className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-700 italic">{item.product.product_name} x{item.qty}</span>
                            <span className="font-black text-slate-900 tabular-nums">{item.product.price * item.qty} c.</span>
                        </div>
                    ))}
                </div>

                <div className="pt-6 border-t border-dashed border-slate-100 mb-8">
                    <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Жалпы сумма</span>
                        <span className="text-2xl font-black italic text-emerald-600 tracking-tighter tabular-nums">{currentOrder?.total} c.</span>
                    </div>
                </div>

                <div className="space-y-2 mb-10">
                    <div className="flex justify-between text-[9px] font-bold">
                        <span className="text-slate-300 uppercase">Кардар:</span>
                        <span className="text-slate-600 italic">{currentOrder?.customer.name}</span>
                    </div>
                    <div className="flex justify-between text-[9px] font-bold">
                        <span className="text-slate-300 uppercase">Телефон:</span>
                        <span className="text-slate-600">{currentOrder?.customer.phone}</span>
                    </div>
                    <div className="flex justify-between text-[9px] font-bold text-right pl-12">
                        <span className="text-slate-300 uppercase">Дарек:</span>
                        <span className="text-slate-600 leading-tight">{currentOrder?.customer.address}</span>
                    </div>
                </div>

                <div className="text-center">
                    <div className="w-full h-8 flex justify-center mb-4 opacity-10 grayscale"><QrCode size={32} /></div>
                    <p className="text-[8px] font-medium text-slate-300 uppercase tracking-[0.4em]">Бирге - Биз Биргебиз!</p>
                </div>
            </div>

            <div className="space-y-4 px-6">
                <button className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all">
                    Чекти жүктөп алуу (PDF)
                </button>
                <button onClick={() => setView("categories")} className="w-full py-4 text-slate-400 font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all">
                    Башкы бетке кайтуу
                </button>
            </div>
        </motion.div>
    );

    return (
        <div className="px-6 pb-32">
            {view === "categories" && <CategoriesView />}
            {view === "products" && <ProductsView />}
            {view === "checkout" && <CheckoutView />}
            {view === "payment" && <PaymentView />}
            {view === "receipt" && <ReceiptView />}
        </div>
    );
};



const TransportScreen = () => {
    const cities = ["Бишкек", "Ош", "Каракол", "Нарын", "Талас", "Баткен", "Жалал-Абад"];
    const [from, setFrom] = useState("Бишкек");
    const [to, setTo] = useState("Ош");
    const [mode, setMode] = useState<"taxi" | "bus" | "plane">("taxi");
    const [isOrdered, setIsOrdered] = useState(false);
    const { profile } = useAuth();
    
    const getRouteData = () => {
        if (from === to) return null;
        
        // Define route distances (approximate multipliers)
        const distances: Record<string, number> = {
            "Бишкек-Ош": 650,
            "Бишкек-Каракол": 400,
            "Бишкек-Нарын": 320,
            "Бишкек-Талас": 300,
            "Бишкек-Баткен": 900,
            "Бишкек-Жалал-Абад": 550,
        };

        const routeKey = `${from}-${to}`;
        const reverseKey = `${to}-${from}`;
        const distance = distances[routeKey] || distances[reverseKey] || 350;

        if (mode === "plane") {
            const canFly = (from === "Бишкек" && (to === "Ош" || to === "Баткен" || to === "Жалал-Абад")) ||
                         (to === "Бишкек" && (from === "Ош" || from === "Баткен" || from === "Жалал-Абад"));
            if (!canFly) return null;
            return { price: to === "Баткен" || from === "Баткен" ? 5200 : 4200, time: "45 мүнөт" };
        }

        if (mode === "bus") {
            return { price: Math.round(distance * 1.5 + 200), time: `${Math.round(distance / 50)} саат` };
        }

        return { price: Math.round(distance * 2.5 + 300), time: `${Math.round(distance / 60)} саат` };
    };

    const routeData = getRouteData();

    const handleOrder = async () => {
        if (!auth.currentUser || !profile || !routeData) return;
        if (profile.balance < routeData.price) {
            alert("Баланс жетишсиз!");
            return;
        }

        try {
            await updateDoc(doc(db, "users", auth.currentUser.uid), {
                balance: increment(-routeData.price),
                updatedAt: serverTimestamp()
            });

            await addDoc(collection(db, "users", auth.currentUser.uid, "transactions"), {
                userId: auth.currentUser.uid,
                amount: -routeData.price,
                type: "payment",
                description: `Жол-Кире: ${from} - ${to} (${mode === 'plane' ? 'Авиа' : mode === 'bus' ? 'Маршрутка' : 'Такси'})`,
                timestamp: serverTimestamp(),
                status: "completed"
            });

            setIsOrdered(true);
            setTimeout(() => setIsOrdered(false), 5000);
        } catch (e) {
            handleFirestoreError(e, OperationType.WRITE, "transport_order");
        }
    };

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 space-y-6 pb-32">
        <div className="pt-2">
            <h2 className="text-3xl font-black italic uppercase text-slate-800 leading-none">Жол<br/>кире</h2>
            <p className="text-[10px] font-black text-slate-400 mt-2 uppercase tracking-widest">Шаарлар аралык саякат</p>
        </div>

        {/* Route Selection */}
        <div className="bg-white rounded-[32px] p-6 shadow-xl border border-slate-50 space-y-4">
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <MapPin size={20} />
                </div>
                <div className="flex-1">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Кайсы жерден</p>
                    <select value={from} onChange={(e) => setFrom(e.target.value)} className="w-full font-bold text-slate-800 bg-transparent focus:outline-none">
                        {cities.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>
            <div className="h-px bg-slate-100 ml-14" />
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-600">
                    <MapPin size={20} />
                </div>
                <div className="flex-1">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Кайсы жерге</p>
                    <select value={to} onChange={(e) => setTo(e.target.value)} className="w-full font-bold text-slate-800 bg-transparent focus:outline-none">
                        {cities.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>
        </div>

        {/* Transport Type Buttons */}
        <div className="grid grid-cols-3 gap-3">
            {[
                { id: "taxi", icon: <Car size={24} />, label: "Такси" },
                { id: "bus", icon: <Bus size={24} />, label: "Маршрутка" },
                { id: "plane", icon: <Plane size={24} />, label: "Самолет" }
            ].map(type => (
                <button 
                    key={type.id}
                    onClick={() => setMode(type.id as any)}
                    className={`flex flex-col items-center gap-2 py-4 rounded-[24px] transition-all ${mode === type.id ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30' : 'bg-white text-slate-400 border border-slate-100'}`}
                >
                    {type.icon}
                    <span className="text-[10px] font-black uppercase tracking-widest">{type.label}</span>
                </button>
            ))}
        </div>

        {/* Result & Feedback */}
        {routeData ? (
            <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl" />
                <div className="relative z-10">
                    <div className="flex justify-between items-end mb-8">
                        <div>
                            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-2">{from} ➔ {to}</p>
                            <h3 className="text-4xl font-black italic tracking-tighter tabular-nums underline decoration-emerald-500/30 underline-offset-8">{routeData.price} <span className="text-sm font-medium text-slate-400">сом</span></h3>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Убактысы</p>
                            <p className="font-bold text-sm">~{routeData.time}</p>
                        </div>
                    </div>
                    <button 
                        onClick={handleOrder}
                        className="w-full py-5 bg-emerald-500 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all shadow-xl shadow-emerald-500/20"
                    >
                        Заказ берүү
                    </button>
                </div>
            </div>
        ) : (
            <div className="text-center py-12 bg-red-50/50 border border-dashed border-red-200 rounded-[32px] px-8">
                <p className="text-red-600 font-bold italic text-sm">
                    {from === to ? "Башка шаарды тандаңыз" : "Бул багыт боюнча каттамдар убактылуу жок."}
                </p>
            </div>
        )}

        <AnimatePresence>
            {isOrdered && (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 100 }} 
                    animate={{ opacity: 1, scale: 1, y: 0 }} 
                    exit={{ opacity: 0, scale: 0.9, y: 100 }}
                    className="fixed inset-x-6 bottom-32 z-[200] bg-white rounded-[32px] p-8 shadow-2xl space-y-6"
                    onClick={() => setIsOrdered(false)}
                >
                    <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-4xl mx-auto animate-bounce italic font-black">✨</div>
                    <div className="text-center">
                        <h3 className="text-2xl font-black italic uppercase tracking-tighter">Заказ кабыл алынды!</h3>
                        <p className="text-slate-500 text-sm mt-1 mb-6 leading-relaxed">Оператор же айдоочу сизге жакынкы арада байланышка чыгат.</p>
                        <button 
                            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest"
                        >
                            Жабуу
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
      </motion.div>
    );
};

const WalletScreen = () => {
    const { profile, user, loading } = useAuth();
    const [topUpAmount, setTopUpAmount] = useState("");
    const [isToppingUp, setIsToppingUp] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [showBalance, setShowBalance] = useState(true);

    useEffect(() => {
        if (!user) return;
        const q = query(
            collection(db, "users", user.uid, "transactions"),
            orderBy("timestamp", "desc"),
            limit(5)
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
        return () => unsubscribe();
    }, [user]);

    const handleTopUp = async () => {
        if (!user || !topUpAmount || isNaN(Number(topUpAmount))) return;
        setIsToppingUp(true);
        try {
            const amount = Number(topUpAmount);
            await updateDoc(doc(db, "users", user.uid), {
                balance: increment(amount),
                updatedAt: serverTimestamp()
            });

            await addDoc(collection(db, "users", user.uid, "transactions"), {
                userId: user.uid,
                amount: amount,
                type: "deposit",
                description: "Балансты толтуруу (Visa/Элкарт)",
                timestamp: serverTimestamp(),
                status: "completed"
            });

            setShowSuccess(true);
            setTopUpAmount("");
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (e) {
            handleFirestoreError(e, OperationType.WRITE, "wallet_topup");
        } finally {
            setIsToppingUp(false);
        }
    };

    if (loading) return null;

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 space-y-8 pb-36">
            <div className="pt-2">
                <h2 className="text-4xl font-black italic uppercase text-slate-800 leading-none">Бирге<br/>Кошелек</h2>
                <p className="text-[10px] font-black text-slate-400 mt-2 uppercase tracking-[0.2em]">Финтех жана Төлөмдөр</p>
            </div>

            {/* Main Card */}
            <div className="bg-slate-900 rounded-[48px] p-8 text-white relative overflow-hidden shadow-2xl shadow-slate-900/20">
                <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500 rounded-full blur-[100px] opacity-20 -mr-24 -mt-24" />
                <div className="relative z-10 space-y-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Жалпы баланс</p>
                                <button onClick={() => setShowBalance(!showBalance)} className="text-white/30 hover:text-white transition-all">
                                    {showBalance ? <Eye size={14} /> : <EyeOff size={14} />}
                                </button>
                            </div>
                            <h3 className="text-5xl font-black italic tracking-tighter tabular-nums drop-shadow-xl text-emerald-400">
                                {showBalance ? (profile?.balance?.toLocaleString() || 0) : "••••••"} <span className="text-xl font-normal opacity-40 text-white italic">c.</span>
                            </h3>
                        </div>
                        <div className="w-14 h-14 bg-white/10 rounded-2xl backdrop-blur-md flex items-center justify-center border border-white/10 italic font-black text-xs uppercase shadow-inner">Birge</div>
                    </div>
                </div>
            </div>

            {/* Top Up Section */}
            <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-xl shadow-slate-200/40 space-y-6">
                <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 px-1">Балансты толтуруу</h4>
                    <div className="relative">
                        <input 
                            type="number" 
                            placeholder="Сумманы жазыңыз"
                            value={topUpAmount}
                            onChange={(e) => setTopUpAmount(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 text-lg font-black italic focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        />
                        <span className="absolute right-5 top-1/2 -translate-y-1/2 font-black italic text-slate-300">сом</span>
                    </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                    <button 
                        onClick={handleTopUp}
                        disabled={isToppingUp || !topUpAmount}
                        className={`py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.2em] shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 ${isToppingUp ? 'bg-slate-100 text-slate-400' : 'bg-emerald-600 text-white shadow-emerald-500/30'}`}
                    >
                        <Plus size={18} /> Толтуруу
                    </button>
                    <button className="py-5 bg-white border border-slate-100 rounded-[24px] font-black text-xs uppercase tracking-[0.2em] text-slate-400 shadow-sm active:scale-95 transition-all">
                        Карта кош.
                    </button>
                </div>
            </div>

            {/* Cards Scroller */}
            <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 px-1">Менин карталарым</h4>
                <div className="flex gap-4 overflow-x-auto scroller-none -mx-6 px-6 pb-4">
                    <div className="flex-shrink-0 w-72 h-44 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[32px] p-6 text-white shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:scale-125 transition-transform duration-700" />
                        <div className="absolute bottom-0 right-0 p-4 opacity-20 italic font-black text-2xl uppercase">VISA</div>
                        <div className="space-y-10 relative z-10">
                            <CreditCard size={32} />
                            <div>
                                <p className="text-sm font-black italic tracking-[0.2em]">**** 4512</p>
                                <p className="text-[10px] font-black uppercase tracking-widest mt-1 opacity-60">Ахмет Биргеуулу</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex-shrink-0 w-72 h-44 bg-gradient-to-br from-emerald-600 to-teal-700 rounded-[32px] p-6 text-white shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:scale-125 transition-transform duration-700" />
                        <div className="absolute bottom-0 right-0 p-4 opacity-20 italic font-black text-2xl uppercase">ELKART</div>
                        <div className="space-y-10 relative z-10">
                            <CreditCard size={32} />
                            <div>
                                <p className="text-sm font-black italic tracking-[0.2em]">**** 9901</p>
                                <p className="text-[10px] font-black uppercase tracking-widest mt-1 opacity-60">Ахмет Биргеуулу</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Transactions List */}
            <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Соңку төлөмдөр</h4>
                    <button className="text-[9px] font-black text-emerald-600 uppercase tracking-widest decoration-emerald-500/30 underline underline-offset-4">Баары</button>
                </div>
                <div className="space-y-3">
                    {transactions.length === 0 ? (
                        <div className="bg-white/40 rounded-[32px] p-8 text-center border border-dashed border-slate-200">
                             <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Транзакциялар жок</p>
                        </div>
                    ) : (
                        transactions.map((tx) => (
                            <div key={tx.id} className="bg-white/80 rounded-3xl p-5 flex items-center justify-between shadow-sm border border-slate-50 transition-all hover:scale-[0.99] active:scale-95 cursor-pointer">
                                <div className="flex items-center gap-4">
                                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${tx.amount > 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
                                        {tx.amount > 0 ? <ArrowUpRight size={22} /> : <ArrowDownLeft size={22} />}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-xs leading-tight">{tx.description}</h4>
                                        <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5 opacity-60">
                                            {tx.timestamp?.toDate ? tx.timestamp.toDate().toLocaleDateString('ky-KG', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : "---"}
                                        </p>
                                    </div>
                                </div>
                                <div className={`text-right font-black italic text-sm tabular-nums ${tx.amount > 0 ? "text-emerald-600" : "text-slate-900"}`}>
                                    {tx.amount > 0 ? "+" : ""}{tx.amount.toLocaleString()} c.
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <AnimatePresence>
                {showSuccess && (
                     <motion.div 
                        initial={{ opacity: 0, y: 100 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        exit={{ opacity: 0, y: 100 }}
                        className="fixed inset-x-6 bottom-32 z-50 bg-emerald-600 text-white rounded-[32px] p-6 shadow-2xl flex items-center gap-4"
                     >
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">⚡</div>
                        <div>
                            <p className="font-extrabold text-sm italic uppercase tracking-tight">Ийгиликтүү!</p>
                            <p className="text-[10px] font-bold opacity-80 decoration-white/30 underline underline-offset-4 uppercase">Баланс толтурулду</p>
                        </div>
                     </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

const ProfileScreen = ({ onNavigate }: { onNavigate: (s: Screen) => void }) => {
    const { profile, user } = useAuth();
    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 space-y-8 pb-24">
            <div className="text-center pt-6">
                <div className="w-28 h-28 mx-auto rounded-[42px] bg-white p-1 shadow-2xl overflow-hidden">
                    {user?.photoURL ? <img src={user.photoURL} className="w-full h-full rounded-[38px] object-cover" referrerPolicy="no-referrer" /> : <div className="w-full h-full rounded-[38px] bg-emerald-100 flex items-center justify-center text-4xl font-black">{profile?.name?.charAt(0)}</div>}
                </div>
                <h2 className="text-2xl font-black text-slate-800 mt-6 italic">{profile?.name}</h2>
                <p className="text-xs font-black text-emerald-600 uppercase mt-1">Жеке эсеп</p>
            </div>
            <div className="glass rounded-[40px] overflow-hidden p-2 space-y-1 bg-white/40">
                <ProfileLink icon={<CreditCard size={20}/>} label="Карталарым" color="text-blue-500" />
                <ProfileLink icon={<History size={20}/>} label="Тарыхы" color="text-orange-500" onClick={() => onNavigate("history")} />
                <motion.div whileTap={{ backgroundColor: "rgba(239, 68, 68, 0.05)" }} onClick={logout} className="p-5 flex items-center justify-between text-red-500 rounded-3xl cursor-pointer">
                    <div className="flex items-center gap-4"><LogOut size={22}/><span className="font-black text-base italic uppercase">Чыгуу</span></div>
                </motion.div>
            </div>
        </motion.div>
    );
};

const HistoryScreen = ({ onBack }: { onBack: () => void }) => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        const q = query(
            collection(db, "users", user.uid, "transactions"),
            orderBy("timestamp", "desc"),
            limit(20)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        }, (error) => {
            handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/transactions`);
        });

        return () => unsubscribe();
    }, [user]);

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 space-y-6 pb-24">
            <header className="flex items-center gap-4">
                <button onClick={onBack} className="w-10 h-10 rounded-2xl glass flex items-center justify-center text-slate-600 bg-white/60">
                    <ChevronLeft size={24} />
                </button>
                <h2 className="text-2xl font-black text-slate-800 italic uppercase">Тарыхы</h2>
            </header>

            {loading ? (
                <div className="flex justify-center py-12"><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full" /></div>
            ) : transactions.length === 0 ? (
                <div className="text-center py-12 text-slate-400 font-bold italic">Транзакциялар жок</div>
            ) : (
                <div className="space-y-3">
                    {transactions.map((tx) => (
                        <div key={tx.id} className="glass rounded-[32px] p-5 flex items-center justify-between shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${tx.amount > 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
                                    {tx.type === "deposit" ? <Plus size={20} /> : tx.type === "payment" ? <ShoppingCart size={20} /> : <CreditCard size={20} />}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm leading-tight">{tx.description}</h4>
                                    <p className="text-[10px] text-slate-400 font-medium">
                                        {tx.timestamp?.toDate ? tx.timestamp.toDate().toLocaleString() : "Жүктөлүүдө..."}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className={`font-black text-base ${tx.amount > 0 ? "text-emerald-600" : "text-red-600"}`}>
                                    {tx.amount > 0 ? "+" : ""}{tx.amount.toLocaleString()} сом
                                </p>
                                <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{tx.status}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </motion.div>
    );
};

const ProfileLink = ({ icon, label, color, onClick }: any) => (
    <motion.div 
        whileTap={{ scale: 0.98, backgroundColor: "rgba(255,255,255,0.4)" }} 
        onClick={onClick}
        className="p-5 flex items-center justify-between cursor-pointer rounded-3xl"
    >
        <div className="flex items-center gap-4"><div className={`w-11 h-11 rounded-xl bg-white shadow-sm flex items-center justify-center ${color}`}>{icon}</div><span className="font-extrabold text-slate-700 italic uppercase">{label}</span></div>
        <ChevronRight size={18} className="text-slate-300" />
    </motion.div>
);

// --- Receipt Modal ---
const ReceiptModal = ({ isOpen, onClose, data }: { isOpen: boolean; onClose: () => void; data: any }) => {
  if (!isOpen || !data) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }} 
      className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-xl"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20, opacity: 0 }} 
        animate={{ scale: 1, y: 0, opacity: 1 }} 
        className="w-full max-w-sm bg-white rounded-[40px] overflow-hidden shadow-2xl relative"
      >
        <div className="bg-emerald-600 p-8 text-white text-center relative">
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-full flex items-center justify-center text-emerald-600 shadow-lg">
            <ShieldCheck size={28} />
          </div>
          <h3 className="text-xl font-black italic uppercase tracking-widest">Төлөм кабыл алынды</h3>
          <p className="text-emerald-100 text-[10px] font-bold uppercase mt-1 opacity-80 underline underline-offset-4">Электрондук чек</p>
        </div>

        <div className="p-8 pt-10 space-y-4">
          <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <span>Кызмат:</span>
            <span className="text-slate-800">{data.service}</span>
          </div>
          <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <span>Реквизит:</span>
            <span className="text-slate-800">{data.account || data.route}</span>
          </div>
          <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <span>Дата:</span>
            <span className="text-slate-800">{new Date().toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <span>Транзакция №:</span>
            <span className="text-slate-800">TX-{Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
          </div>

          <div className="pt-4 border-t border-dashed border-slate-200 mt-6">
            <div className="flex justify-between items-end">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Жалпы сумма:</span>
              <span className="text-2xl font-black text-slate-900">{data.amount} <span className="text-sm font-medium text-slate-400">сом</span></span>
            </div>
          </div>

          <div className="pt-8 flex flex-col items-center gap-4">
             <div className="w-16 h-16 opacity-30 grayscale hover:grayscale-0 transition-all">
                <QrCode size={64} className="text-slate-400" />
             </div>
             <p className="text-[8px] text-center text-slate-400 font-bold uppercase tracking-[0.2em]">Birge Digital Ecosystem • 2026</p>
          </div>

          <button 
            onClick={onClose}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest mt-4 active:scale-95 transition-all"
          >
            Жабуу
          </button>
        </div>
        
        {/* Decorative zig-zag bottom */}
        <div className="flex justify-between w-full h-2 px-1">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="w-4 h-4 bg-slate-50 rounded-full -mt-2" />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

const UtilitiesScreen = ({ onBack }: { onBack: () => void }) => {
    const services = [
      { id: 1, name: "Электр энергиясы", company: "Северэлектро", icon: <Zap size={24} />, color: "bg-yellow-500" },
      { id: 2, name: "Суу жана канализация", company: "Бишкексууканал", icon: <Globe size={24} />, color: "bg-blue-500" },
      { id: 3, name: "Таштанды чыгаруу", company: "Тазалык", icon: <ShoppingCart size={24} />, color: "bg-green-500" },
      { id: 4, name: "Жылуулук камсыздоо", company: "Бишкектеплосеть", icon: <Zap size={24} />, color: "bg-orange-500" }
    ];

    const [selectedService, setSelectedService] = useState<any>(null);
    const [accountNumber, setAccountNumber] = useState("");
    const [amount, setAmount] = useState("");
    const [paying, setPaying] = useState(false);
    const [receiptData, setReceiptData] = useState<any>(null);
    const { profile } = useAuth();

    const handlePayment = async () => {
        if (!auth.currentUser || !profile || !selectedService || !accountNumber || !amount) return;
        const payAmount = parseFloat(amount);
        if (isNaN(payAmount) || payAmount <= 0) return;
        if (profile.balance < payAmount) {
            alert("Баланс жетишсиз!");
            return;
        }

        setPaying(true);
        try {
            const userRef = doc(db, "users", auth.currentUser.uid);
            await updateDoc(userRef, {
                balance: increment(-payAmount),
                updatedAt: serverTimestamp()
            });

            await addDoc(collection(db, "users", auth.currentUser.uid, "transactions"), {
                userId: auth.currentUser.uid,
                amount: -payAmount,
                type: "payment",
                description: `ЖКХ Төлөм: ${selectedService.name} (${accountNumber})`,
                timestamp: serverTimestamp(),
                status: "completed"
            });

            setReceiptData({
              service: selectedService.name,
              account: accountNumber,
              amount: payAmount
            });
        } catch (e) {
            handleFirestoreError(e, OperationType.WRITE, "transactions");
        } finally {
            setPaying(false);
        }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 space-y-6 pb-24">
            <ReceiptModal 
              isOpen={!!receiptData} 
              onClose={() => {
                setReceiptData(null);
                setSelectedService(null);
                setAccountNumber("");
                setAmount("");
              }} 
              data={receiptData} 
            />
            <header className="flex items-center gap-4">
                <button onClick={onBack} className="w-10 h-10 rounded-2xl glass flex items-center justify-center text-slate-600 bg-white/60">
                    <ChevronLeft size={24} />
                </button>
                <h2 className="text-2xl font-black text-slate-800 italic uppercase">ЖКХ</h2>
            </header>

            {!selectedService ? (
                <div className="grid grid-cols-1 gap-4">
                    {services.map((s) => (
                        <BentoCard key={s.id} onClick={() => setSelectedService(s)} className="flex items-center gap-4 p-5">
                            <div className={`w-14 h-14 rounded-2xl ${s.color} text-white flex items-center justify-center shadow-lg truncate`}>
                                {s.icon}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-slate-800 text-base">{s.name}</h4>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{s.company}</p>
                            </div>
                            <ChevronRight size={20} className="text-slate-300" />
                        </BentoCard>
                    ))}
                </div>
            ) : (
                <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass rounded-[40px] p-8 space-y-6 shadow-2xl relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-2">
                        <div className={`w-12 h-12 rounded-2xl ${selectedService.color} text-white flex items-center justify-center shadow-md`}>
                            {selectedService.icon}
                        </div>
                        <h3 className="text-xl font-bold text-slate-800">{selectedService.name}</h3>
                    </div>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1 block">Лицевой счет</label>
                            <input 
                                type="text" 
                                placeholder="000XXX000"
                                value={accountNumber}
                                onChange={(e) => setAccountNumber(e.target.value)}
                                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1 block">Сумма (сом)</label>
                            <input 
                                type="number" 
                                placeholder="0.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>
                        
                        <button 
                            onClick={handlePayment}
                            disabled={paying || !accountNumber || !amount}
                            className={`w-full py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.2em] shadow-xl transition-all active:scale-95 ${paying ? "bg-slate-200" : "bg-emerald-600 text-white shadow-emerald-500/30"}`}
                        >
                            {paying ? "Күтө туруңуз..." : "Төлөө"}
                        </button>
                        
                        <button 
                            onClick={() => setSelectedService(null)} 
                            className="w-full py-4 text-slate-400 font-black text-[10px] uppercase tracking-widest"
                        >
                            Артка
                        </button>
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
};

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 flex-1 relative ${active ? "text-emerald-600" : "text-slate-400 opacity-60"}`}>
      <div className={`p-1.5 rounded-xl ${active ? "bg-emerald-50 shadow-inner" : ""}`}>{icon}</div>
      <span className={`text-[8px] font-black uppercase tracking-widest ${active ? "" : "hidden"}`}>{label}</span>
    </button>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Screen>("home");
  const [showQR, setShowQR] = useState(false);

  return (
    <FirebaseProvider>
      <AuthGate>
        <div className="min-h-screen max-w-md mx-auto relative flex flex-col pb-28 font-sans bg-slate-50/40">
          <ShyrdakWatermark />
          <header className="px-6 pt-8 pb-4 flex justify-between items-center z-50 sticky top-0 bg-slate-50/70 backdrop-blur-xl border-b border-white/50">
            <div className="flex items-center gap-3" onClick={() => setActiveTab("profile")}><div className="w-11 h-11 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-800"><User size={20} /></div><div><h2 className="text-[9px] text-slate-400 font-black uppercase tracking-widest">БИШКЕК, КР</h2><h1 className="text-xl font-black text-slate-800 italic">BIRGE</h1></div></div>
            <div className="flex gap-2">
              <motion.button whileTap={{ scale: 0.9 }} className="w-10 h-10 rounded-2xl glass flex items-center justify-center text-slate-600 bg-white/40"><Bell size={20}/></motion.button>
              <motion.button whileTap={{ scale: 0.9 }} className="w-10 h-10 rounded-2xl glass flex items-center justify-center text-slate-600 bg-white/40"><Search size={20}/></motion.button>
            </div>
          </header>

          <main className="flex-1 pt-4 relative">
            <AnimatePresence mode="wait">
              <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
                {activeTab === "home" && <HomeScreen onNavigate={setActiveTab} />}
                {activeTab === "services" && <TundukScreen />}
                {activeTab === "market" && <MarketScreen />}
                {activeTab === "wallet" && <WalletScreen />}
                {activeTab === "profile" && <ProfileScreen onNavigate={setActiveTab} />}
                {activeTab === "history" && <HistoryScreen onBack={() => setActiveTab("profile")} />}
                {activeTab === "transport" && <TransportScreen />}
                {activeTab === "utilities" && <UtilitiesScreen onBack={() => setActiveTab("home")} />}
              </motion.div>
            </AnimatePresence>
          </main>

          <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto px-6 pb-6 pt-2 z-50 pointer-events-none">
    <div className="glass rounded-[32px] px-2 py-3 flex justify-between items-center shadow-2xl border-white/60 pointer-events-auto bg-white/70 backdrop-blur-2xl ring-1 ring-white/50">
      <NavItem active={activeTab === "home"} onClick={() => setActiveTab("home")} icon={<Menu size={20} />} label="Башкы" />
      <NavItem active={activeTab === "services"} onClick={() => setActiveTab("services")} icon={<Globe size={20} />} label="Түндүк" />
      <NavItem active={activeTab === "wallet"} onClick={() => setActiveTab("wallet")} icon={<Wallet size={20} />} label="Кошелек" />
      <NavItem active={activeTab === "market"} onClick={() => setActiveTab("market")} icon={<ShoppingCart size={20} />} label="Маркет" />
      <NavItem active={activeTab === "profile"} onClick={() => setActiveTab("profile")} icon={<User size={20} />} label="Профиль" />
    </div>
          </nav>

          <AnimatePresence>
            {showQR && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-xl">
                <motion.div initial={{ scale: 0.8, y: 50, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.8, y: 20, opacity: 0 }} className="w-full max-w-sm glass !bg-white/95 rounded-[48px] p-8 overflow-hidden shadow-2xl relative">
                  <button onClick={() => setShowQR(false)} className="absolute top-6 right-6 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center"><X size={24} /></button>
                  <div className="text-center space-y-2 mb-8 mt-2"><h3 className="text-2xl font-black text-slate-900 italic">ELQR Төлөм</h3><p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest">Сканирлөө</p></div>
                  <div className="relative aspect-square w-full rounded-[40px] overflow-hidden bg-slate-50 border-2 border-emerald-500/20 flex items-center justify-center mb-8"><QrCode size={140} className="text-slate-200" /><div className="absolute top-6 left-6 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-xl" /><div className="absolute bottom-6 right-6 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-xl" /></div>
                  <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase">Менин кодум</button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </AuthGate>
    </FirebaseProvider>
  );
}
