'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import {
  Building2,
  Clock,
  MessageSquare,
  Heart,
  PlusCircle,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Eye,
  MapPin,
  Phone,
  MessageCircle,
  Search,
  Briefcase,
  UserCheck,
  Sparkles,
} from 'lucide-react';

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const [propertiesCount, setPropertiesCount] = useState({ all: 0, approved: 0, pending: 0, rejected: 0 });
  const [recentProperties, setRecentProperties] = useState([]);
  const [receivedInquiries, setReceivedInquiries] = useState([]);
  const [sentInquiriesCount, setSentInquiriesCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        const [propsRes, inqRes, favRes] = await Promise.all([
          api.user.getMyProperties(),
          api.inquiries.getMyInquiries(),
          api.favorites.getAll(),
        ]);

        if (propsRes.success) {
          if (propsRes.counts) setPropertiesCount(propsRes.counts);
          if (propsRes.data) setRecentProperties(propsRes.data.slice(0, 4));
        }
        if (inqRes.success && inqRes.data) {
          setReceivedInquiries((inqRes.data.received || []).slice(0, 5));
          setSentInquiriesCount((inqRes.data.sent || []).length);
        }
        if (favRes.success && favRes.data) {
          setFavoritesCount(favRes.data.length);
        }
      } catch (err) {
        console.error('Error fetching dashboard summary:', err);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const isAgent = user?.role === 'agent';
  const isBuyer = user?.role === 'buyer';
  const totalViews = recentProperties.reduce((acc, p) => acc + (p.views || 0), 0);
  const totalListings = Math.max(propertiesCount.all, 1);
  const approvedPct = Math.round((propertiesCount.approved / totalListings) * 100);
  const pendingPct = Math.round((propertiesCount.pending / totalListings) * 100);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Profolio-style Command Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-lg">
          <div className="absolute -right-16 -top-16 w-64 h-64 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 rounded-full uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {isAgent
                    ? 'Agent Profolio Workspace'
                    : isBuyer
                    ? 'Buyer & Renter Hub'
                    : 'Seller Management Portal'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Assalam-o-Alaikum, {user?.name || 'User'}!
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                {isAgent
                  ? `Manage ${user?.agent?.agencyName || 'your agency'} inventory, monitor buyer leads, and grow your presence on LandMarkPK.`
                  : isBuyer
                  ? 'Track your saved properties, sent inquiries, or post a property anytime on LandMarkPK.'
                  : 'Monitor your active property listings, approval status, and direct buyer inquiries in real time.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/submit-property"
                className="flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post New Property</span>
              </Link>
              {isAgent && user?.agent?._id ? (
                <Link
                  href={`/agents/${user.agent._id}`}
                  className="flex items-center gap-2 px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/15 transition"
                >
                  <Briefcase className="w-4 h-4 text-emerald-400" />
                  <span>Agency Profile</span>
                </Link>
              ) : (
                <Link
                  href="/properties-for-sale"
                  className="flex items-center gap-2 px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/15 transition"
                >
                  <Search className="w-4 h-4 text-emerald-400" />
                  <span>Explore Homes</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Interactive KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/dashboard/my-properties"
            className="group bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-300 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase text-slate-400">Active &amp; Live</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900">{propertiesCount.approved}</p>
            <p className="text-[11px] text-emerald-700 font-semibold mt-1">
              {totalViews} total listing views
            </p>
          </Link>

          <Link
            href="/dashboard/my-properties"
            className="group bg-white rounded-2xl p-5 border border-slate-200 hover:border-amber-300 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase text-slate-400">Pending Review</span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900">{propertiesCount.pending}</p>
            <p className="text-[11px] text-amber-700 font-semibold mt-1">
              {propertiesCount.rejected} rejected
            </p>
          </Link>

          <Link
            href="/dashboard/inquiries"
            className="group bg-white rounded-2xl p-5 border border-slate-200 hover:border-blue-300 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase text-slate-400">Leads / Inquiries</span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900">
              {isBuyer ? sentInquiriesCount : receivedInquiries.length}
            </p>
            <p className="text-[11px] text-blue-700 font-semibold mt-1">
              {isBuyer ? 'Sent to sellers' : `${sentInquiriesCount} sent by you`}
            </p>
          </Link>

          <Link
            href="/dashboard/favorites"
            className="group bg-white rounded-2xl p-5 border border-slate-200 hover:border-rose-300 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase text-slate-400">Saved Favorites</span>
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                <Heart className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900">{favoritesCount}</p>
            <p className="text-[11px] text-rose-600 font-semibold mt-1">Shortlisted homes</p>
          </Link>
        </div>

        {/* Listing Pipeline Health Bar (when user has listings) */}
        {propertiesCount.all > 0 && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-black text-slate-900">Listing Pipeline Health</h2>
                <p className="text-xs text-slate-500">
                  {propertiesCount.approved} of {propertiesCount.all} properties live on LandMarkPK search
                </p>
              </div>
              <Link
                href="/dashboard/my-properties"
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
              >
                <span>Manage All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
              <div
                style={{ width: `${approvedPct}%` }}
                className="bg-emerald-500 h-full transition-all duration-500"
              />
              <div
                style={{ width: `${pendingPct}%` }}
                className="bg-amber-400 h-full transition-all duration-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Live ({propertiesCount.approved})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                Pending Moderation ({propertiesCount.pending})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                Rejected ({propertiesCount.rejected})
              </span>
            </div>
          </div>
        )}

        {/* Two-Column Workspace: Recent Listings + Customer Leads */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Recent Property Listings */}
          <div className="xl:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  {isAgent ? 'Latest Agency Listings' : 'My Recent Listings'}
                </h2>
                <p className="text-xs text-slate-500">Status &amp; views overview</p>
              </div>
              <Link
                href="/dashboard/my-properties"
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-12 text-emerald-600">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : recentProperties.length === 0 ? (
              <div className="text-center py-10 space-y-3 my-auto">
                <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No properties posted yet</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Publish your house, plot, or apartment for free and connect with verified buyers across Pakistan.
                </p>
                <Link
                  href="/submit-property"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Post First Listing</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentProperties.map((prop) => (
                  <div
                    key={prop._id}
                    className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-100 flex items-center gap-3 transition"
                  >
                    <div className="w-16 h-14 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                      <img
                        src={prop.featuredImage || prop.images?.[0]?.url}
                        alt={prop.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            prop.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : prop.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {prop.status}
                        </span>
                        <span className="text-xs font-black text-emerald-700">{prop.displayPrice}</span>
                      </div>
                      <p className="text-xs font-bold text-slate-900 truncate">{prop.title}</p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3" />
                          {prop.location?.city}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {prop.views || 0}
                        </span>
                      </div>
                    </div>
                    {prop.status === 'approved' && (
                      <Link
                        href={`/property/${prop._id}`}
                        className="px-2.5 py-1.5 bg-white hover:bg-emerald-600 hover:text-white text-slate-700 border border-slate-200 rounded-lg text-[11px] font-bold transition shrink-0"
                      >
                        View
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Customer Inquiries / Leads */}
          <div className="xl:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-black text-slate-900">Recent Buyer Leads</h2>
                <p className="text-xs text-slate-500">Respond quickly via Call or WhatsApp</p>
              </div>
              <Link
                href="/dashboard/inquiries"
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
              >
                <span>Inbox</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-12 text-emerald-600">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : receivedInquiries.length === 0 ? (
              <div className="text-center py-10 space-y-2 my-auto">
                <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No leads received yet</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Direct buyer &amp; tenant inquiries on your active listings will appear here with 1-click WhatsApp reply.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {receivedInquiries.map((inq) => (
                  <div
                    key={inq._id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{inq.senderName}</p>
                        <p className="text-[11px] font-semibold text-emerald-700 truncate">
                          {inq.property?.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {inq.senderPhone && (
                          <a
                            href={`tel:${inq.senderPhone}`}
                            className="p-2 rounded-lg bg-white hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200 transition"
                            title="Call Lead"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {inq.senderPhone && (
                          <a
                            href={`https://wa.me/${inq.senderPhone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-lg transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 italic">&ldquo;{inq.message}&rdquo;</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Profile Completeness Tip */}
        {!user?.phone && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-amber-900">Complete your contact details</p>
                <p className="text-[11px] text-amber-800">
                  Add your phone &amp; WhatsApp number in Profile Settings so buyers and agents can reach you directly.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/profile"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition shrink-0"
            >
              Update Profile
            </Link>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
