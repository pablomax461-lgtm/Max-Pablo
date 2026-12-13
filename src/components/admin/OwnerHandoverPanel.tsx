import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { Check, Copy, RotateCcw, Send, Trash2, UserCheck, UserPlus, X } from 'lucide-react';
import {
  BOOTSTRAPPED_OWNER_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../../lib/firebase';
import { LiveVenueSettings } from '../../hooks/useVenueCatalog';

interface AdminMemberRecord {
  emailKey: string;
  email: string;
  displayName: string;
  role: 'owner' | 'manager';
  addedByEmail: string;
}

interface PendingAccessRequest {
  uid: string;
  email: string;
  fullName: string;
  phone?: string;
  requestedRole: 'owner' | 'manager';
  status: 'pending' | 'approved' | 'declined';
}

interface OwnerHandoverPanelProps {
  currentUserEmail: string;
  settings: LiveVenueSettings;
  isDatabaseInitialized: boolean;
  onInitializeDatabase: () => Promise<void>;
  onSettingsUpdated: () => Promise<void>;
}

export function OwnerHandoverPanel({
  currentUserEmail,
  settings,
  isDatabaseInitialized,
  onInitializeDatabase,
  onSettingsUpdated,
}: OwnerHandoverPanelProps) {
  const [members, setMembers] = useState<AdminMemberRecord[]>([]);
  const [requests, setRequests] = useState<PendingAccessRequest[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'owner' | 'manager'>('owner');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [handoverReady, setHandoverReady] = useState<{
    name: string;
    email: string;
    role: 'owner' | 'manager';
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState('');

  const adminPortalUrl = `${window.location.origin}/#/admin`;

  const loadMembersAndRequests = useCallback(async () => {
    setLoadingMembers(true);
    try {
      const [membersSnap, requestsSnap] = await Promise.all([
        getDocs(query(collection(db, 'adminsByEmail'), limit(50))),
        getDocs(query(collection(db, 'accessRequests'), limit(50))),
      ]);

      const rows: AdminMemberRecord[] = membersSnap.docs.map((d) => {
        const data = d.data();
        return {
          emailKey: d.id,
          email: String(data.email || d.id),
          displayName: String(data.displayName || d.id),
          role: data.role === 'owner' ? 'owner' : 'manager',
          addedByEmail: String(data.addedByEmail || ''),
        };
      });
      setMembers(rows);

      const reqRows: PendingAccessRequest[] = requestsSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            uid: d.id,
            email: String(data.email || ''),
            fullName: String(data.fullName || ''),
            phone: data.phone ? String(data.phone) : undefined,
            requestedRole: data.requestedRole === 'manager' ? ('manager' as const) : ('owner' as const),
            status: (data.status as PendingAccessRequest['status']) || 'pending',
          };
        })
        .filter((r) => r.status === 'pending');
      setRequests(reqRows);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'adminsByEmail');
    } finally {
      setLoadingMembers(false);
    }
  }, []);

  useEffect(() => {
    void loadMembersAndRequests();
  }, [loadMembersAndRequests]);

  const grantAdminRole = async (
    emailToGrant: string,
    nameToGrant: string,
    roleToGrant: 'owner' | 'manager'
  ) => {
    const normalizedEmail = emailToGrant.trim().toLowerCase();
    const now = serverTimestamp();

    await setDoc(doc(db, 'adminsByEmail', normalizedEmail), {
      email: normalizedEmail,
      displayName: nameToGrant.trim(),
      role: roleToGrant,
      addedByEmail: currentUserEmail,
      createdAt: now,
      updatedAt: now,
    });

    if (roleToGrant === 'owner') {
      if (!isDatabaseInitialized) {
        await onInitializeDatabase();
      }
      await updateDoc(doc(db, 'venueSettings', 'main'), {
        primaryOwnerEmail: normalizedEmail,
        updatedBy: currentUserEmail,
        updatedAt: serverTimestamp(),
      });
      await onSettingsUpdated();
    }
  };

  const handleGrantAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const normalizedEmail = newEmail.trim().toLowerCase();
    const cleanName = newName.trim();

    if (!cleanName) {
      setFormError('Enter the owner or manager name.');
      return;
    }

    if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(normalizedEmail)) {
      setFormError('Enter a valid email address.');
      return;
    }

    setSaving(true);
    try {
      await grantAdminRole(normalizedEmail, cleanName, newRole);
      setHandoverReady({ name: cleanName, email: normalizedEmail, role: newRole });
      setNewName('');
      setNewEmail('');
      await loadMembersAndRequests();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `adminsByEmail/${normalizedEmail}`);
    } finally {
      setSaving(false);
    }
  };

  const handleApproveRequest = async (
    req: PendingAccessRequest,
    role: 'owner' | 'manager'
  ) => {
    try {
      await grantAdminRole(req.email, req.fullName, role);
      await updateDoc(doc(db, 'accessRequests', req.uid), {
        status: 'approved',
        updatedAt: serverTimestamp(),
      });
      setHandoverReady({ name: req.fullName, email: req.email, role });
      await loadMembersAndRequests();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `accessRequests/${req.uid}`);
    }
  };

  const handleDeclineRequest = async (req: PendingAccessRequest) => {
    try {
      await updateDoc(doc(db, 'accessRequests', req.uid), {
        status: 'declined',
        updatedAt: serverTimestamp(),
      });
      await loadMembersAndRequests();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `accessRequests/${req.uid}`);
    }
  };

  const handleRemoveMember = async (emailKey: string) => {
    if (emailKey === currentUserEmail.toLowerCase()) return;
    try {
      await deleteDoc(doc(db, 'adminsByEmail', emailKey));
      if (
        isDatabaseInitialized &&
        settings.primaryOwnerEmail.toLowerCase() === emailKey.toLowerCase()
      ) {
        await updateDoc(doc(db, 'venueSettings', 'main'), {
          primaryOwnerEmail: BOOTSTRAPPED_OWNER_EMAIL,
          updatedBy: currentUserEmail,
          updatedAt: serverTimestamp(),
        });
        await onSettingsUpdated();
      }
      await loadMembersAndRequests();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `adminsByEmail/${emailKey}`);
    }
  };

  const handleResetTestHandover = async () => {
    setResetting(true);
    setResetSuccess('');
    try {
      const [membersSnap, requestsSnap] = await Promise.all([
        getDocs(query(collection(db, 'adminsByEmail'), limit(50))),
        getDocs(query(collection(db, 'accessRequests'), limit(50))),
      ]);

      const batch = writeBatch(db);
      const currentLower = currentUserEmail.toLowerCase();

      for (const m of membersSnap.docs) {
        if (m.id !== BOOTSTRAPPED_OWNER_EMAIL && m.id !== currentLower) {
          batch.delete(doc(db, 'adminsByEmail', m.id));
        }
      }

      for (const reqDoc of requestsSnap.docs) {
        batch.delete(doc(db, 'accessRequests', reqDoc.id));
      }

      if (isDatabaseInitialized) {
        batch.update(doc(db, 'venueSettings', 'main'), {
          primaryOwnerEmail: BOOTSTRAPPED_OWNER_EMAIL,
          updatedBy: currentUserEmail,
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      setHandoverReady(null);
      setConfirmReset(false);
      await onSettingsUpdated();
      await loadMembersAndRequests();
      setResetSuccess(
        `Test accounts and handover records cleared. Primary owner reset to ${BOOTSTRAPPED_OWNER_EMAIL}.`
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'adminsByEmail');
    } finally {
      setResetting(false);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(adminPortalUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const whatsappHandoverHref = handoverReady
    ? `https://wa.me/?text=${encodeURIComponent(
        `Karibu ${handoverReady.name}! Your Red Square Villas website & Owner Portal are ready.\n\n1. Open the Owner Portal: ${adminPortalUrl}\n2. Sign in using ${handoverReady.email}\n3. Manage bookings, menus, nightlife events, and room rates directly.\n\nPublic website: ${window.location.origin}/`
      )}`
    : '';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Owner Handover &amp; Team Access
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Hand over website control to the Red Square Villas owner in one step, or approve users
            who just registered at the Owner Portal.
          </p>
        </div>

        <div className="shrink-0">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                setConfirmReset(true);
                setResetSuccess('');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-800 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Test Accounts</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-1.5">
              <span className="px-2 text-xs font-medium text-red-900">
                Clear test emails?
              </span>
              <button
                type="button"
                disabled={resetting}
                onClick={() => void handleResetTestHandover()}
                className="rounded-md bg-[#991B1B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-60 whitespace-nowrap"
              >
                {resetting ? 'Resetting...' : 'Yes, Reset'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-white"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {resetSuccess && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
        >
          {resetSuccess}
        </div>
      )}

      {/* Pending Registration Requests */}
      {requests.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-amber-200 bg-white">
          <div className="border-b border-amber-200 bg-amber-50 px-6 py-4">
            <h3 className="text-base font-semibold text-amber-950">
              Pending Registration Requests ({requests.length})
            </h3>
            <p className="mt-0.5 text-xs text-amber-800">
              New accounts that registered at the Owner Portal and requested handover or staff
              access.
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {requests.map((req) => (
              <div
                key={req.uid}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {req.fullName}{' '}
                    <span className="font-normal text-slate-500">({req.email})</span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Requested: <strong className="capitalize">{req.requestedRole}</strong>
                    {req.phone ? ` · ${req.phone}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleApproveRequest(req, 'owner')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#991B1B] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#7F1D1D]"
                  >
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Approve as Owner</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleApproveRequest(req, 'manager')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    <span>Approve as Manager</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeclineRequest(req)}
                    aria-label={`Decline request from ${req.fullName}`}
                    className="inline-flex items-center rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Current Primary Owner Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Current Primary Owner</p>
          <p className="mt-1.5 text-base font-semibold text-slate-900">
            {settings.primaryOwnerEmail}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Receives full control over bookings, menu, rooms &amp; handover
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Direct Owner Portal URL</p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <code className="truncate text-xs font-medium text-slate-800">{adminPortalUrl}</code>
            <button
              type="button"
              onClick={() => void handleCopyUrl()}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Handover Grant Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="text-base font-semibold text-slate-900">
          Pre-Authorize Owner or Manager by Email
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          Add the owner&apos;s email so they gain instant access as soon as they sign in or
          register.
        </p>

        <form onSubmit={handleGrantAccess} className="mt-5 grid gap-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-4">
            <label htmlFor="owner-name" className="block text-xs font-semibold text-slate-700">
              Full Name
            </label>
            <input
              id="owner-name"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Red Square Director"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#991B1B] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="owner-email" className="block text-xs font-semibold text-slate-700">
              Email Address
            </label>
            <input
              id="owner-email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="owner@gmail.com"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#991B1B] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="owner-role" className="block text-xs font-semibold text-slate-700">
              Access Level
            </label>
            <select
              id="owner-role"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value === 'manager' ? 'manager' : 'owner')}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#991B1B] focus:outline-none"
            >
              <option value="owner">Primary Owner</option>
              <option value="manager">Manager</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#991B1B] px-4 py-2 text-sm font-medium text-white hover:bg-[#7F1D1D] disabled:opacity-60 whitespace-nowrap"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Grant Access'}</span>
            </button>
          </div>
        </form>

        {formError && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-700">
            {formError}
          </p>
        )}

        {handoverReady && (
          <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-900">
              Access Ready for {handoverReady.name} ({handoverReady.email})
            </p>
            <p className="mt-1 text-xs text-emerald-800">
              Send the Owner Portal link below. When they sign in or register with{' '}
              {handoverReady.email}, they will enter the Admin Control Portal immediately.
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <a
                href={whatsappHandoverHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Send Handover via WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => void handleCopyUrl()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-medium text-emerald-900 hover:bg-emerald-100"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Sign-In Link</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Authorized Accounts Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="text-base font-semibold text-slate-900">Authorized Accounts</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Added By</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-6 py-3 font-medium text-slate-900">Site Builder (Primary)</td>
                <td className="px-6 py-3 text-slate-700">{BOOTSTRAPPED_OWNER_EMAIL}</td>
                <td className="px-6 py-3 text-slate-700">Owner (Bootstrapped)</td>
                <td className="px-6 py-3 text-slate-500">System</td>
                <td className="px-6 py-3 text-right text-xs text-slate-400">Protected</td>
              </tr>
              {!loadingMembers &&
                members
                  .filter((m) => m.emailKey !== BOOTSTRAPPED_OWNER_EMAIL)
                  .map((m) => (
                    <tr key={m.emailKey} className="hover:bg-slate-50">
                      <td className="px-6 py-3 font-medium text-slate-900">{m.displayName}</td>
                      <td className="px-6 py-3 text-slate-700">{m.email}</td>
                      <td className="px-6 py-3 capitalize text-slate-700">{m.role}</td>
                      <td className="px-6 py-3 text-slate-500">{m.addedByEmail}</td>
                      <td className="px-6 py-3 text-right">
                        {m.emailKey === currentUserEmail.toLowerCase() ? (
                          <span className="text-xs text-slate-400">Current session</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleRemoveMember(m.emailKey)}
                            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Revoke</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
