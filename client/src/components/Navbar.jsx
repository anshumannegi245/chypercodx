import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Code2, Compass, PlusSquare, LayoutDashboard, LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    if (location.pathname.startsWith('/dashboard')) {
      navigate('/');
    }
  };

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[#27272A] bg-[#09090B]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-[#10B981] transition-colors group-hover:bg-emerald-500/20">
              <Code2 className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-zinc-100">
              Chyper<span className="text-[#10B981]">Codx</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive('/')
                  ? 'bg-[#18181B] text-[#10B981] border border-[#27272A]'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-[#18181B]/60'
              }`}
            >
              <Compass className="h-4 w-4" />
              Explore
            </Link>

            <Link
              to="/workspace"
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive('/workspace')
                  ? 'bg-[#18181B] text-[#10B981] border border-[#27272A]'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-[#18181B]/60'
              }`}
            >
              <PlusSquare className="h-4 w-4" />
              New Workspace
            </Link>

            <Link
              to="/dashboard"
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive('/dashboard')
                  ? 'bg-[#18181B] text-[#10B981] border border-[#27272A]'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-[#18181B]/60'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden sm:flex items-center gap-2 rounded-md border border-[#27272A] bg-[#18181B] px-2.5 py-1 text-xs text-zinc-300">
                <User className="h-3.5 w-3.5 text-[#10B981]" />
                <span className="font-medium">{user.username}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#18181B] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="flex items-center gap-1.5 rounded-md bg-[#10B981] px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-400"
            >
              <LogIn className="h-3.5 w-3.5" />
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
