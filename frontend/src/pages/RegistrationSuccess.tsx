import { useLocation, useNavigate } from 'react-router-dom';

export default function RegistrationSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state as {
    login_email?: string;
    login_password?: string;
    tenant_name?: string;
    unit_number?: string;
    bill_number?: string;
    property_name?: string;
    message?: string;
  } | null;

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Welcome!</h1>
          <p className="text-gray-500">Your registration was successful.</p>
          <button onClick={() => navigate('/login')} className="mt-4 px-6 py-2 bg-accent text-white rounded-lg hover:opacity-90">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-3xl font-bold">
            ✓
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mt-4">Welcome to {data.property_name}!</h1>
          <p className="text-green-700 mt-1">{data.message}</p>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 space-y-3 mb-6">
          <div className="flex justify-between">
            <span className="text-gray-500">Tenant</span>
            <span className="font-medium">{data.tenant_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Unit</span>
            <span className="font-medium">{data.unit_number}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Bill</span>
            <span className="font-medium">{data.bill_number}</span>
          </div>
        </div>

        <div className="border border-yellow-200 bg-yellow-50 rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-gray-800 mb-2">Your Login Credentials</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Email</span>
              <span className="font-mono font-medium">{data.login_email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Password</span>
              <span className="font-mono font-medium">{data.login_password}</span>
            </div>
          </div>
          <p className="text-xs text-yellow-700 mt-3">
            Please save these credentials. You'll need them to log in.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => window.print()}
            className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200"
          >
            🖨️ Print Welcome Letter
          </button>
          <button
            onClick={() => navigate('/login')}
            className="w-full py-3 bg-accent text-white rounded-xl font-medium hover:opacity-90"
          >
            Go to Login
          </button>
        </div>
      </div>
    </div>
  );
}
