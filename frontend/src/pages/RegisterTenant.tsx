import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { registrationApi } from '../services/api';
import { formatKES } from '../utils/helpers';
import type { PropertyVacant, VacantUnit, RegistrationApplyResponse } from '../types';

export default function RegisterTenant() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const propertyId = searchParams.get('property');

  const [step, setStep] = useState<'units' | 'form' | 'confirming'>('units');
  const [selectedUnit, setSelectedUnit] = useState<VacantUnit | null>(null);
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', national_id: '', voucher_code: '' });
  const [checkoutId, setCheckoutId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const { data: property, isLoading, isError } = useQuery<PropertyVacant>({
    queryKey: ['vacant-units', propertyId],
    queryFn: () => registrationApi.vacantUnits(propertyId!).then((r) => r.data),
    enabled: !!propertyId,
  });

  const applyMutation = useMutation({
    mutationFn: () => {
      const body: any = {
        full_name: form.full_name,
        phone: form.phone,
        national_id: form.national_id,
        unit_id: selectedUnit!.id,
        property_id: propertyId!,
      };
      if (form.email) body.email = form.email;
      if (form.voucher_code) body.voucher_code = form.voucher_code;
      return registrationApi.apply(body).then((r) => r.data as RegistrationApplyResponse);
    },
    onSuccess: (data) => {
      setCheckoutId(data.checkout_request_id);
      setStep('confirming');
    },
  });

  const totalDue = (unit: VacantUnit) => {
    const fees = unit.garbage_fee + unit.security_fee + unit.service_charge + unit.parking_fee;
    return (unit.monthly_rent + fees) * 2;
  };

  const handleSelectUnit = (unit: VacantUnit) => {
    setSelectedUnit(unit);
    setStep('form');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyMutation.mutate();
  };

  const handleConfirm = async () => {
    if (!checkoutId) return;
    setConfirming(true);
    try {
      const res = await registrationApi.confirm(checkoutId);
      const data = res.data;
      navigate('/register/tenant/success', {
        state: {
          login_email: data.login_email,
          login_password: data.login_password,
          tenant_name: data.tenant_name,
          unit_number: data.unit_number,
          bill_number: data.bill_number,
          property_name: data.property_name,
          message: data.message,
        },
      });
    } catch {
      alert('Failed to confirm registration. Please contact the property manager.');
    } finally {
      setConfirming(false);
    }
  };

  if (!propertyId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Invalid Link</h1>
          <p className="text-gray-500">This registration link is invalid. Please scan the QR code at the property.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {isLoading && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="animate-spin w-10 h-10 border-4 border-accent border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-500">Loading available units...</p>
          </div>
        )}

        {isError && (
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <h2 className="text-xl font-bold text-red-600 mb-2">Error</h2>
            <p className="text-gray-500">Could not load property information.</p>
          </div>
        )}

        {property && step === 'units' && (
          <div>
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 text-center">
              <h1 className="text-2xl font-bold text-gray-800">{property.name}</h1>
              {property.location && <p className="text-gray-500 mt-1">{property.location}</p>}
              <div className="mt-3 inline-block bg-green-100 text-green-700 text-sm px-3 py-1 rounded-full">
                {property.units.length} unit{property.units.length !== 1 ? 's' : ''} available
              </div>
            </div>

            <div className="space-y-4">
              {property.units.map((unit) => (
                <button
                  key={unit.id}
                  onClick={() => handleSelectUnit(unit)}
                  className="w-full bg-white rounded-2xl shadow-xl p-6 text-left hover:shadow-2xl transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">Unit {unit.unit_number}</h3>
                      <p className="text-sm text-gray-500 capitalize mt-1">{unit.unit_type.replace('_', ' ')}</p>
                      {unit.package_name && (
                        <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                          {unit.package_name}
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-accent">{formatKES(unit.monthly_rent)}</p>
                      <p className="text-xs text-gray-400">per month</p>
                    </div>
                  </div>
                  {(unit.garbage_fee > 0 || unit.security_fee > 0 || unit.service_charge > 0 || unit.parking_fee > 0) && (
                    <div className="mt-2 text-xs text-gray-400 space-y-0.5">
                      {unit.garbage_fee > 0 && <span className="mr-3">Garbage: {formatKES(unit.garbage_fee)}</span>}
                      {unit.security_fee > 0 && <span className="mr-3">Security: {formatKES(unit.security_fee)}</span>}
                      {unit.service_charge > 0 && <span className="mr-3">Service: {formatKES(unit.service_charge)}</span>}
                      {unit.parking_fee > 0 && <span>Parking: {formatKES(unit.parking_fee)}</span>}
                    </div>
                  )}
                  <div className="mt-3 text-sm text-gray-500">
                    Move-in: 1 month rent + 1 month deposit ={' '}
                    <strong className="text-gray-800">{formatKES(totalDue(unit))}</strong> total
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {property && selectedUnit && step === 'form' && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <button onClick={() => setStep('units')} className="text-sm text-accent mb-4 hover:underline">
              ← Back to units
            </button>

            <h2 className="text-xl font-bold text-gray-800 mb-1">Apply for Unit {selectedUnit.unit_number}</h2>
            <p className="text-sm text-gray-500 mb-6">
              {selectedUnit.unit_type.replace('_', ' ')} — {formatKES(selectedUnit.monthly_rent)}/month
            </p>

            <div className="bg-gray-50 rounded-lg p-4 mb-6 text-sm space-y-1">
              <div className="flex justify-between"><span>Rent (1 month)</span><span className="font-medium">{formatKES(selectedUnit.monthly_rent)}</span></div>
              {selectedUnit.garbage_fee > 0 && <div className="flex justify-between"><span>Garbage</span><span className="font-medium">{formatKES(selectedUnit.garbage_fee)}</span></div>}
              {selectedUnit.security_fee > 0 && <div className="flex justify-between"><span>Security</span><span className="font-medium">{formatKES(selectedUnit.security_fee)}</span></div>}
              {selectedUnit.service_charge > 0 && <div className="flex justify-between"><span>Service Charge</span><span className="font-medium">{formatKES(selectedUnit.service_charge)}</span></div>}
              {selectedUnit.parking_fee > 0 && <div className="flex justify-between"><span>Parking</span><span className="font-medium">{formatKES(selectedUnit.parking_fee)}</span></div>}
              <div className="flex justify-between"><span>Deposit (1 month)</span><span className="font-medium">{formatKES(selectedUnit.monthly_rent)}</span></div>
              <div className="border-t pt-1 flex justify-between font-bold">
                <span>Total Due Today</span>
                <span className="text-accent">{formatKES(totalDue(selectedUnit))}</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Full Name</label>
                <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2.5" placeholder="John Doe" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Phone</label>
                  <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2.5" placeholder="0712345678" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">National ID</label>
                  <input required value={form.national_id} onChange={(e) => setForm({ ...form, national_id: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2.5" placeholder="12345678" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Email <span className="text-gray-400">(optional)</span>
                </label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2.5" placeholder="john@example.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Voucher Code <span className="text-gray-400">(optional)</span>
                </label>
                <input value={form.voucher_code} onChange={(e) => setForm({ ...form, voucher_code: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2.5" placeholder="KVR-XXXXXXXX" />
              </div>

              {applyMutation.isError && (
                <p className="text-sm text-red-600">{(applyMutation.error as Error).message}</p>
              )}

              <button type="submit" disabled={applyMutation.isPending}
                className="w-full py-3 bg-accent text-white rounded-xl font-medium text-lg hover:opacity-90 disabled:opacity-50">
                {applyMutation.isPending ? 'Sending...' : `Pay ${formatKES(totalDue(selectedUnit))} & Move In`}
              </button>
              <p className="text-xs text-gray-400 text-center">M-Pesa STK Push will be sent to your phone.</p>
            </form>
          </div>
        )}

        {checkoutId && step === 'confirming' && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4 text-sm text-yellow-800">
              DEBUG mode: This simulates the M-Pesa flow without real payment.
            </div>

            <div className="text-center py-6">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
              <p className="text-lg font-medium text-green-700 mt-4">Application Received!</p>
              <p className="text-sm text-gray-500 mt-2">
                {formatKES(applyMutation.data?.amount || 0)} payment recorded. Set up your account to complete move-in.
              </p>
              <button
                onClick={handleConfirm}
                disabled={confirming}
                className="mt-4 px-6 py-2 bg-accent text-white rounded-lg hover:opacity-90 disabled:opacity-50"
              >
                {confirming ? 'Setting up account...' : 'Complete Move-In'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
