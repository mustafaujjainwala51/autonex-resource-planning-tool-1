import { Link, useLocation } from 'react-router-dom';
import { Users, FolderKanban, Calendar, LayoutDashboard, UserCog } from 'lucide-react';

const Layout = ({ children }) => {
  const location = useLocation();

  const navigation = [
    { name: 'Projects', href: '/projects', icon: FolderKanban },
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Employees', href: '/employees', icon: Users },
    { name: 'Allocations', href: '/allocations', icon: UserCog },
    { name: 'Leaves', href: '/leaves', icon: Calendar },
  ];

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200">
        <div className="px-6 py-6 border-b border-gray-200">
          <h1 className="text-xl font-semibold text-gray-900">Autonex</h1>
          <p className="text-sm text-gray-500 mt-0.5">Resource Planning</p>
        </div>

        <nav className="p-3">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                to={item.href}
                className={`
                  flex items-center gap-3 px-3 py-2.5 mb-1 rounded-md text-sm font-medium transition-colors
                  ${isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto">
        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
