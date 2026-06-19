import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { vouchersApi, propertiesApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import type { Voucher, VoucherCreate } from '../types';

export default function Vouchers() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedProperty, setSelectedProperty] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<VoucherCreate>({ code: '', type: 'discount' });

  const { data: properties } = useQuery<any[]>({
    queryKey: ['properties'],
    queryFn: () => propertiesApi.list().then(r => r.data),
  });

  const { data: vouchers, isLoading } = useQuery<Voucher[]>({
    queryKey: ['vouchers', selectedProperty],
    queryFn: () => vouchersApi.list(selectedProperty).then(r => r.data),
    enabled: !!selectedProperty,
  });

  const createMutation = useMutation({
    mutationFn: () => vouchersApi.create(selectedProperty, form).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vouchers', selectedProperty] });
      setShowModal(false);
      setForm({ code: '', type: 'discount' });
    },
  });

  const batchMutation = useMutation({
    mutationFn: (count: number) => vouchersApi.generateBatch(selectedProperty, count).then(r => r.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vouchers', selectedProperty] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => vouchersApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vouchers', selectedProperty] }),
  });

  const isOwner = user?.role === 'super_admin' || user?.role === 'owner';

  const typeBadge = (type: string) => {
    const styles: Record<string, string> = {
      deposit_waiver: 'bg-green-100 text-green-700',
      discount: 'bg-blue-100 text-blue-700',
    };
    return styles[type] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Vouchers</h1>
        <div className="flex gap-2">
          {isOwner && selectedProperty && (
            <>
              <button onClick={() => batchMutation.mutate(10)} disabled={batchMutation.isPending}
                className="btn-secondary text-sm">
                Generate 10
              </button>
              <button onClick={() => setShowModal(true)} className="btn-primary">+ New</button>
            </>
          )}
        </div>
      </div>

      <div className="mb-6">
        <select
          value={selectedProperty}
          onChange={(e) => setSelectedProperty(e.target.value)}
          className="w-full max-w-xs border border-gray-300 rounded-lg p-2.5"
        >
          <option value="">Select a property</option>
          {properties?.map((p: any) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {!selectedProperty && (
        <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500">
          Select a property to view its vouchers
        </div>
      )}

      {isLoading && <div className="text-gray-500">Loading...</div>}

      {vouchers && vouchers.length === 0 && (
        <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500">
          No vouchers for this property
        </div>
      )}

      {vouchers && vouchers.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="text-left p-3">Code</th>
                <th className="text-left p-3">Type</th>
                <th className="text-right p-3">Used</th>
                <th className="text-right p-3">Max</th>
                <th className="text-center p-3">Active</th>
                {isOwner && <th className="p-3"></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {vouchers.map((v) => (
                <tr key={v.id} className="hover:bg-gray-50">
                  <td className="p-3 font-mono font-medium">{v.code}</td>
                  <td className="p-3">
                    <span className={`text-xs px-2 py-0.5 rounded ${typeBadge(v.type)}`}>
                      {v.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-3 text-right">{v.use_count}</td>
                  <td className="p-3 text-right">{v.max_uses}</td>
                  <td className="p-3 text-center">
                    <span className={`inline-block w-2 h-2 rounded-full ${v.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
                  </td>
                  {isOwner && (
                    <td className="p-3 text-right">
                      <button onClick={() => { if (confirm('Delete this voucher?')) deleteMutation.mutate(v.id); }}
                        className="text-red-500 hover:underline text-xs">Delete</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">New Voucher</h2>
            <div className="space-y-3">
              <input placeholder="Voucher code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                className="w-full border border-gray-300 rounded-lg p-2.5 font-mono" />
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5">
                <option value="discount">Discount</option>
                <option value="deposit_waiver">Deposit Waiver</option>
              </select>
              {form.type === 'discount' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-500">Discount %</label>
                    <input type="number" value={form.discount_percent || ''} onChange={(e) => setForm({ ...form, discount_percent: Number(e.target.value) })}
                      className="w-full border border-gray-300 rounded-lg p-2.5" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Discount Amount (KES)</label>
                    <input type="number" value={form.discount_amount || ''} onChange={(e) => setForm({ ...form, discount_amount: Number(e.target.value) })}
                      className="w-full border border-gray-300 rounded-lg p-2.5" />
                  </div>
                </div>
              )}
              <div>
                <label className="text-xs text-gray-500">Max Uses</label>
                <input type="number" value={form.max_uses || 1} onChange={(e) => setForm({ ...form, max_uses: Number(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg p-2.5" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-gray-300 rounded-lg">Cancel</button>
                <button onClick={() => createMutation.mutate()} disabled={!form.code || createMutation.isPending}
                  className="flex-1 py-2.5 bg-accent text-white rounded-lg disabled:opacity-50">Create</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
