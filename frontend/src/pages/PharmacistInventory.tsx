import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.js';
import { Pill, Plus, Calendar, AlertTriangle } from 'lucide-react';

interface MedicineData {
  _id: string;
  name: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  reorderLevel?: number;
  unit?: string;
  category?: string;
  purchasePrice: number;
  sellingPrice: number;
  manufacturer?: string;
  description?: string;
}

export const PharmacistInventory: React.FC = () => {
  const queryClient = useQueryClient();
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    batchNumber: '',
    expiryDate: '',
    quantity: 0,
    reorderLevel: 0,
    unit: 'tablet',
    category: 'general',
    purchasePrice: 0,
    sellingPrice: 0,
    manufacturer: '',
    description: '',
  });

  const { data: expiryWatchlist } = useQuery({
    queryKey: ['medicine-expiry-watchlist'],
    queryFn: async () => {
      const res = await api.get('/hms/pharmacy/expiries');
      return res.data.data;
    },
  });

  const { data: medicines, isLoading } = useQuery({
    queryKey: ['medicines'],
    queryFn: async () => {
      const res = await api.get('/hms/pharmacy/inventory');
      return res.data.data;
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      await api.post('/hms/pharmacy/inventory', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      setShowAddForm(false);
      setFormData({
        name: '',
        batchNumber: '',
        expiryDate: '',
        quantity: 0,
          reorderLevel: 0,
          unit: 'tablet',
          category: 'general',
        purchasePrice: 0,
        sellingPrice: 0,
        manufacturer: '',
        description: '',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMutation.mutate(formData);
  };

  const isExpired = (expiryStr: string) => {
    return new Date(expiryStr).getTime() < Date.now();
  };

  const isNearExpiry = (expiryStr: string) => {
    const timeDiff = new Date(expiryStr).getTime() - Date.now();
    const daysDiff = timeDiff / (1000 * 3600 * 24);
    return daysDiff > 0 && daysDiff < 30; // within 30 days
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 flex items-center space-x-2">
            <Pill className="text-brand h-7 w-7" />
            <span>Pharmacy Medicine Inventory</span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">Monitor stock quantities, batch codes, prices, and critical expiry schedules.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition flex items-center space-x-2"
        >
          <Plus size={16} />
          <span>{showAddForm ? 'View Stock Register' : 'Add New Batch'}</span>
        </button>
      </div>

      {showAddForm ? (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 max-w-2xl">
          <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">Register Medicine Batch</h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Medicine Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
                placeholder="Paracetamol 650mg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Batch Number</label>
              <input
                type="text"
                required
                value={formData.batchNumber}
                onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
                placeholder="BTC-98447"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Stock Quantity</label>
              <input
                type="number"
                required
                min={0}
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Reorder Level</label>
              <input
                type="number"
                min={0}
                value={formData.reorderLevel}
                onChange={(e) => setFormData({ ...formData, reorderLevel: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Unit</label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
                placeholder="tablet"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Purchase Price (INR)</label>
              <input
                type="number"
                required
                min={0}
                value={formData.purchasePrice}
                onChange={(e) => setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Selling Price (INR)</label>
              <input
                type="number"
                required
                min={0}
                value={formData.sellingPrice}
                onChange={(e) => setFormData({ ...formData, sellingPrice: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Category</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
                placeholder="general"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Expiry Watchlist</label>
              <div className="w-full px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-100 text-sm text-amber-800 font-semibold">
                {expiryWatchlist?.length || 0} medicine batches expire within 90 days
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Expiry Date</label>
              <input
                type="date"
                required
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Manufacturer</label>
              <input
                type="text"
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
                placeholder="Cipla Ltd."
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:border-brand"
              placeholder="Dosage warning or composition information..."
              rows={2}
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={addMutation.isPending}
              className="px-6 py-2.5 bg-brand hover:bg-brand-hover text-white text-sm font-semibold rounded-xl shadow-md transition disabled:opacity-50"
            >
              {addMutation.isPending ? 'Saving...' : 'Add Stock Batch'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="py-20 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-brand border-solid mx-auto"></div>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-purple-50/50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Medicine</th>
                  <th className="px-6 py-4">Batch Code</th>
                  <th className="px-6 py-4">In-Stock Qty</th>
                  <th className="px-6 py-4">Reorder</th>
                  <th className="px-6 py-4">Selling Price</th>
                  <th className="px-6 py-4">Expiry Date</th>
                  <th className="px-6 py-4">Manufacturer</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                {!medicines || medicines.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-10 text-center text-gray-400 font-medium">No inventory batches registered.</td>
                  </tr>
                ) : (
                  medicines.map((med: MedicineData) => (
                    <tr key={med._id} className="hover:bg-purple-50/10 transition">
                      <td className="px-6 py-4 font-bold text-gray-800">{med.name}</td>
                      <td className="px-6 py-4 font-mono text-xs">{med.batchNumber}</td>
                      <td className="px-6 py-4 font-semibold">{med.quantity} {med.unit || 'units'}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{med.reorderLevel ?? 0}</td>
                      <td className="px-6 py-4 font-bold text-gray-900">₹{med.sellingPrice.toFixed(2)}</td>
                      <td className="px-6 py-4 flex items-center space-x-1.5 text-gray-500">
                        <Calendar size={14} />
                        <span>{new Date(med.expiryDate).toLocaleDateString()}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{med.manufacturer || 'Generic'}</td>
                      <td className="px-6 py-4">
                        {isExpired(med.expiryDate) ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-700">
                            <AlertTriangle size={10} />
                            <span>Expired</span>
                          </span>
                        ) : isNearExpiry(med.expiryDate) ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700">
                            <AlertTriangle size={10} />
                            <span>Near Expiry</span>
                          </span>
                        ) : med.quantity <= 10 ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-orange-100 text-orange-700">
                            <span>Low Stock</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-100 text-green-700">
                            <span>Active</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default PharmacistInventory;
