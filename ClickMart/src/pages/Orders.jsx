import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import { supabase } from "../supabaseClient";
import { toast } from "react-toastify";

const Orders = () => {
  const { currency } = useContext(ShopContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // State për popup-in e konfirmimit
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  // Lista e hapave për Progress Bar
  const statusSteps = ["Order Placed", "Packing", "Shipped", "Delivered"];

  const loadOrderData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setOrders([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setOrders(data);
    } catch (error) {
      console.error("Gabim gjatë marrjes së porosive:", error.message);
    } finally {
      setLoading(false);
    }
  };

  // Funksioni për ekzekutimin e anulimit te Supabase + Përditësimi i menjëhershëm në UI
  const handleConfirmCancel = async () => {
    if (!selectedOrderId) return;

    try {
      setCancelling(true);

      const { error } = await supabase
        .from('orders')
        .update({ status: 'Cancelled' })
        .eq('id', selectedOrderId);

      if (error) throw error;

      // Përditësojmë State-in lokal menjëherë që UI të ndryshojë pa vonesë!
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === selectedOrderId ? { ...order, status: 'Cancelled' } : order
        )
      );

      toast.success("Porosia u anulua me sukses!");
    } catch (error) {
      toast.error("Nuk u mundësua anulimi i porosisë: " + error.message);
    } finally {
      setCancelling(false);
      setSelectedOrderId(null); // Mbyllim popup-in
    }
  };

  useEffect(() => {
    loadOrderData();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString('sq-AL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-black rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="border-t pt-16 relative">
      <div className="text-2xl mb-6">
        <Title text1={"My "} text2={"Orders"} />
      </div>

      <div className="flex flex-col gap-6">
        {orders.length === 0 ? (
          <p className="text-gray-500 text-center my-10">Nuk keni asnjë porosi.</p>
        ) : (
          orders.map((order) => {
            const currentStepIndex = statusSteps.indexOf(order.status);
            const isCancelled = order.status === "Cancelled";

            return (
              <div key={order.id} className="border rounded-lg p-4 sm:p-6 bg-white shadow-sm flex flex-col gap-4">
                
                {/* Header i porosisë */}
                <div className="flex flex-wrap justify-between items-center border-b pb-3 text-xs sm:text-sm text-gray-500 gap-2">
                  <div>
                    <span>Porosia ID: </span>
                    <span className="font-semibold text-gray-800">#{order.id.toString().slice(0, 8)}</span>
                  </div>
                  <div>
                    <span>Data: </span>
                    <span className="font-medium text-gray-700">{formatDate(order.created_at)}</span>
                  </div>
                  <div>
                    <span>Totali: </span>
                    <span className="font-bold text-gray-900">{currency}{order.amount}</span>
                  </div>
                </div>

                {/* Produktet brenda kësaj porosie */}
                <div className="flex flex-col gap-3 py-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4 text-sm">
                      <img className="w-14 h-14 object-cover rounded" src={item.image?.[0] || item.image} alt={item.name} />
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{item.name}</p>
                        <p className="text-xs text-gray-500">
                          Sasia: {item.quantity} | Madhësia: <span className="font-semibold">{item.size}</span> | Çmimi: {currency}{item.price}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* SHIRITI I STATUSIT (PROGRESS BAR) */}
                <div className="mt-4 pt-4 border-t">
                  {isCancelled ? (
                    <div className="bg-red-50 text-red-600 p-3 rounded-md text-center font-medium text-sm">
                      ❌ Kjo porosi është anuluar.
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider">Statusi i Porosisë</p>
                      <div className="grid grid-cols-4 gap-2 text-center text-xs">
                        {statusSteps.map((step, index) => {
                          const isPassed = index <= currentStepIndex;
                          return (
                            <div key={step} className="flex flex-col items-center gap-2">
                              {/* Rrethi i statusit */}
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                                  isPassed ? "bg-black text-white" : "bg-gray-200 text-gray-500"
                                }`}
                              >
                                {isPassed ? "✓" : index + 1}
                              </div>
                              {/* Teksti i statusit */}
                              <span className={`font-medium ${isPassed ? "text-black" : "text-gray-400"}`}>
                                {step === "Order Placed" && "Verifikuar"}
                                {step === "Packing" && "Në Përgatitje"}
                                {step === "Shipped" && "E Nisur"}
                                {step === "Delivered" && "Realizuar"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* BOTONI PËR ANULIM (Shfaqet vetëm nëse statusi është 'Order Placed') */}
                {order.status === "Order Placed" && (
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => setSelectedOrderId(order.id)} // Hap popup-in e ri
                      className="border border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-4 py-1.5 text-xs font-medium rounded transition duration-200 cursor-pointer"
                    >
                      Anulo Porosinë
                    </button>
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

      {/* POPUP (MODAL) I PERSONALIZUAR DHE ME STIL MODERN */}
      {selectedOrderId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl text-center transform transition-all scale-100">
            <div className="w-12 h-12 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-xl">
              ⚠️
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Anulimi i Porosisë</h3>
            <p className="text-sm text-gray-600 mb-6">
              A jeni të sigurt që dëshironi ta anuloni këtë porosi? Ky veprim nuk mund të kthehet prapa.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setSelectedOrderId(null)}
                disabled={cancelling}
                className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition"
              >
                Anulo
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={cancelling}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition flex justify-center items-center"
              >
                {cancelling ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  "Po, Anuloje"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;