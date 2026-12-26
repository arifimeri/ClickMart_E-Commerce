import React, { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {
  const currency = "$";
  const delivery_fee = 10;
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [cartItems, setCartItems] = useState({});

  // States për Autentikimin (Token dhe User)
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);

  // 1. Marrim produktet nga Supabase
  const getProductsData = async () => {
    try {
      const { data, error } = await supabase.from("products").select("*");
      if (error) throw error;
      if (data) setProducts(data);
    } catch (error) {
      console.error("Gabim gjatë marrjes së produkteve:", error.message);
    }
  };

  // Funksioni i Çkyçjes (Logout)
  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      // Pastrojmë state-at lokalë
      setUser(null);
      setToken("");
      setCartItems({}); // Opcionale: fshijmë shportën pas çkyçjes
      localStorage.clear();

      toast.success("U çkyçët me sukses!");
      navigate("/login");
    } catch (error) {
      console.error("Gabim gjatë çkyçjes:", error.message);
      toast.error("Çkyçja dështoi!");
    }
  };

  useEffect(() => {
    getProductsData();

    // Marrim sesionin aktual
    supabase.auth.getSession().then(({ data: { session } }) => {
      setToken(session?.access_token || "");
      setUser(session?.user || null);
    });

    // Dëgjojmë për ndryshimet e autentikimit (Login, Logout, Confirm Email)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setToken(session?.access_token || "");
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. Shtimi i produktit në shportë
  const addToCart = async (itemId, size) => {
    if (!size) {
      toast.error("Ju lutem zgjidhni madhësinë (Size)!");
      return;
    }

    let cartData = structuredClone(cartItems);

    if (cartData[itemId]) {
      if (cartData[itemId][size]) {
        cartData[itemId][size] += 1;
      } else {
        cartData[itemId][size] = 1;
      }
    } else {
      cartData[itemId] = {};
      cartData[itemId][size] = 1;
    }

    setCartItems(cartData);
    toast.success("Produkt u shtua në shportë!");
  };

  // 3. Numri total i artikujve në shportë
  const getCartCount = () => {
    let totalCount = 0;
    for (const items in cartItems) {
      for (const item in cartItems[items]) {
        try {
          if (cartItems[items][item] > 0) {
            totalCount += Number(cartItems[items][item]);
          }
        } catch (error) {
          console.error(error);
        }
      }
    }
    return totalCount;
  };

  // 4. Përditësimi i sasisë së produktit
  const updateQuantity = async (itemId, size, quantity) => {
    let cartData = structuredClone(cartItems);
    cartData[itemId][size] = Number(quantity);
    setCartItems(cartData);
  };

  // 5. Llogaritja e shumës totale
  const getCartAmount = () => {
    let totalAmount = 0;

    for (const items in cartItems) {
      let itemInfo = products.find((product) => product._id === items || product.id === items);

      if (itemInfo) {
        for (const item in cartItems[items]) {
          try {
            const quantity = Number(cartItems[items][item]);
            const price = Number(itemInfo.price);

            if (quantity > 0 && !isNaN(price)) {
              totalAmount += price * quantity;
            }
          } catch (error) {
            console.error("Gabim gjatë llogaritjes së çmimit:", error);
          }
        }
      }
    }

    return Number(totalAmount.toFixed(2));
  };

  // Vlera që shpërndahet në të gjithë aplikacionin
  const value = {
    products,
    currency,
    delivery_fee,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    cartItems,
    setCartItems,
    addToCart,
    getCartCount,
    updateQuantity,
    getCartAmount,
    navigate,
    token,
    setToken,
    user,
    logout, // <-- KËTU U SHTUA LOGOUT!
  };

  return (
    <ShopContext.Provider value={value}>
      {props.children}
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;