import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BedDouble,
  CalendarCheck,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Music,
  Plus,
  Search,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  LiveDiningItem,
  LiveNightlifeEvent,
  LiveRoomTier,
  LiveVenueSettings,
} from '../../hooks/useVenueCatalog';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { AdminLoginGate } from './AdminLoginGate';
import { OwnerHandoverPanel } from './OwnerHandoverPanel';

type AdminTab =
  | 'overview'
  | 'reservations'
  | 'dining'
  | 'nightlife'
  | 'rooms'
  | 'handover';

type ReservationStatus = 'pending' | 'confirmed' | 'seated_or_checked_in' | 'cancelled';

interface ReservationRecord {
  id: string;
  referenceCode: string;
  kind: 'table' | 'room';
  fullName: string;
  phone: string;
  checkInDate: string;
  checkOutDate?: string;
  arrivalTime?: string;
  guests: string;
  subject: string;
  notes?: string;
  status: ReservationStatus;
}

interface AdminPortalProps {
  settings: LiveVenueSettings;
  diningItems: LiveDiningItem[];
  nightlifeEvents: LiveNightlifeEvent[];
  roomTiers: LiveRoomTier[];
  isDatabaseInitialized: boolean;
  onInitializeDatabase: (adminEmail: string) => Promise<void>;
  onRefreshCatalog: () => Promise<void>;
  onSwitchToPublic: () => void;
}

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'reservations', label: 'Reservations', icon: CalendarCheck },
  { id: 'dining', label: 'Dining & Grill', icon: UtensilsCrossed },
  { id: 'nightlife', label: 'Skybar & Nights', icon: Music },
  { id: 'rooms', label: 'Rooms & Venue Info', icon: BedDouble },
  { id: 'handover', label: 'Owner Handover', icon: KeyRound },
];

