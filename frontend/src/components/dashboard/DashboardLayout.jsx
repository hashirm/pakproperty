'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  Building2,
  PlusCircle,
  MessageSquare,
  Heart,
  User,
  ShieldCheck,
  LogOut,
  ChevronRight,
  ExternalLink,
  Briefcase,
  Search,
  Lock,
} from 'lucide-react';

export const DashboardLayout = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout, unreadInquiriesCount } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const isAgent = user?.role === 'agent';
  const isAdmin = user?.role === 'admin';

  const navItems = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { label: isAgent ? 'Agency Listings' : 'My Listings', href: '/dashboard/my-properties', icon: Building2 },
    { label: 'Inquiries Inbox', href: '/dashboard/inquiries', icon: MessageSquare },
    { label: 'Saved Favorites', href: '/dashboard/favorites', icon: Heart },
    { label: 'Profile & Security', href: '/dashboard/profile', icon: User },
  ];

  const roleBadgeLabel =
    user?.role === 'agent'
      ? 'Agent Pro Portal'
      : user?.role === 'seller'
      ? 'Property Seller'
      : user?.role === 'admin'
      ? 'Administrator'
      : 'Buyer & Renter';

  if (!isLoading && !user) {
    return (
      <div className="max-w-lg mx-auto my-20 px-4 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-black text-slate-900">Sign In to Access Your Portal</h2>
          <p className="text-xs text-slate-500">
            Manage your property listings, view customer inquiries, and access saved favorites.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Mobile Quick Nav Strip */}
      <div className="lg:hidden mb-5 flex items-center gap-2 overflow-x-auto pb-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition shrink-0 ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <Link
          href="/submit-property"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap bg-slate-900 text-white shrink-0"
        >
          <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
          <span>Post Property</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Desktop Profolio-style Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-5 sticky top-24">
            {/* User / Agent Identity Header */}
            <div className="pb-5 border-b border-slate-100 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black text-lg flex items-center justify-center shrink-0 overflow-hidden shadow-md">
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user?.name?.charAt(0) || 'U'
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-slate-900 text-sm truncate">{user?.name}</h3>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                  <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3 h-3" />
                    {roleBadgeLabel}
                  </span>
                </div>
              </div>

              {/* Agent Public Agency Card */}
              {isAgent && user?.agent && (
                <div className="p-3 rounded-2xl bg-slate-900 text-white space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                    <Briefcase className="w-3 h-3" />
                    <span>Verified Agency</span>
                  </div>
                  <p className="text-xs font-bold truncate">{user.agent.agencyName}</p>
                  <Link
                    href={`/agents/${user.agent._id}`}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-emerald-400 transition"
                  >
                    <span>View Public Profile</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              )}
            </div>

            {/* Primary CTA Button */}
            <Link
              href="/submit-property"
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-2xl shadow-md shadow-emerald-600/20 transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post New Property</span>
            </Link>

            {/* Navigation Links */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {item.href === '/dashboard/inquiries' && unreadInquiriesCount > 0 && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center">
                          {unreadInquiriesCount > 99 ? '99+' : unreadInquiriesCount}
                        </span>
                      )}
                      {isActive && <ChevronRight className="w-3.5 h-3.5 text-emerald-600" />}
                    </div>
                  </Link>
                );
              })}

              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition mt-3"
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>Admin Console</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </nav>

            {/* Footer Shortcuts */}
            <div className="pt-4 border-t border-slate-100 space-y-1">
              <Link
                href="/properties-for-sale"
                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-emerald-700 hover:bg-slate-50 rounded-xl transition"
              >
                <Search className="w-4 h-4" />
                <span>Browse Marketplace</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 min-w-0">{children}</main>
      </div>
    </div>
  );
};
