import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { packagesApi, propertiesApi } from '../services/api';
import { formatKES } from '../utils/helpers';
import { useAuth } from '../hooks/useAuth';
import type { RentPackage, RentPackageCreate } from '../types';

export default function Packages() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedProperty, setSelectedProperty] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<RentPackageCreate>({
    name: '', description: '', monthly_rent: 0, garbage_fee: 0,
    security_fee: 0, service_charge: 0, parking_fee: 0,
  });

  const { data: properties } = useQuery<any[]>({
    queryKey: ['properties'],
    queryFn: () => propertiesApi.list().then(r => r.data),
  });

  const { data: packages, isLoading } = useQuery<RentPackage[]>({
    queryKey: ['packages', selectedProperty],
    queryFn: () => packagesApi.list(selectedProperty).then(r => r.data),
    enabled: !!selectedProperty,
  });

  const createMutation = useMutation({
    mutationFn: () => packagesApi.create(selectedProperty, form).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages', selectedProperty] });
      setShowModal(false);
      setForm({ name: '', description: '', monthly_rent: 0, garbage_fee: 0, security_fee: 0, service_charge: 0, parking_fee: 0 });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => packagesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['packages', selectedProperty] }),
  });

  const isOwner = user?.role === 'super_admin' || user?.role === 'owner';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Packages</h1>
        {isOwner && selectedProperty && (
          <button onClick={() => setShowModal(true)} className="btn-primary">+ New Package</button>
        )}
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
          Select a property to view its packages
        </div>
      )}

      {isLoading && <div className="text-gray-500">Loading...</div>}

      {packages && packages.length === 0 && (
        <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500">
          No packages defined for this property
        </div>
      )}

      {packages && packages.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <div key={pkg.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-gray-800">{pkg.name}</h3>
                  {pkg.description && <p className="text-sm text-gray-500 mt-0.5">{pkg.description}</p>}
                </div>
                {!pkg.is_active && (
                  <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">Inactive</span>
                )}
              </div>
              <div className="text-2xl font-bold text-accent mb-3">{formatKES(pkg.monthly_rent)}</div>
              <div className="text-xs text-gray-400 space-y-1">
                {pkg.garbage_fee > 0 && <div className="flex justify-between"><span>Garbage</span><span>{formatKES(pkg.garbage_fee)}</span></div>}
                {pkg.security_fee > 0 && <div className="flex justify-between"><span>Security</span><span>{formatKES(pkg.security_fee)}</span></div>}
                {pkg.service_charge > 0 && <div className="flex justify-between"><span>Service Charge</span><span>{formatKES(pkg.service_charge)}</span></div>}
                {pkg.parking_fee > 0 && <div className="flex justify-between"><span>Parking</span><span>{formatKES(pkg.parking_fee)}</span></div>}
              </div>
              {isOwner && (
                <button
                  onClick={() => { if (confirm('Delete this package?')) deleteMutation.mutate(pkg.id); }}
                  className="mt-4 text-sm text-red-500 hover:underline"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">New Package</h2>
            <div className="space-y-3">
              <input placeholder="Package name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5" />
              <input placeholder="Description (optional)" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500">Monthly Rent</label>
                  <input type="number" value={form.monthly_rent} onChange={(e) => setForm({ ...form, monthly_rent: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg p-2.5" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Garbage Fee</label>
                  <input type="number" value={form.garbage_fee} onChange={(e) => setForm({ ...form, garbage_fee: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg p-2.5" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Security Fee</label>
                  <input type="number" value={form.security_fee} onChange={(e) => setForm({ ...form, security_fee: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg p-2.5" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Service Charge</label>
                  <input type="number" value={form.service_charge} onChange={(e) => setForm({ ...form, service_charge: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg p-2.5" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Parking Fee</label>
                  <input type="number" value={form.parking_fee} onChange={(e) => setForm({ ...form, parking_fee: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg p-2.5" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-gray-300 rounded-lg">Cancel</button>
                <button onClick={() => createMutation.mutate()} disabled={!form.name || createMutation.isPending}
                  className="flex-1 py-2.5 bg-accent text-white rounded-lg disabled:opacity-50">Create</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
