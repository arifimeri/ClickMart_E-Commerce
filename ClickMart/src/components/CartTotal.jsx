import React, { useContext } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';

const CartTotal = () => {
  // 1. Rregulluam emrin: 'delivery_fee' në vend të 'delivery_free'
  const { currency, delivery_fee, getCartAmount } = useContext(ShopContext);

  // 2. Kujdesemi që nëntotali dhe tarifa të jenë gjithmonë numra të vlefshëm
  const subtotal = Number(getCartAmount()) || 0;
  const fee = Number(delivery_fee) || 0;

  // 3. Llogarisim totalin (nëse shporta është bosh, totali është 0)
  const total = subtotal === 0 ? 0 : subtotal + fee;

  return (
    <div className='w-full'>
      <div className='text-2xl'>
        <Title text1={'Cart '} text2={'Totals'} />
      </div>

      <div className='flex flex-col gap-2 mt-2 text-sm'>
        <div className='flex justify-between'>
          <p>Subtotal</p>
          {/* toFixed(2) formaton saktë 2 shifra pas presjes (p.sh. 269.97) */}
          <p>{currency}{subtotal.toFixed(2)}</p>
        </div>
        <hr />
        <div className='flex justify-between'>
          <p>Shipping Fee</p>
          <p>{currency} {subtotal === 0 ? "0.00" : fee.toFixed(2)}</p>
        </div>
        <hr />
        <div className='flex justify-between'>
          <b>Total</b>
          <b>{currency} {total.toFixed(2)}</b>
        </div>
      </div>
    </div>
  );
};

export default CartTotal;