export function AdminPortal({
  settings,
  diningItems,
  nightlifeEvents,
  roomTiers,
  isDatabaseInitialized,
  onInitializeDatabase,
  onRefreshCatalog,
  onSwitchToPublic,
}: AdminPortalProps) {
  const { authReady, user, isAuthorizedAdmin, adminRole, signOutUser } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Live Reservations state
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [loadingReservations, setLoadingReservations] = useState(true);
  const [resFilter, setResFilter] = useState<'all' | ReservationStatus>('all');
  const [resSearch, setResSearch] = useState('');

  // Initialization & feedback
  const [initializingDb, setInitializingDb] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // New Dining item form
  const [newDishName, setNewDishName] = useState('');
  const [newDishCategory, setNewDishCategory] = useState<'choma' | 'kitchen' | 'drinks'>('choma');
  const [newDishDesc, setNewDishDesc] = useState('');
  const [newDishNote, setNewDishNote] = useState('');
  const [newDishPrice, setNewDishPrice] = useState('');

  // New Nightlife event form
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventTag, setNewEventTag] = useState<'rhumba' | 'dj' | 'sports'>('rhumba');
  const [newEventCadence, setNewEventCadence] = useState('');
  const [newEventSpace, setNewEventSpace] = useState('');
  const [newEventDesc, setNewEventDesc] = useState('');

  // Venue Settings editable draft
  const [venueDraft, setVenueDraft] = useState<LiveVenueSettings>(settings);
  const [roomDrafts, setRoomDrafts] = useState<Record<string, { rate: string; available: string; desc: string }>>({});

  useEffect(() => {
    setVenueDraft(settings);
  }, [settings]);

  useEffect(() => {
    const mapped: Record<string, { rate: string; available: string; desc: string }> = {};
    for (const r of roomTiers) {
      mapped[r.id] = {
        rate: String(r.nightlyRateKes),
        available: String(r.availableRooms),
        desc: r.description,
      };
    }
    setRoomDrafts(mapped);
  }, [roomTiers]);

  // Live listener for Reservations strictly gated on Auth + Admin role
  useEffect(() => {
    if (!authReady || !user || !isAuthorizedAdmin) {
      setLoadingReservations(false);
      return;
    }

    setLoadingReservations(true);
    const q = query(
      collection(db, 'reservations'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list: ReservationRecord[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            referenceCode: String(d.referenceCode || ''),
            kind: d.kind === 'room' ? 'room' : 'table',
            fullName: String(d.fullName || ''),
            phone: String(d.phone || ''),
            checkInDate: String(d.checkInDate || ''),
            checkOutDate: d.checkOutDate ? String(d.checkOutDate) : undefined,
            arrivalTime: d.arrivalTime ? String(d.arrivalTime) : undefined,
            guests: String(d.guests || ''),
            subject: String(d.subject || ''),
            notes: d.notes ? String(d.notes) : undefined,
            status: (d.status as ReservationStatus) || 'pending',
          };
        });
        setReservations(list);
        setLoadingReservations(false);
      },
      (error) => {
        setLoadingReservations(false);
        handleFirestoreError(error, OperationType.LIST, 'reservations');
      }
    );

    return unsubscribe;
  }, [authReady, user, isAuthorizedAdmin]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const ensureInitialized = async () => {
    if (!isDatabaseInitialized && user?.email) {
      await onInitializeDatabase(user.email);
    }
  };

  const handleInitClick = async () => {
    if (!user?.email) return;
    setInitializingDb(true);
    try {
      await onInitializeDatabase(user.email);
      showToast('Live website content published to database.');
    } finally {
      setInitializingDb(false);
    }
  };

  const handleReservationStatus = async (id: string, nextStatus: ReservationStatus) => {
    try {
      await updateDoc(doc(db, 'reservations', id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      showToast(`Reservation updated to ${nextStatus.replace(/_/g, ' ')}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reservations/${id}`);
    }
  };

  const handleDeleteReservation = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reservations', id));
      showToast('Reservation removed.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reservations/${id}`);
    }
  };

  const handleAddDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDishName.trim() || !newDishDesc.trim()) return;
    await ensureInitialized();
    const id = `dish-${Date.now()}`;
    const labelMap = {
      choma: 'Nyama Choma Grill',
      kitchen: 'Kitchen & Platters',
      drinks: 'Drinks & Happy Hour',
    };
    const now = serverTimestamp();
    const parsedPrice = Number(newDishPrice);
    const payload: Record<string, unknown> = {
      name: newDishName.trim(),
      category: newDishCategory,
      categoryLabel: labelMap[newDishCategory],
      description: newDishDesc.trim(),
      servingNote: newDishNote.trim() || 'Prepared Fresh',
      available: true,
      createdAt: now,
      updatedAt: now,
    };
    if (!Number.isNaN(parsedPrice) && parsedPrice > 0) {
      payload.priceKes = parsedPrice;
    }

    try {
      await setDoc(doc(db, 'diningItems', id), payload);
      setNewDishName('');
      setNewDishDesc('');
      setNewDishNote('');
      setNewDishPrice('');
      await onRefreshCatalog();
      showToast('Dining item added to live menu.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `diningItems/${id}`);
    }
  };

  const handleToggleDish = async (item: LiveDiningItem) => {
    await ensureInitialized();
    try {
      await updateDoc(doc(db, 'diningItems', item.id), {
        available: !item.available,
        updatedAt: serverTimestamp(),
      });
      await onRefreshCatalog();
      showToast(`${item.name} marked ${!item.available ? 'available' : 'unavailable'}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `diningItems/${item.id}`);
    }
  };

  const handleDeleteDish = async (id: string) => {
    await ensureInitialized();
    try {
      await deleteDoc(doc(db, 'diningItems', id));
      await onRefreshCatalog();
      showToast('Dining item deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `diningItems/${id}`);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim() || !newEventDesc.trim()) return;
    await ensureInitialized();
    const id = `event-${Date.now()}`;
    const labelMap = {
      rhumba: 'Rhumba & Live',
      dj: 'DJ & Themed',
      sports: 'Matchday Screens',
    };
    const now = serverTimestamp();
    try {
      await setDoc(doc(db, 'nightlifeEvents', id), {
        title: newEventTitle.trim(),
        tag: newEventTag,
        tagLabel: labelMap[newEventTag],
        cadence: newEventCadence.trim() || 'Weekly Schedule',
        space: newEventSpace.trim() || '3rd Floor Skybar',
        description: newEventDesc.trim(),
        active: true,
        createdAt: now,
        updatedAt: now,
      });
      setNewEventTitle('');
      setNewEventCadence('');
      setNewEventSpace('');
      setNewEventDesc('');
      await onRefreshCatalog();
      showToast('Nightlife event published.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `nightlifeEvents/${id}`);
    }
  };

  const handleToggleEvent = async (ev: LiveNightlifeEvent) => {
    await ensureInitialized();
    try {
      await updateDoc(doc(db, 'nightlifeEvents', ev.id), {
        active: !ev.active,
        updatedAt: serverTimestamp(),
      });
      await onRefreshCatalog();
      showToast(`${ev.title} ${!ev.active ? 'activated' : 'paused'}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `nightlifeEvents/${ev.id}`);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    await ensureInitialized();
    try {
      await deleteDoc(doc(db, 'nightlifeEvents', id));
      await onRefreshCatalog();
      showToast('Event removed.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `nightlifeEvents/${id}`);
    }
  };

  const handleSaveRoom = async (room: LiveRoomTier) => {
    await ensureInitialized();
    const draft = roomDrafts[room.id];
    if (!draft) return;
    const rate = Math.max(0, Number(draft.rate) || 0);
    const availableRooms = Math.max(0, Number(draft.available) || 0);
    try {
      await updateDoc(doc(db, 'roomTiers', room.id), {
        nightlyRateKes: rate,
        availableRooms,
        description: draft.desc.trim() || room.description,
        updatedAt: serverTimestamp(),
      });
      await onRefreshCatalog();
      showToast(`${room.name} rate & availability saved.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `roomTiers/${room.id}`);
    }
  };

  const handleSaveVenueSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    await ensureInitialized();
    try {
      await setDoc(doc(db, 'venueSettings', 'main'), {
        ...venueDraft,
        updatedBy: user.email,
        updatedAt: serverTimestamp(),
      });
      await onRefreshCatalog();
      showToast('Public website details updated.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'venueSettings/main');
    }
  };

  const filteredReservations = useMemo(() => {
    return reservations.filter((r) => {
      if (resFilter !== 'all' && r.status !== resFilter) return false;
      if (resSearch.trim()) {
        const q = resSearch.toLowerCase();
        return (
          r.fullName.toLowerCase().includes(q) ||
          r.phone.toLowerCase().includes(q) ||
          r.referenceCode.toLowerCase().includes(q) ||
          r.subject.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [reservations, resFilter, resSearch]);

  if (!authReady || !user || !isAuthorizedAdmin) {
    return <AdminLoginGate onBackToSite={onSwitchToPublic} />;
  }

  const pendingCount = reservations.filter((r) => r.status === 'pending').length;
  const currentTabMeta = SIDEBAR_ITEMS.find((t) => t.id === activeTab) ?? SIDEBAR_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-white lg:flex">
        <div>
          <div className="border-b border-slate-200 px-6 py-5">
            <p className="font-display text-lg font-semibold text-slate-900">Red Square Villas</p>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              Admin Control · {adminRole === 'owner' ? 'Owner' : 'Manager'}
            </p>
          </div>

          <nav aria-label="Admin Sections" className="space-y-1 p-3">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex min-h-[42px] w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#991B1B] text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'reservations' && pendingCount > 0 && (
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        active ? 'text-white' : 'text-[#991B1B]'
                      }`}
                    >
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 p-4">
          <p className="truncate text-xs font-medium text-slate-700">{user.email}</p>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col justify-between bg-white">
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <span className="font-display text-lg font-semibold">Admin Control</span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close admin menu"
                  className="p-1 text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="space-y-1 p-3">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
                        active ? 'bg-[#991B1B] text-white' : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="border-t border-slate-200 p-4">
              <p className="truncate text-xs text-slate-600">{user.email}</p>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="mt-2 text-xs font-medium text-red-700"
              >
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Admin Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract for SaaS Dashboard */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin navigation"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 truncate text-sm">
              <span className="hidden text-slate-500 sm:inline">Red Square Villas</span>
              <span className="hidden text-slate-400 sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">{currentTabMeta.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onSwitchToPublic}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <span>View Public Website</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8">
          {toastMsg && (
            <div
              role="status"
              className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
            >
              {toastMsg}
            </div>
          )}

          {!isDatabaseInitialized && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 p-5">
              <div>
                <p className="text-sm font-semibold text-amber-950">
                  Initialize Live Database Content
                </p>
                <p className="mt-0.5 text-xs text-amber-800">
                  Your public website is showing default Red Square Villas details. Publish them to
                  Firestore once so you can customize menus, events, rooms, and ownership live.
                </p>
              </div>
              <button
                type="button"
                disabled={initializingDb}
                onClick={() => void handleInitClick()}
                className="rounded-lg bg-[#991B1B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7F1D1D] whitespace-nowrap shrink-0"
              >
                {initializingDb ? 'Publishing...' : 'Publish Initial Content'}
              </button>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl font-semibold text-slate-900">
                  Red Square Villas Control Center
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Manage incoming table and room bookings, update live website offerings, or hand
                  over ownership to the venue director.
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <dt className="text-xs font-medium text-slate-500">Pending Bookings</dt>
                  <dd className="mt-2 font-display text-3xl font-semibold tabular-nums text-slate-900">
                    {pendingCount}
                  </dd>
                  <p className="mt-1 text-xs text-slate-500">
                    {reservations.length} total guest inquiries
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <dt className="text-xs font-medium text-slate-500">Menu Offerings</dt>
                  <dd className="mt-2 font-display text-3xl font-semibold tabular-nums text-slate-900">
                    {diningItems.filter((i) => i.available).length}
                  </dd>
                  <p className="mt-1 text-xs text-slate-500">
                    {diningItems.length} total items configured
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <dt className="text-xs font-medium text-slate-500">Active Nights</dt>
                  <dd className="mt-2 font-display text-3xl font-semibold tabular-nums text-slate-900">
                    {nightlifeEvents.filter((e) => e.active).length}
                  </dd>
                  <p className="mt-1 text-xs text-slate-500">3rd Floor Skybar &amp; Lounges</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <dt className="text-xs font-medium text-slate-500">Primary Owner</dt>
                  <dd className="mt-2 truncate text-sm font-semibold text-slate-900">
                    {settings.primaryOwnerEmail}
                  </dd>
                  <button
                    type="button"
                    onClick={() => setActiveTab('handover')}
                    className="mt-2 text-xs font-semibold text-[#991B1B] hover:underline"
                  >
                    Hand Over / Manage Access
                  </button>
                </div>
              </dl>

              {/* Recent Reservations Snapshot */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Recent Guest Reservations
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reservations')}
                    className="text-xs font-semibold text-[#991B1B] hover:underline"
                  >
                    Manage All
                  </button>
                </div>
                {loadingReservations ? (
                  <p className="p-6 text-sm text-slate-500">Loading reservations...</p>
                ) : reservations.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm font-medium text-slate-700">
                      No online reservations submitted yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Requests submitted from the guest website will appear here in real time.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <tr>
                          <th className="px-6 py-3">Ref</th>
                          <th className="px-6 py-3">Guest</th>
                          <th className="px-6 py-3">Type</th>
                          <th className="px-6 py-3">Date</th>
                          <th className="px-6 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {reservations.slice(0, 5).map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50">
                            <td className="px-6 py-3 font-mono text-xs text-slate-700">
                              {r.referenceCode}
                            </td>
                            <td className="px-6 py-3 font-medium text-slate-900">
                              {r.fullName} · <span className="tabular-nums text-slate-500">{r.phone}</span>
                            </td>
                            <td className="px-6 py-3 capitalize text-slate-700">{r.kind}</td>
                            <td className="px-6 py-3 tabular-nums text-slate-700">
                              {r.checkInDate}
                            </td>
                            <td className="px-6 py-3 text-xs font-semibold capitalize text-slate-800">
                              {r.status.replace(/_/g, ' ')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* RESERVATIONS TAB */}
          {activeTab === 'reservations' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-semibold text-slate-900">
                    Guest Reservations &amp; Inquiries
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Confirm tables, VIP lounge bookings, and room check-ins.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={resSearch}
                      onChange={(e) => setResSearch(e.target.value)}
                      placeholder="Search guest or phone..."
                      className="rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-[#991B1B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'pending', label: 'Pending' },
                    { id: 'confirmed', label: 'Confirmed' },
                    { id: 'seated_or_checked_in', label: 'Seated / Checked In' },
                    { id: 'cancelled', label: 'Cancelled' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setResFilter(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                      resFilter === tab.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                {loadingReservations ? (
                  <p className="p-6 text-sm text-slate-500">Loading reservations...</p>
                ) : filteredReservations.length === 0 ? (
                  <p className="p-8 text-center text-sm text-slate-500">
                    No reservations match your filter.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <tr>
                          <th className="px-5 py-3">Ref</th>
                          <th className="px-5 py-3">Guest &amp; Phone</th>
                          <th className="px-5 py-3">Request</th>
                          <th className="px-5 py-3">Date &amp; Guests</th>
                          <th className="px-5 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredReservations.map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50">
                            <td className="px-5 py-3.5 font-mono text-xs text-slate-700">
                              {r.referenceCode}
                            </td>
                            <td className="px-5 py-3.5">
                              <p className="font-semibold text-slate-900">{r.fullName}</p>
                              <a
                                href={`tel:${r.phone}`}
                                className="text-xs tabular-nums text-[#991B1B] hover:underline"
                              >
                                {r.phone}
                              </a>
                            </td>
                            <td className="px-5 py-3.5">
                              <p className="font-medium text-slate-900">{r.subject}</p>
                              {r.notes && (
                                <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">
                                  {r.notes}
                                </p>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-xs tabular-nums text-slate-700">
                              <p>{r.checkInDate}{r.checkOutDate ? ` → ${r.checkOutDate}` : ''}</p>
                              <p className="text-slate-500">
                                {r.guests} guest(s){r.arrivalTime ? ` · ${r.arrivalTime}` : ''}
                              </p>
                            </td>
                            <td className="px-5 py-3.5">
                              <select
                                aria-label={`Status for ${r.fullName}`}
                                value={r.status}
                                onChange={(e) =>
                                  void handleReservationStatus(
                                    r.id,
                                    e.target.value as ReservationStatus
                                  )
                                }
                                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                              >
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="seated_or_checked_in">Seated / Checked In</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => void handleDeleteReservation(r.id)}
                                aria-label={`Delete reservation ${r.referenceCode}`}
                                className="inline-flex items-center rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* DINING & GRILL TAB */}
          {activeTab === 'dining' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl font-semibold text-slate-900">
                  Dining &amp; Grill Menu Control
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Add dishes, set KES prices, or toggle availability on the public dining menu.
                </p>
              </div>

              <form
                onSubmit={handleAddDish}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <h2 className="text-base font-semibold text-slate-900">Add Menu Item</h2>
                <div className="grid gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <label htmlFor="dish-name" className="block text-xs font-semibold text-slate-700">
                      Item Name
                    </label>
                    <input
                      id="dish-name"
                      type="text"
                      required
                      value={newDishName}
                      onChange={(e) => setNewDishName(e.target.value)}
                      placeholder="e.g. 1kg Mbuzi Choma Platter"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="dish-cat" className="block text-xs font-semibold text-slate-700">
                      Category
                    </label>
                    <select
                      id="dish-cat"
                      value={newDishCategory}
                      onChange={(e) =>
                        setNewDishCategory(e.target.value as 'choma' | 'kitchen' | 'drinks')
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="choma">Nyama Choma Grill</option>
                      <option value="kitchen">Kitchen &amp; Platters</option>
                      <option value="drinks">Drinks &amp; Happy Hour</option>
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="dish-note" className="block text-xs font-semibold text-slate-700">
                      Serving Note
                    </label>
                    <input
                      id="dish-note"
                      type="text"
                      value={newDishNote}
                      onChange={(e) => setNewDishNote(e.target.value)}
                      placeholder="e.g. With Ugali & Kachumbari"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="dish-price" className="block text-xs font-semibold text-slate-700">
                      Price (KES)
                    </label>
                    <input
                      id="dish-price"
                      type="number"
                      min="0"
                      value={newDishPrice}
                      onChange={(e) => setNewDishPrice(e.target.value)}
                      placeholder="1400"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="dish-desc" className="block text-xs font-semibold text-slate-700">
                    Description
                  </label>
                  <input
                    id="dish-desc"
                    type="text"
                    required
                    value={newDishDesc}
                    onChange={(e) => setNewDishDesc(e.target.value)}
                    placeholder="Slow-roasted over hardwood charcoal..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#991B1B] px-4 py-2 text-sm font-medium text-white hover:bg-[#7F1D1D]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add to Live Menu</span>
                </button>
              </form>

              <div className="grid gap-4 md:grid-cols-2">
                {diningItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#991B1B]">
                          {item.categoryLabel}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            item.available ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {item.available ? 'Available' : 'Hidden / Sold Out'}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                        {item.name}
                        {typeof item.priceKes === 'number' && (
                          <span className="ml-2 font-sans text-sm font-semibold tabular-nums text-slate-600">
                            · KES {item.priceKes.toLocaleString()}
                          </span>
                        )}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600">{item.description}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => void handleToggleDish(item)}
                        className="text-xs font-semibold text-slate-700 hover:text-slate-900 hover:underline"
                      >
                        {item.available ? 'Mark Sold Out' : 'Mark Available'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteDish(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NIGHTLIFE TAB */}
          {activeTab === 'nightlife' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl font-semibold text-slate-900">
                  Skybar &amp; Nightlife Programming
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Publish Rhumba nights, themed DJ lineups, or live football watch parties.
                </p>
              </div>

              <form
                onSubmit={handleAddEvent}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <h2 className="text-base font-semibold text-slate-900">Add Nightlife Event</h2>
                <div className="grid gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <label htmlFor="ev-title" className="block text-xs font-semibold text-slate-700">
                      Event Title
                    </label>
                    <input
                      id="ev-title"
                      type="text"
                      required
                      value={newEventTitle}
                      onChange={(e) => setNewEventTitle(e.target.value)}
                      placeholder="e.g. Sunday Rhumba Rooftop Live"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="ev-tag" className="block text-xs font-semibold text-slate-700">
                      Vibe Type
                    </label>
                    <select
                      id="ev-tag"
                      value={newEventTag}
                      onChange={(e) =>
                        setNewEventTag(e.target.value as 'rhumba' | 'dj' | 'sports')
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="rhumba">Rhumba &amp; Live</option>
                      <option value="dj">DJ &amp; Themed</option>
                      <option value="sports">Matchday Screens</option>
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="ev-cadence" className="block text-xs font-semibold text-slate-700">
                      Schedule / Time
                    </label>
                    <input
                      id="ev-cadence"
                      type="text"
                      value={newEventCadence}
                      onChange={(e) => setNewEventCadence(e.target.value)}
                      placeholder="e.g. Every Friday · 20:00"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="ev-space" className="block text-xs font-semibold text-slate-700">
                      Space / Floor
                    </label>
                    <input
                      id="ev-space"
                      type="text"
                      value={newEventSpace}
                      onChange={(e) => setNewEventSpace(e.target.value)}
                      placeholder="e.g. 3rd Floor Skybar"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="ev-desc" className="block text-xs font-semibold text-slate-700">
                    Description
                  </label>
                  <input
                    id="ev-desc"
                    type="text"
                    required
                    value={newEventDesc}
                    onChange={(e) => setNewEventDesc(e.target.value)}
                    placeholder="Details on DJs, match screening, or VIP booth packages..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#991B1B] px-4 py-2 text-sm font-medium text-white hover:bg-[#7F1D1D]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Publish Event</span>
                </button>
              </form>

              <div className="grid gap-4 md:grid-cols-2">
                {nightlifeEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#991B1B]">
                          {ev.tagLabel} · {ev.cadence}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            ev.active ? 'text-emerald-700' : 'text-slate-500'
                          }`}
                        >
                          {ev.active ? 'Live on Site' : 'Paused'}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                        {ev.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">{ev.space}</p>
                      <p className="mt-2 text-sm text-slate-600">{ev.description}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => void handleToggleEvent(ev)}
                        className="text-xs font-semibold text-slate-700 hover:underline"
                      >
                        {ev.active ? 'Pause Event' : 'Activate Event'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteEvent(ev.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ROOMS & VENUE SETTINGS TAB */}
          {activeTab === 'rooms' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl font-semibold text-slate-900">
                  Room Rates &amp; Public Venue Details
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Update nightly KES room rates, available room counts, and Red Square Villas
                  contact information.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {roomTiers.map((room) => {
                  const draft = roomDrafts[room.id] || {
                    rate: String(room.nightlyRateKes),
                    available: String(room.availableRooms),
                    desc: room.description,
                  };
                  return (
                    <div
                      key={room.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                    >
                      <div className="space-y-3">
                        <h2 className="font-display text-lg font-semibold text-slate-900">
                          {room.name}
                        </h2>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-600">
                              Nightly Rate (KES)
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={draft.rate}
                              onChange={(e) =>
                                setRoomDrafts((prev) => ({
                                  ...prev,
                                  [room.id]: { ...draft, rate: e.target.value },
                                }))
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-600">
                              Rooms Open
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={draft.available}
                              onChange={(e) =>
                                setRoomDrafts((prev) => ({
                                  ...prev,
                                  [room.id]: { ...draft, available: e.target.value },
                                }))
                              }
                              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm tabular-nums"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600">
                            Description
                          </label>
                          <textarea
                            rows={3}
                            value={draft.desc}
                            onChange={(e) =>
                              setRoomDrafts((prev) => ({
                                ...prev,
                                [room.id]: { ...draft, desc: e.target.value },
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleSaveRoom(room)}
                        className="mt-4 w-full rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Save Room Update
                      </button>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSaveVenueSettings}
                className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
              >
                <h2 className="text-base font-semibold text-slate-900">
                  Venue Contact &amp; Hero Copy
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Hero Headline
                    </label>
                    <input
                      type="text"
                      value={venueDraft.heroTitle}
                      onChange={(e) =>
                        setVenueDraft((prev) => ({ ...prev, heroTitle: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Operating Hours Summary
                    </label>
                    <input
                      type="text"
                      value={venueDraft.hoursSummary}
                      onChange={(e) =>
                        setVenueDraft((prev) => ({ ...prev, hoursSummary: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Primary Phone
                    </label>
                    <input
                      type="text"
                      value={venueDraft.primaryPhoneDisplay}
                      onChange={(e) =>
                        setVenueDraft((prev) => ({ ...prev, primaryPhoneDisplay: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Secondary Phone
                    </label>
                    <input
                      type="text"
                      value={venueDraft.secondaryPhoneDisplay}
                      onChange={(e) =>
                        setVenueDraft((prev) => ({
                          ...prev,
                          secondaryPhoneDisplay: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Hero Intro Paragraph
                  </label>
                  <textarea
                    rows={2}
                    value={venueDraft.heroSubtitle}
                    onChange={(e) =>
                      setVenueDraft((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#991B1B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#7F1D1D]"
                >
                  Save Public Venue Settings
                </button>
              </form>
            </div>
          )}

          {/* OWNER HANDOVER TAB */}
          {activeTab === 'handover' && (
            <OwnerHandoverPanel
              currentUserEmail={user.email || ''}
              settings={settings}
              isDatabaseInitialized={isDatabaseInitialized}
              onInitializeDatabase={async () => {
                if (user.email) {
                  await onInitializeDatabase(user.email);
                }
              }}
              onSettingsUpdated={onRefreshCatalog}
            />
          )}
        </main>
      </div>
    </div>
  );
}
