import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { IconByName, type IconName } from '../ui/Icons';

const navItems: { to: string; label: string; icon: IconName; roles: string[] }[] = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', roles: ['super_admin', 'owner', 'caretaker', 'tenant'] },
  { to: '/portal', label: 'My Portal', icon: 'portal', roles: ['tenant'] },
  { to: '/properties', label: 'Properties', icon: 'properties', roles: ['super_admin', 'owner'] },
  { to: '/units', label: 'Units', icon: 'units', roles: ['super_admin', 'owner', 'caretaker'] },
  { to: '/tenants', label: 'Tenants', icon: 'tenants', roles: ['super_admin', 'owner', 'caretaker'] },
  { to: '/bills', label: 'Bills', icon: 'bills', roles: ['super_admin', 'owner', 'caretaker'] },
  { to: '/payments', label: 'Payments', icon: 'payments', roles: ['super_admin', 'owner', 'caretaker'] },
  { to: '/maintenance', label: 'Maintenance', icon: 'maintenance', roles: ['super_admin', 'owner', 'caretaker', 'tenant'] },
  { to: '/reports', label: 'Reports', icon: 'reports', roles: ['super_admin', 'owner'] },
];

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="w-64 bg-primary min-h-screen flex flex-col fixed left-0 top-0 z-30">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-white text-xl font-bold tracking-tight">Kivora</h1>
        <p className="text-white/40 text-xs mt-0.5">Property Billing System</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems
          .filter((item) => user && item.roles.includes(user.role))
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <IconByName name={item.icon} size={18} />
              {item.label}
            </NavLink>
          ))}
      </nav>
      <div className="border-t border-white/10">
        <Link
          to="/settings"
          className="flex flex-col items-center py-3 px-4 group"
        >
          <div className="flex items-center gap-3 w-full">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white text-sm font-semibold shrink-0">
              {user?.full_name?.charAt(0) || '?'}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-white text-sm font-medium truncate group-hover:text-secondary transition-colors">
                {user?.full_name}
              </p>
              <p className="text-white/40 text-xs capitalize">{user?.role?.replace('_', ' ')}</p>
            </div>
          </div>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-white/30 group-hover:text-white/60 transition-colors mt-1"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </Link>
      </div>
    </aside>
  );
}
