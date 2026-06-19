import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { tenantPortalApi } from '../services/api';
import { formatKES } from '../utils/helpers';
import type { Bill, Payment, TenantDocument } from '../types';

export default function SelfCarePortal() {
  const queryClient = useQueryClient();
  const [autoPayPhone, setAutoPayPhone] = useState('');
  const [autoPayEnabled, setAutoPayEnabled] = useState(false);

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['portal-profile'],
    queryFn: () => tenantPortalApi.profile().then(r => r.data),
  });

  const { data: bills } = useQuery<Bill[]>({
    queryKey: ['portal-bills'],
    queryFn: () => tenantPortalApi.bills().then(r => r.data),
  });

  const { data: payments } = useQuery<Payment[]>({
    queryKey: ['portal-payments'],
    queryFn: () => tenantPortalApi.payments().then(r => r.data),
  });

  const { data: documents } = useQuery<TenantDocument[]>({
    queryKey: ['portal-documents'],
    queryFn: () => tenantPortalApi.documents().then(r => r.data),
  });

  const autoPayQuery = useQuery({
    queryKey: ['portal-auto-pay'],
    queryFn: () => tenantPortalApi.getAutoPay().then(r => r.data),
    onSuccess: (data: any) => {
      setAutoPayEnabled(data.auto_pay_enabled);
      setAutoPayPhone(data.auto_pay_phone || '');
    },
  });

  const autoPayMutation = useMutation({
    mutationFn: () => tenantPortalApi.updateAutoPay({ auto_pay_enabled: autoPayEnabled, auto_pay_phone: autoPayPhone || null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portal-auto-pay'] });
      alert('Auto-pay settings updated');
    },
  });

  if (profileLoading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">My Portal</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <h2 className="font-bold text-gray-800 mb-3">Profile</h2>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><span className="text-gray-500">Name:</span> <span className="font-medium">{profile?.full_name}</span></div>
          <div><span className="text-gray-500">Phone:</span> <span className="font-medium">{profile?.phone}</span></div>
          <div><span className="text-gray-500">Email:</span> <span className="font-medium">{profile?.email || '-'}</span></div>
          <div><span className="text-gray-500">Unit:</span> <span className="font-medium">{profile?.unit_number}</span></div>
          <div><span className="text-gray-500">Property:</span> <span className="font-medium">{profile?.property_name}</span></div>
          <div><span className="text-gray-500">Rent:</span> <span className="font-medium">{formatKES(profile?.monthly_rent || 0)}/mo</span></div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <h2 className="font-bold text-gray-800 mb-3">Bills</h2>
        {bills && bills.length > 0 ? (
          <div className="space-y-2">
            {bills.map((bill) => (
              <div key={bill.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg text-sm">
                <div>
                  <span className="font-medium">{bill.bill_number}</span>
                  <span className="text-gray-500 ml-2">{bill.billing_period_start?.slice(0, 10)}</span>
                </div>
                <div className="text-right">
                  <span className="font-medium">{formatKES(bill.total_amount)}</span>
                  <span className={`ml-2 text-xs px-2 py-0.5 rounded ${
                    bill.status === 'paid' ? 'bg-green-100 text-green-700' :
                    bill.status === 'overdue' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>{bill.status.replace('_', ' ')}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No bills found</p>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <h2 className="font-bold text-gray-800 mb-3">Payments</h2>
        {payments && payments.length > 0 ? (
          <div className="space-y-2">
            {payments.slice(0, 5).map((payment) => (
              <div key={payment.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg text-sm">
                <div>
                  <span className="font-medium">{payment.receipt_number}</span>
                  <span className="text-gray-500 ml-2">{payment.payment_date?.slice(0, 10)}</span>
                </div>
                <span className="font-medium text-green-600">{formatKES(payment.amount)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No payments found</p>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <h2 className="font-bold text-gray-800 mb-3">Documents</h2>
        {documents && documents.length > 0 ? (
          <div className="space-y-2">
            {documents.map((doc) => (
              <div key={doc.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg text-sm">
                <span className="font-medium">{doc.title}</span>
                <a href={doc.file_url} target="_blank" rel="noopener noreferrer"
                  className="text-accent hover:underline">View</a>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No documents uploaded yet</p>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <h2 className="font-bold text-gray-800 mb-3">Auto-Pay</h2>
        <div className="space-y-3 text-sm">
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={autoPayEnabled} onChange={(e) => setAutoPayEnabled(e.target.checked)}
              className="w-4 h-4" />
            <span>Enable auto-pay</span>
          </label>
          {autoPayEnabled && (
            <div>
              <label className="text-gray-500 text-xs">M-Pesa Phone for auto-pay</label>
              <input value={autoPayPhone} onChange={(e) => setAutoPayPhone(e.target.value)}
                className="w-full max-w-xs border border-gray-300 rounded-lg p-2.5 mt-1" placeholder="0712345678" />
            </div>
          )}
          <button onClick={() => autoPayMutation.mutate()} disabled={autoPayMutation.isPending}
            className="btn-primary text-sm">Save</button>
        </div>
      </div>
    </div>
  );
}
