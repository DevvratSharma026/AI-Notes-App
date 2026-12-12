import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { FiHome, FiFileText, FiLogOut, FiLogIn, FiChevronDown, FiCommand } from 'react-icons/fi';
import { useSelector, useDispatch } from 'react-redux';
import { clearUser } from '../redux/pasteSlice';

const NavBar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    dispatch(clearUser());
    setDropdownOpen(false);
    navigate('/login');
  };

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    }

    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dropdownOpen]);

  // User initial for crisp SaaS avatar
  const userInitial = user?.username ? user.username.charAt(0).toUpperCase() : 'U';

  return (
    <header className="fixed top-4 inset-x-0 z-50 px-4 sm:px-6 pointer-events-none">
      <nav
        aria-label="Primary Navigation"
        className="pointer-events-auto max-w-4xl mx-auto h-14 px-3 sm:px-4 rounded-2xl bg-zinc-900/80 backdrop-blur-xl border border-zinc-800/90 shadow-2xl shadow-black/50 flex items-center justify-between transition-colors"
      >
        {/* Left: Brand Logo + Primary Navigation Pills */}
        <div className="flex items-center gap-2 sm:gap-5">
          {/* Compact Workspace Brand Mark */}
          <NavLink
            to="/"
            className="flex items-center gap-2 pr-1 text-zinc-100 hover:opacity-90 transition-opacity focus:outline-none"
          >
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
              <FiCommand className="w-4 h-4" />
            </span>
            <span className="hidden sm:inline-block text-sm font-semibold tracking-tight text-zinc-100">
              AI Notes
            </span>
          </NavLink>

          <div className="h-4 w-[1px] bg-zinc-800 hidden sm:block" aria-hidden="true" />

          {/* Navigation Links */}
          <div className="flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm border border-zinc-700/80'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 border border-transparent'
                }`
              }
            >
              <FiHome className="w-4 h-4 shrink-0" />
              <span>Home</span>
            </NavLink>

            <NavLink
              to="/pastes"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm border border-zinc-700/80'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 border border-transparent'
                }`
              }
            >
              <FiFileText className="w-4 h-4 shrink-0" />
              <span>Notes</span>
            </NavLink>
          </div>
        </div>

        {/* Right: User Account Menu or Login CTA */}
        <div className="relative" ref={dropdownRef}>
          {user ? (
            <>
              <button
                type="button"
                onClick={() => setDropdownOpen((open) => !open)}
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                aria-label="User account menu"
                className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  dropdownOpen
                    ? 'bg-zinc-800 border-zinc-700 text-zinc-100'
                    : 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/70 text-zinc-300'
                }`}
              >
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-indigo-600/20 border border-indigo-500/40 text-xs font-semibold text-indigo-300">
                  {userInitial}
                </span>
                <span className="hidden md:inline-block text-xs font-medium text-zinc-200 max-w-[110px] truncate">
                  {user.username}
                </span>
                <FiChevronDown
                  className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${
                    dropdownOpen ? 'rotate-180 text-zinc-200' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2.5 w-56 rounded-xl bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 shadow-2xl shadow-black/70 z-50 saas-fade-in overflow-hidden"
                >
                  {/* Account Header */}
                  <div className="px-3.5 py-3 border-b border-zinc-800/80 bg-zinc-950/40">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                      Signed in as
                    </p>
                    <p className="text-sm font-medium text-zinc-100 truncate mt-0.5">
                      {user.username}
                    </p>
                  </div>

                  {/* Menu Items */}
                  <div className="p-1.5 space-y-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        navigate('/pastes');
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/80 transition-colors cursor-pointer"
                    >
                      <FiFileText className="w-4 h-4 text-zinc-400" />
                      <span>All Workspace Notes</span>
                    </button>

                    <div className="my-1 border-t border-zinc-800/80" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <FiLogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <NavLink
              to="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 border border-indigo-500/50 shadow-sm shadow-indigo-500/20 transition-all"
            >
              <FiLogIn className="w-4 h-4" />
              <span>Sign In</span>
            </NavLink>
          )}
        </div>
      </nav>
    </header>
  );
};

export default NavBar;