import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { propertiesApi, unitsApi, packagesApi, vouchersApi } from '../services/api';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { formatKES } from '../utils/helpers';
import type { Property, Unit, RentPackage, Voucher } from '../types';

const UNIT_TYPES = ['bedsitter', '1br', '2br', '3br', 'studio'];
const UNIT_STATUSES = ['vacant', 'occupied', 'reserved'];

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [editPropOpen, setEditPropOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const [addUnitOpen, setAddUnitOpen] = useState(false);
  const [unitNumber, setUnitNumber] = useState('');
  const [unitType, setUnitType] = useState('bedsitter');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [unitStatus, setUnitStatus] = useState('vacant');

  const [editUnitOpen, setEditUnitOpen] = useState(false);
  const [editUnitId, setEditUnitId] = useState('');
  const [editUnitNumber, setEditUnitNumber] = useState('');
  const [editUnitType, setEditUnitType] = useState('bedsitter');
  const [editMonthlyRent, setEditMonthlyRent] = useState('');
  const [editUnitStatus, setEditUnitStatus] = useState('vacant');

  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const [tab, setTab] = useState<'units' | 'packages' | 'vouchers'>('units');

  const { data: property, isLoading: propLoading } = useQuery<Property>({
    queryKey: ['property', id],
    queryFn: () => propertiesApi.get(id!).then((r) => r.data),
    enabled: !!id,
  });

  const { data: units, isLoading: unitsLoading } = useQuery<Unit[]>({
    queryKey: ['property-units', id],
    queryFn: () => unitsApi.listByProperty(id!).then((r) => r.data),
    enabled: !!id,
  });

  const { data: packages, isLoading: packagesLoading } = useQuery<RentPackage[]>({
    queryKey: ['packages', id],
    queryFn: () => packagesApi.list(id!).then((r) => r.data),
    enabled: !!id && tab === 'packages',
  });

  const { data: vouchers, isLoading: vouchersLoading } = useQuery<Voucher[]>({
    queryKey: ['vouchers', id],
    queryFn: () => vouchersApi.list(id!).then((r) => r.data),
    enabled: !!id && tab === 'vouchers',
  });

  const updatePropMutation = useMutation({
    mutationFn: (data: { name: string; location?: string; description?: string }) =>
      propertiesApi.update(id!, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['property', id] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      setEditPropOpen(false);
    },
  });

  const deletePropMutation = useMutation({
    mutationFn: () => propertiesApi.delete(id!).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      navigate('/properties');
    },
  });

  const createUnitMutation = useMutation({
    mutationFn: (data: { unit_number: string; unit_type: string; monthly_rent: number; status: string }) =>
      unitsApi.create(id!, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['property-units', id] });
      setAddUnitOpen(false);
      setUnitNumber('');
      setMonthlyRent('');
      setUnitType('bedsitter');
      setUnitStatus('vacant');
    },
  });

  const updateUnitMutation = useMutation({
    mutationFn: ({ unitId, data }: { unitId: string; data: any }) =>
      unitsApi.update(unitId, data).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['property-units', id] });
      setEditUnitOpen(false);
    },
  });

  const deleteUnitMutation = useMutation({
    mutationFn: (unitId: string) => unitsApi.delete(unitId).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['property-units', id] });
    },
  });

  const [pkgForm, setPkgForm] = useState({ name: '', description: '', monthly_rent: 0, garbage_fee: 0, security_fee: 0, service_charge: 0, parking_fee: 0 });
  const [pkgModal, setPkgModal] = useState(false);

  const createPkgMutation = useMutation({
    mutationFn: () => packagesApi.create(id!, pkgForm).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages', id] });
      setPkgModal(false);
      setPkgForm({ name: '', description: '', monthly_rent: 0, garbage_fee: 0, security_fee: 0, service_charge: 0, parking_fee: 0 });
    },
  });

  const deletePkgMutation = useMutation({
    mutationFn: (pkgId: string) => packagesApi.delete(pkgId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['packages', id] }),
  });

  const [voucherForm, setVoucherForm] = useState({ code: '', type: 'discount' });
  const [voucherModal, setVoucherModal] = useState(false);

  const createVoucherMutation = useMutation({
    mutationFn: () => vouchersApi.create(id!, voucherForm).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vouchers', id] });
      setVoucherModal(false);
      setVoucherForm({ code: '', type: 'discount' });
    },
  });

  const deleteVoucherMutation = useMutation({
    mutationFn: (vId: string) => vouchersApi.delete(vId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vouchers', id] }),
  });

  const openEditProp = () => {
    if (!property) return;
    setEditName(property.name);
    setEditLocation(property.location || '');
    setEditDescription(property.description || '');
    setEditPropOpen(true);
  };

  const openEditUnit = (unit: Unit) => {
    setEditUnitId(unit.id);
    setEditUnitNumber(unit.unit_number);
    setEditUnitType(unit.unit_type);
    setEditMonthlyRent(String(unit.monthly_rent));
    setEditUnitStatus(unit.status);
    setEditUnitOpen(true);
  };

  const handleEditPropSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePropMutation.mutate({
      name: editName,
      location: editLocation || undefined,
      description: editDescription || undefined,
    });
  };

  const handleAddUnitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createUnitMutation.mutate({
      unit_number: unitNumber,
      unit_type: unitType,
      monthly_rent: Number(monthlyRent),
      status: unitStatus,
    });
  };

  const handleEditUnitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUnitMutation.mutate({
      unitId: editUnitId,
      data: {
        unit_number: editUnitNumber,
        unit_type: editUnitType,
        monthly_rent: Number(editMonthlyRent),
        status: editUnitStatus,
      },
    });
  };

  if (propLoading || unitsLoading) {
    return <div className="text-text-secondary">Loading property...</div>;
  }

  if (!property) {
    return (
      <Card>
        <p className="text-text-secondary text-center py-8">Property not found.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/properties')}
            className="text-sm text-text-secondary hover:text-primary transition-colors mb-1"
          >
            &larr; Back to Properties
          </button>
          <h1 className="text-2xl font-bold text-primary">{property.name}</h1>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-ghost" onClick={openEditProp}>Edit</button>
          <button className="btn btn-danger" onClick={() => setDeleteConfirm(true)}>Delete</button>
        </div>
      </div>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {property.location && (
            <div>
              <p className="text-xs font-medium text-text-secondary uppercase tracking-wider">Location</p>
              <p className="text-sm font-medium mt-1">{property.location}</p>
            </div>
          )}
          <div>
            <p className="text-xs font-medium text-text-secondary uppercase tracking-wider">Total Units</p>
            <p className="text-sm font-medium mt-1">{property.total_units}</p>
          </div>
          {property.description && (
            <div className="sm:col-span-3">
              <p className="text-xs font-medium text-text-secondary uppercase tracking-wider">Description</p>
              <p className="text-sm mt-1">{property.description}</p>
            </div>
          )}
        </div>
      </Card>

      <div className="flex items-center gap-4 border-b border-gray-200 mb-4">
        {(['units', 'packages', 'vouchers'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t ? 'border-accent text-accent' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'units' ? `Units (${units?.length || 0})` : t === 'packages' ? 'Packages' : 'Vouchers'}
          </button>
        ))}
        <div className="ml-auto">
          {tab === 'units' && <button className="btn btn-primary" onClick={() => setAddUnitOpen(true)}>+ Add Unit</button>}
          {tab === 'packages' && <button className="btn btn-primary" onClick={() => setPkgModal(true)}>+ New Package</button>}
          {tab === 'vouchers' && <button className="btn btn-primary" onClick={() => setVoucherModal(true)}>+ New Voucher</button>}
        </div>
      </div>

      {tab === 'units' && (
        <>
          {!units || units.length === 0 ? (
            <Card>
              <p className="text-text-secondary text-center py-6">No units yet. Add the first unit to this property.</p>
            </Card>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-text-secondary">Unit</th>
                    <th className="text-left py-3 px-4 font-medium text-text-secondary">Type</th>
                    <th className="text-left py-3 px-4 font-medium text-text-secondary">Monthly Rent</th>
                    <th className="text-left py-3 px-4 font-medium text-text-secondary">Status</th>
                    <th className="text-right py-3 px-4 font-medium text-text-secondary">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {units.map((unit) => (
                    <tr key={unit.id} className="border-b border-border last:border-0 hover:bg-surface/50">
                      <td className="py-3 px-4 font-medium">{unit.unit_number}</td>
                      <td className="py-3 px-4 text-text-secondary">{unit.unit_type}</td>
                      <td className="py-3 px-4">{formatKES(unit.monthly_rent)}</td>
                      <td className="py-3 px-4"><Badge status={unit.status} /></td>
                      <td className="py-3 px-4 text-right">
                        <button className="btn btn-ghost text-xs py-1.5 px-3 mr-1" onClick={() => openEditUnit(unit)}>Edit</button>
                        <button className="btn btn-danger text-xs py-1.5 px-3" onClick={() => { if (window.confirm('Delete this unit?')) deleteUnitMutation.mutate(unit.id); }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {tab === 'packages' && (
        <>
          {packagesLoading && <p className="text-text-secondary">Loading...</p>}
          {packages && packages.length === 0 && (
            <Card><p className="text-text-secondary text-center py-6">No packages defined. Create one to set up rent tiers with included fees.</p></Card>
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
                    {!pkg.is_active && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">Inactive</span>}
                  </div>
                  <div className="text-2xl font-bold text-accent mb-3">{formatKES(pkg.monthly_rent)}</div>
                  <div className="text-xs text-gray-400 space-y-1">
                    {pkg.garbage_fee > 0 && <div className="flex justify-between"><span>Garbage</span><span>{formatKES(pkg.garbage_fee)}</span></div>}
                    {pkg.security_fee > 0 && <div className="flex justify-between"><span>Security</span><span>{formatKES(pkg.security_fee)}</span></div>}
                    {pkg.service_charge > 0 && <div className="flex justify-between"><span>Service Charge</span><span>{formatKES(pkg.service_charge)}</span></div>}
                    {pkg.parking_fee > 0 && <div className="flex justify-between"><span>Parking</span><span>{formatKES(pkg.parking_fee)}</span></div>}
                  </div>
                  <button onClick={() => { if (confirm('Delete this package?')) deletePkgMutation.mutate(pkg.id); }}
                    className="mt-4 text-sm text-red-500 hover:underline">Delete</button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'vouchers' && (
        <>
          {vouchersLoading && <p className="text-text-secondary">Loading...</p>}
          {vouchers && vouchers.length === 0 && (
            <Card><p className="text-text-secondary text-center py-6">No vouchers for this property.</p></Card>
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
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {vouchers.map((v) => (
                    <tr key={v.id} className="hover:bg-gray-50">
                      <td className="p-3 font-mono font-medium">{v.code}</td>
                      <td className="p-3">
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          v.type === 'deposit_waiver' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}>{v.type.replace('_', ' ')}</span>
                      </td>
                      <td className="p-3 text-right">{v.use_count}</td>
                      <td className="p-3 text-right">{v.max_uses}</td>
                      <td className="p-3 text-center">
                        <span className={`inline-block w-2 h-2 rounded-full ${v.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
                      </td>
                      <td className="p-3 text-right">
                        <button onClick={() => { if (confirm('Delete this voucher?')) deleteVoucherMutation.mutate(v.id); }}
                          className="text-red-500 hover:underline text-xs">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <Modal open={editPropOpen} onClose={() => setEditPropOpen(false)} title="Edit Property">
        <form onSubmit={handleEditPropSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Property Name</label>
            <input className="input" value={editName} onChange={(e) => setEditName(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Location</label>
            <input className="input" value={editLocation} onChange={(e) => setEditLocation(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Description</label>
            <textarea className="input min-h-[80px]" value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setEditPropOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={updatePropMutation.isPending}>
              {updatePropMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={addUnitOpen} onClose={() => setAddUnitOpen(false)} title="Add Unit">
        <form onSubmit={handleAddUnitSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Unit Number</label>
            <input className="input" value={unitNumber} onChange={(e) => setUnitNumber(e.target.value)} required placeholder="e.g. A1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Unit Type</label>
            <select className="input" value={unitType} onChange={(e) => setUnitType(e.target.value)}>
              {UNIT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Monthly Rent (KES)</label>
            <input className="input" type="number" value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} required min="0" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Status</label>
            <select className="input" value={unitStatus} onChange={(e) => setUnitStatus(e.target.value)}>
              {UNIT_STATUSES.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setAddUnitOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={createUnitMutation.isPending}>
              {createUnitMutation.isPending ? 'Adding...' : 'Add Unit'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={editUnitOpen} onClose={() => setEditUnitOpen(false)} title="Edit Unit">
        <form onSubmit={handleEditUnitSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Unit Number</label>
            <input className="input" value={editUnitNumber} onChange={(e) => setEditUnitNumber(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Unit Type</label>
            <select className="input" value={editUnitType} onChange={(e) => setEditUnitType(e.target.value)}>
              {UNIT_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Monthly Rent (KES)</label>
            <input className="input" type="number" value={editMonthlyRent} onChange={(e) => setEditMonthlyRent(e.target.value)} required min="0" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Status</label>
            <select className="input" value={editUnitStatus} onChange={(e) => setEditUnitStatus(e.target.value)}>
              {UNIT_STATUSES.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setEditUnitOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={updateUnitMutation.isPending}>
              {updateUnitMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={pkgModal} onClose={() => setPkgModal(false)} title="New Package">
        <div className="space-y-3">
          <input placeholder="Package name" value={pkgForm.name} onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })}
            className="w-full border border-gray-300 rounded-lg p-2.5" />
          <input placeholder="Description (optional)" value={pkgForm.description} onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })}
            className="w-full border border-gray-300 rounded-lg p-2.5" />
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500">Monthly Rent</label>
              <input type="number" value={pkgForm.monthly_rent} onChange={(e) => setPkgForm({ ...pkgForm, monthly_rent: Number(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg p-2.5" /></div>
            <div><label className="text-xs text-gray-500">Garbage Fee</label>
              <input type="number" value={pkgForm.garbage_fee} onChange={(e) => setPkgForm({ ...pkgForm, garbage_fee: Number(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg p-2.5" /></div>
            <div><label className="text-xs text-gray-500">Security Fee</label>
              <input type="number" value={pkgForm.security_fee} onChange={(e) => setPkgForm({ ...pkgForm, security_fee: Number(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg p-2.5" /></div>
            <div><label className="text-xs text-gray-500">Service Charge</label>
              <input type="number" value={pkgForm.service_charge} onChange={(e) => setPkgForm({ ...pkgForm, service_charge: Number(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg p-2.5" /></div>
            <div><label className="text-xs text-gray-500">Parking Fee</label>
              <input type="number" value={pkgForm.parking_fee} onChange={(e) => setPkgForm({ ...pkgForm, parking_fee: Number(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg p-2.5" /></div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setPkgModal(false)}>Cancel</button>
            <button type="button" className="btn btn-primary" disabled={!pkgForm.name || createPkgMutation.isPending}
              onClick={() => createPkgMutation.mutate()}>
              {createPkgMutation.isPending ? 'Creating...' : 'Create Package'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={voucherModal} onClose={() => setVoucherModal(false)} title="New Voucher">
        <div className="space-y-3">
          <input placeholder="Voucher code" value={voucherForm.code} onChange={(e) => setVoucherForm({ ...voucherForm, code: e.target.value.toUpperCase() })}
            className="w-full border border-gray-300 rounded-lg p-2.5 font-mono" />
          <select value={voucherForm.type} onChange={(e) => setVoucherForm({ ...voucherForm, type: e.target.value })}
            className="w-full border border-gray-300 rounded-lg p-2.5">
            <option value="discount">Discount</option>
            <option value="deposit_waiver">Deposit Waiver</option>
          </select>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setVoucherModal(false)}>Cancel</button>
            <button type="button" className="btn btn-primary" disabled={!voucherForm.code || createVoucherMutation.isPending}
              onClick={() => createVoucherMutation.mutate()}>
              {createVoucherMutation.isPending ? 'Creating...' : 'Create Voucher'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={deleteConfirm} onClose={() => setDeleteConfirm(false)} title="Delete Property">
        <p className="text-sm text-text-secondary mb-6">
          Are you sure you want to delete <strong>{property.name}</strong>? This action cannot be undone and will also remove all associated units.
        </p>
        <div className="flex justify-end gap-3">
          <button className="btn btn-ghost" onClick={() => setDeleteConfirm(false)}>Cancel</button>
          <button
            className="btn btn-danger"
            onClick={() => deletePropMutation.mutate()}
            disabled={deletePropMutation.isPending}
          >
            {deletePropMutation.isPending ? 'Deleting...' : 'Delete Property'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
