import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import { LogOut, User, Leaf, Bell, Search, Menu } from 'lucide-react';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { searchQuery, setSearchQuery } = useSearch();

  return (
    <nav className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 flex justify-between items-center sticky top-0 z-40">
      <div className="flex items-center gap-4 md:gap-8">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors"
        >
          <Menu className="h-6 w-6" />
        </button>

        <div className="flex items-center gap-2 md:hidden">
          <Leaf className="h-6 w-6 text-evergreen-600" />
          <span className="font-bold text-xl text-slate-900">Evergreen</span>
        </div>
        
        <div className="hidden md:flex items-center bg-slate-100 rounded-xl px-4 py-2 w-96 group focus-within:ring-2 focus-within:ring-evergreen-500 transition-all">
          <Search className="h-4 w-4 text-slate-400 group-focus-within:text-evergreen-600" />
          <input 
            type="text" 
            placeholder="Search tasks, engineers..." 
            className="bg-transparent border-none outline-none text-sm ml-3 w-full text-slate-700"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="relative text-slate-500 hover:text-evergreen-600 transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white">3</span>
        </button>

        <div className="h-8 w-px bg-slate-200"></div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-900">{user?.name}</p>
            <p className="text-[10px] font-bold text-evergreen-600 uppercase tracking-widest">{user?.role}</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-evergreen-100 flex items-center justify-center text-evergreen-700 font-bold border-2 border-evergreen-200 overflow-hidden">
            {user?.profileImage ? (
              <img src={user.profileImage} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              user?.name?.charAt(0)
            )}
          </div>
          <button
            onClick={logout}
            className="ml-2 p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
            title="Logout"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
