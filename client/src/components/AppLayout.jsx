// Header shown on every signed-in page: wordmark, nav, email, Log out.
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useSession } from '../auth/SessionProvider.jsx';

const navClass = ({ isActive }) =>
  `text-sm font-medium ${isActive ? 'text-indigo-600' : 'text-gray-600 hover:text-gray-900'}`;

export default function AppLayout() {
  const { user, signOut } = useSession();
  const navigate = useNavigate();

  function handleLogout() {
    signOut();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-6">
          <Link to="/search" className="font-semibold tracking-tight">
            Award<span className="text-indigo-600">Nights</span>
          </Link>
          <nav className="flex gap-4">
            <NavLink to="/search" className={navClass}>Search</NavLink>
            <NavLink to="/watchlist" className={navClass}>Watchlist</NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-4">
            <span data-testid="user-email" className="hidden sm:inline text-sm text-gray-600">{user?.email}</span>
            <button
              type="button" onClick={handleLogout} data-testid="logout-button"
              className="text-sm font-medium rounded-md border border-gray-300 px-3 py-1.5 hover:bg-gray-100"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
