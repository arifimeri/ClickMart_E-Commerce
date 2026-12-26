import React, { useContext, useState } from "react";
import Title from "../components/Title";
import CartTotal from "../components/CartTotal";
import { assets } from "../assets/assets";
import { ShopContext } from "../context/ShopContext";
import { supabase } from "../supabaseClient";
import { toast } from "react-toastify";

const PlaceOrder = () => {
  const [method, setMethod] = useState('cod');
  const { navigate, cartItems, setCartItems, products, getCartAmount } = useContext(ShopContext);

  // State për të dhënat e formës
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipcode: '',
    country: '',
    phone: ''
  });

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setFormData((data) => ({ ...data, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      // 1. Përgatisim listën e produkteve nga shporta
      let orderItems = [];
      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            const itemInfo = structuredClone(products.find(product => product._id === items));
            if (itemInfo) {
              itemInfo.size = item;
              itemInfo.quantity = cartItems[items][item];
              orderItems.push(itemInfo);
            }
          }
        }
      }

      if (orderItems.length === 0) {
        toast.error("Shporta juaj është e zbrazët!");
        return;
      }

      // 2. Marrim përdoruesin e kyçur (nëse ka)
      const { data: { user } } = await supabase.auth.getUser();

      // 3. Krijojmë objektin e porosisë
      const orderData = {
        user_id: user ? user.id : null,
        items: orderItems,
        amount: getCartAmount() + 10, // 10 është tarifa e transportit (delivery fee)
        address: formData,
        payment_method: method,
        payment: method === 'cod' ? false : true,
        status: 'Order Placed'
      };

      // 4. Ruajmë porosinë në tabelën 'orders' në Supabase
      const { error } = await supabase.from('orders').insert([orderData]);

      if (error) throw error;

      // 5. Pastrojmë shportën dhe dërgojmë te Orders
      setCartItems({});
      toast.success("Porosia u krye me sukses!");
      navigate('/orders');

    } catch (error) {
      console.error("Gabim gjatë vendosjes së porosisë:", error);
      toast.error(error.message || "Diçka shkoi gabim me porosinë!");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t">
      
      {/* Left Side - Delivery Info */}
      <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">
        <div className="text-xl sm:text-2xl my-3">
          <Title text1={'Delivery '} text2={'Information'} />
        </div>
        <div className="flex gap-3">
          <input name="firstName" onChange={onChangeHandler} value={formData.firstName} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="First name" required />
          <input name="lastName" onChange={onChangeHandler} value={formData.lastName} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Last name" required />
        </div>

        <input name="email" onChange={onChangeHandler} value={formData.email} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="email" placeholder="Email Address" required />
        <input name="street" onChange={onChangeHandler} value={formData.street} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Street" required />

        <div className="flex gap-3">
          <input name="city" onChange={onChangeHandler} value={formData.city} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="City" required/>
          <input name="state" onChange={onChangeHandler} value={formData.state} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="State" required/>
        </div>

        <div className="flex gap-3">
          <input name="zipcode" onChange={onChangeHandler} value={formData.zipcode} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="number" placeholder="Zipcode" required/>
          <input name="country" onChange={onChangeHandler} value={formData.country} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Country" required/>
        </div>

        <input name="phone" onChange={onChangeHandler} value={formData.phone} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="number" placeholder="Phone" required/>
      </div>

      {/* Right Side - Cart Total & Payment */}
      <div className="mt-8">
        <div className="mt-8 min-w-80">
            <CartTotal />
        </div>

        <div className="mt-12">
          <Title text1={'Payment '} text2={'Method'} />
          
          <div className="flex gap-3 flex-col lg:flex-row">
                <div onClick={()=>setMethod('stripe')} className="flex items-center gap-3 border p-2 px-3 cursor-pointer">
                  <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'stripe' ? 'bg-green-400' : ''}`}></p>
                  <img className="h-10 mx-1" src={assets.stripeSymbol} alt="StripeSymbol" />
                </div>
                <div onClick={()=>setMethod('raiffeisen')} className="flex items-center gap-3 border p-2 px-3 cursor-pointer">
                  <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'raiffeisen' ? 'bg-green-400' : ''}`}></p>
                  <img className="h-10 mx-1" src={assets.raiffieisenBankLogo} alt="RaiffieisenBankLogo" />
                </div>
                <div onClick={()=>setMethod('cod')} className="flex items-center gap-3 border p-2 px-3 cursor-pointer">
                  <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'cod' ? 'bg-green-400' : ''}`}></p>
                  <p className="text-gray-500 text-sm font-medium mx-4">Cash on Delivery</p>
                </div>
          </div>

          <div className="w-full text-end mt-8">
              <button type="submit" className="bg-black text-white px-16 py-3 text-sm active:bg-gray-800">Place Order</button>
          </div>

        </div>
      </div>
  </form>
  )
};

export default PlaceOrder;