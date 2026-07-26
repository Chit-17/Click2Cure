import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { ShoppingCart, User, Plus, Trash2, Receipt } from 'lucide-react';

interface CartItem {
  medicineId: string;
  name: string;
  quantity: number;
  price: number;
  stock: number;
}

export const PharmacistBilling: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedPatient, setSelectedPatient] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [medSelect, setMedSelect] = useState('');
  const [qtyInput, setQtyInput] = useState(1);

  const { data: patients } = useQuery({
    queryKey: ['patients'],
    queryFn: async () => {
      const res = await api.get('/patients');
      return res.data.data;
    },
  });

  const { data: medicines } = useQuery({
    queryKey: ['medicines'],
    queryFn: async () => {
      const res = await api.get('/hms/pharmacy/inventory');
      return res.data.data;
    },
  });

  const sellMutation = useMutation({
    mutationFn: async (payload: any) => {
      await api.post('/hms/pharmacy/billing', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      setCart([]);
      setSelectedPatient('');
      alert('Pharmacy sale bill recorded and printed successfully.');
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Transaction failed.');
    },
  });

  const addToCart = () => {
    if (!medSelect) return;
    const med = medicines?.find((m: any) => m._id === medSelect);
    if (!med) return;

    if (qtyInput > med.quantity) {
      alert(`Cannot exceed available stock of ${med.quantity} units.`);
      return;
    }

    const existing = cart.find((item) => item.medicineId === medSelect);
    if (existing) {
      if (existing.quantity + qtyInput > med.quantity) {
        alert(`Total items in cart would exceed available stock.`);
        return;
      }
      setCart(
        cart.map((item) =>
          item.medicineId === medSelect
            ? { ...item, quantity: item.quantity + qtyInput }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          medicineId: med._id,
          name: med.name,
          quantity: qtyInput,
          price: med.sellingPrice,
          stock: med.quantity,
        },
      ]);
    }

    setMedSelect('');
    setQtyInput(1);
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter((item) => item.medicineId !== id));
  };

  const getSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const items = cart.map((item) => ({
      medicineId: item.medicineId,
      quantity: item.quantity,
      price: item.price,
    }));
    sellMutation.mutate({
      patientId: selectedPatient || null,
      items,
    });
  };

  return (
    <div className="space-y-6 text-left">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900 flex items-center space-x-2">
          <Receipt className="text-brand h-7 w-7" />
          <span>Point of Sale Billing</span>
        </h2>
        <p className="text-sm text-gray-500 mt-1">Deduct inventory and generate official medicine checkout invoices.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form: Select Patient & Medicine */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 lg:col-span-1 h-fit">
          <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3 flex items-center space-x-2">
            <User size={18} className="text-brand" />
            <span>Select Customer</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Patient User (Optional)</label>
            <select
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
            >
              <option value="">Walk-in Patient / General Sale</option>
              {patients?.map((pat: any) => (
                <option key={pat._id} value={pat.userId?._id}>{pat.name} ({pat.nic})</option>
              ))}
            </select>
          </div>

          <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3 pt-4 flex items-center space-x-2">
            <ShoppingCart size={18} className="text-brand" />
            <span>Add Medicines</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Medicine Stock</label>
            <select
              value={medSelect}
              onChange={(e) => setMedSelect(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
            >
              <option value="">Choose medicine...</option>
              {medicines
                ?.filter((m: any) => m.quantity > 0)
                ?.map((med: any) => (
                  <option key={med._id} value={med._id}>
                    {med.name} (Qty: {med.quantity}) - ₹{med.sellingPrice.toFixed(2)}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Quantity</label>
            <input
              type="number"
              min={1}
              value={qtyInput}
              onChange={(e) => setQtyInput(parseInt(e.target.value) || 1)}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
            />
          </div>

          <button
            onClick={addToCart}
            className="w-full py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl transition flex items-center justify-center space-x-2 shadow-sm"
          >
            <Plus size={16} />
            <span>Add Item to Bill</span>
          </button>
        </div>

        {/* Right Form: Billing Cart details */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3 mb-4">Cart Invoice Items</h3>
            <div className="space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-10 text-gray-400 font-medium">Cart is empty. Add medicine items to print bill.</div>
              ) : (
                cart.map((item) => (
                  <div key={item.medicineId} className="flex justify-between items-center p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                    <div>
                      <h4 className="font-bold text-gray-800 text-sm">{item.name}</h4>
                      <p className="text-xs text-gray-500">₹{item.price.toFixed(2)} x {item.quantity}</p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="font-bold text-gray-900 text-sm">₹{(item.price * item.quantity).toFixed(2)}</span>
                      <button
                        onClick={() => removeFromCart(item.medicineId)}
                        className="text-red-500 hover:text-red-700 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {cart.length > 0 && (
            <div className="mt-8 pt-4 border-t border-gray-100 space-y-4">
              <div className="flex justify-between items-center text-base">
                <span className="font-bold text-gray-500 uppercase tracking-wider text-xs">Total Bill Amount</span>
                <span className="text-2xl font-extrabold text-gray-950">₹{getSubtotal().toFixed(2)}</span>
              </div>
              <button
                onClick={handleCheckout}
                disabled={sellMutation.isPending}
                className="w-full py-3 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-xl shadow-md transition disabled:opacity-50 text-center block"
              >
                {sellMutation.isPending ? 'Processing Bill...' : 'Generate Bill & Print Receipt'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PharmacistBilling;
