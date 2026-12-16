'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Crown,
  Eye,
  Lock,
  LogOut,
  Mail,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { AwardingCategory } from '@/lib/awarding';

interface PublicPerson {
  id: string;
  name: string;
  jabatan: string;
  department: string;
  role: 'director_vice' | 'pht' | 'staff' | 'intern';
}

export default function AwardingPage() {
  const [initialLoading, setInitialLoading] = useState(true);
  const [setupError, setSetupError] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const [categories, setCategories] = useState<AwardingCategory[]>([]);

  // Auth / Voter state
  const [email, setEmail] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [voter, setVoter] = useState<PublicPerson | null>(null);
  const [canVote, setCanVote] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [votedAt, setVotedAt] = useState<string | null>(null);
  const [nominees, setNominees] = useState<PublicPerson[]>([]);

  // Ballot state: categoryId -> nomineeId
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [openPickerCatId, setOpenPickerCatId] = useState<string | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');

  // Submit & Confirm Modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const res = await fetch('/api/awarding');
        const data = await res.json();
        if (!res.ok) {
          if (active) setSetupError(data.error || 'Gagal memuat halaman Farewell Awarding.');
          return;
        }
        if (active) {
          setIsOpen(Boolean(data.isOpen));
          setCategories(data.categories || []);
        }
      } catch {
        if (active) setSetupError('Tidak dapat terhubung ke server.');
      } finally {
        if (active) setInitialLoading(false);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoginLoading(true);
    setLoginError('');

    try {
      const res = await fetch(`/api/awarding?email=${encodeURIComponent(email.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Gagal memverifikasi email SSO.');
        return;
      }
      setIsOpen(Boolean(data.isOpen));
      setVoter(data.voter);
      setCanVote(Boolean(data.canVote));
      setHasVoted(Boolean(data.hasVoted));
      setVotedAt(data.votedAt ?? null);
      if (data.categories) setCategories(data.categories);
      setNominees(data.nominees || []);
      setSelections({});
      setOpenPickerCatId(null);
    } catch {
      setLoginError('Terjadi kesalahan jaringan. Silakan coba lagi.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setVoter(null);
    setCanVote(false);
    setHasVoted(false);
    setVotedAt(null);
    setNominees([]);
    setSelections({});
    setOpenPickerCatId(null);
    setPickerSearch('');
    setShowConfirmModal(false);
    setSubmitError('');
    setLoginError('');
  };

  const nomineeMap = useMemo(() => {
    return new Map(nominees.map((n) => [n.id, n]));
  }, [nominees]);

  // Map nomineeId -> category where it is currently selected
  const selectedByNominee = useMemo(() => {
    const map = new Map<string, AwardingCategory>();
    for (const cat of categories) {
      const nomineeId = selections[cat.id];
      if (nomineeId) {
        map.set(nomineeId, cat);
      }
    }
    return map;
  }, [categories, selections]);

  const selectedCount = useMemo(() => {
    return categories.filter((c) => Boolean(selections[c.id])).length;
  }, [categories, selections]);

  const allSelected = categories.length > 0 && selectedCount === categories.length;

  const handleSelectNominee = (categoryId: string, nomineeId: string) => {
    setSelections((prev) => ({
      ...prev,
      [categoryId]: nomineeId,
    }));
    setOpenPickerCatId(null);
    setPickerSearch('');
  };

  const handleClearSelection = (categoryId: string) => {
    setSelections((prev) => {
      const next = { ...prev };
      delete next[categoryId];
      return next;
    });
  };

  const handleFinalSubmit = async () => {
    if (!voter || !allSelected) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      const payload = {
        voterId: voter.id,
        votes: categories.map((cat) => ({
          categoryId: cat.id,
          nomineeId: selections[cat.id],
        })),
      };

      const res = await fetch('/api/awarding/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setSubmitError(data.error || 'Gagal mengirimkan suara.');
        return;
      }

      setHasVoted(true);
      setVotedAt(data.votedAt || new Date().toISOString());
      setShowConfirmModal(false);
    } catch {
      setSubmitError('Terjadi kesalahan jaringan saat mengirim suara.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimestamp = (iso: string | null) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('id-ID', {
      dateStyle: 'long',
      timeStyle: 'short',
    });
  };

  const filteredNominees = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return nominees;
    return nominees.filter(
      (n) =>
        n.name.toLowerCase().includes(q) ||
        n.department.toLowerCase().includes(q) ||
        n.jabatan.toLowerCase().includes(q)
    );
  }, [nominees, pickerSearch]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0e0c0a] via-[#14100c] to-[#1a1510] text-[#f7f3eb] flex flex-col relative overflow-x-hidden selection:bg-[#d4af37]/30 selection:text-[#f7f3eb]">
      {/* Subtle Ambient Gold Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[640px] h-[340px] bg-[#d4af37]/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 right-0 w-[420px] h-[420px] bg-[#b38f24]/8 blur-[130px] rounded-full" />
      </div>

      {/* Top Navigation */}
      <header className="relative z-30 border-b border-[#d4af37]/15 bg-[#0e0c0a]/80 backdrop-blur-md sticky top-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#d4af37]/10 border border-[#d4af37]/25 flex items-center justify-center shrink-0 p-1">
              <img src="/logo.png" alt="Logo HIMASTA" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#d4af37] font-semibold">
                HIMASTA UNS 2026
              </p>
              <h1
                className="text-sm sm:text-base font-bold text-[#f7f3eb] truncate"
                style={{ fontFamily: 'var(--font-playfair), serif' }}
              >
                Farewell Makrab Awarding
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/?mode=eval"
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#b5aa99] hover:text-[#f7f3eb] border border-[#d4af37]/20 hover:border-[#d4af37]/45 transition"
            >
              Portal Evaluasi
            </Link>
            {voter && (
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#d4af37]/10 text-[#f3d88b] hover:bg-[#d4af37]/20 border border-[#d4af37]/30 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col">
        {initialLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-10 h-10 border-2 border-[#d4af37] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs tracking-wider uppercase text-[#b5aa99]">
              Menyiapkan Malam Penganugerahan...
            </p>
          </div>
        ) : setupError ? (
          <div className="max-w-lg mx-auto my-auto w-full bg-[#17130f]/95 border border-rose-500/30 rounded-2xl p-6 space-y-3 text-center">
            <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
            <h2 className="text-lg font-bold text-[#f7f3eb]">Sistem Awarding Belum Siap</h2>
            <p className="text-xs text-[#b5aa99] leading-relaxed">{setupError}</p>
          </div>
        ) : !voter ? (
          /* STATE 1: LOGIN SSO */
          <div className="max-w-lg mx-auto my-auto w-full space-y-6">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 text-[#f3d88b] text-[11px] font-semibold tracking-wider uppercase">
                <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                Farewell Makrab · Kabinet Lintang Loka
              </div>
              <h2
                className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-b from-[#fff7df] via-[#f3d88b] to-[#c49a2c] bg-clip-text text-transparent"
                style={{ fontFamily: 'var(--font-playfair), serif' }}
              >
                HIMASTA Farewell Awards
              </h2>
              <p className="text-sm text-[#b5aa99] max-w-md mx-auto leading-relaxed">
                Satu periode telah usai. Berikan apresiasi terbaikmu untuk rekan-rekan Staff di 10
                nominasi spesial malam keakraban.
              </p>
            </div>

            {!isOpen && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-amber-200 text-xs leading-relaxed">
                <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-amber-300">Voting Sedang Ditutup</p>
                  <p className="text-amber-200/80 mt-0.5">
                    Periode pemungutan suara saat ini belum dibuka atau sudah ditutup oleh panitia.
                    Anda tetap dapat masuk untuk melihat status atau daftar nominasi.
                  </p>
                </div>
              </div>
            )}

            <div className="bg-[#181410]/95 border border-[#d4af37]/25 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/50 space-y-6">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#d4af37]">
                    Email SSO UNS
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#b5aa99] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="nama@student.uns.ac.id"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loginLoading}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0e0c0a] border border-[#d4af37]/25 focus:border-[#d4af37] focus:outline-none text-sm text-[#f7f3eb] placeholder-[#b5aa99]/40 transition"
                    />
                  </div>
                </div>

                {loginError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loginLoading || !email.trim()}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#e5c458] to-[#b88f22] hover:brightness-105 disabled:opacity-50 text-[#15110b] font-bold text-sm transition shadow-lg shadow-[#d4af37]/15 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loginLoading ? (
                    <div className="w-4 h-4 border-2 border-[#15110b] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Masuk dengan Email SSO</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="border-t border-[#d4af37]/15 pt-5 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#f3d88b]">
                  Ketentuan Voting
                </p>
                <ul className="space-y-1.5 text-xs text-[#b5aa99]">
                  <li className="flex items-start gap-2">
                    <span className="text-[#d4af37] font-bold">•</span>
                    <span>Hak suara &amp; nominasi khusus untuk <strong className="text-[#f7f3eb]">Staff HIMASTA 2026</strong> (PHT/BPH dapat login untuk melihat daftar nominasi).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#d4af37] font-bold">•</span>
                    <span>Tidak diperbolehkan memilih diri sendiri.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#d4af37] font-bold">•</span>
                    <span>Setiap kategori wajib memilih <strong className="text-[#f7f3eb]">10 staff yang berbeda</strong> (tidak boleh rangkap).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#d4af37] font-bold">•</span>
                    <span>Pilihan bersifat <strong className="text-[#f7f3eb]">rahasia &amp; final</strong> setelah dikirim.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        ) : !canVote ? (
          /* STATE 2: PHT / BPH OBSERVER VIEW */
          <div className="space-y-8">
            <div className="bg-[#181410]/95 border border-[#d4af37]/30 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#f3d88b] text-[11px] font-bold uppercase tracking-wider">
                    <Eye className="w-3.5 h-3.5" />
                    Mode Pengamat · {voter.role === 'director_vice' ? 'BPH' : 'PHT'}
                  </div>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#f7f3eb]"
                    style={{ fontFamily: 'var(--font-playfair), serif' }}
                  >
                    Halo, {voter.name}
                  </h2>
                  <p className="text-xs text-[#b5aa99]">
                    {voter.jabatan} · {voter.department}
                  </p>
                </div>

                <Link
                  href="/admin"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b88f22] text-[#15110b] font-bold text-xs shadow-md shadow-[#d4af37]/15 hover:brightness-105 transition shrink-0"
                >
                  <Trophy className="w-4 h-4" />
                  <span>Pantau Rekap di Portal Admin</span>
                </Link>
              </div>

              <div className="p-4 rounded-2xl bg-[#0e0c0a]/80 border border-[#d4af37]/20 text-xs text-[#d7ccb8] leading-relaxed flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                <span>
                  Anda masuk sebagai <strong className="text-[#f7f3eb]">{voter.jabatan}</strong>.
                  Voting Farewell Awarding ini dikhususkan bagi <strong className="text-[#f7f3eb]">Staff HIMASTA 2026</strong> untuk memilih sesama staff, sehingga akun Anda tidak memiliki hak pilih namun tetap dapat meninjau seluruh daftar nominasi di bawah ini.
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3
                  className="text-xl font-bold text-[#f3d88b]"
                  style={{ fontFamily: 'var(--font-playfair), serif' }}
                >
                  Daftar 10 Nominasi Farewell Awarding
                </h3>
                <span className="text-xs text-[#b5aa99]">
                  Status Voting: {isOpen ? '🟢 Dibuka' : '🔴 Ditutup'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="bg-[#181410]/90 border border-[#d4af37]/20 rounded-2xl p-5 flex items-start gap-4"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#d4af37]/10 border border-[#d4af37]/30 text-[#f3d88b] font-bold text-xs flex items-center justify-center shrink-0">
                      {String(cat.number).padStart(2, '0')}
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-[#f7f3eb]">{cat.title}</h4>
                      {cat.description && (
                        <p className="text-xs text-[#b5aa99] leading-relaxed">{cat.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : hasVoted ? (
          /* STATE 3: ALREADY VOTED RECEIPT */
          <div className="max-w-lg mx-auto my-auto w-full bg-[#181410]/95 border border-[#d4af37]/35 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#d4af37]/25 to-[#b38f24]/10 border border-[#d4af37]/40 flex items-center justify-center mx-auto text-[#f3d88b]">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#d4af37]">
                Suara Telah Tercatat
              </p>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[#f7f3eb]"
                style={{ fontFamily: 'var(--font-playfair), serif' }}
              >
                Terima Kasih, {voter.name}!
              </h2>
              <p className="text-xs text-[#b5aa99]">
                {voter.jabatan} · {voter.department}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#0e0c0a]/80 border border-[#d4af37]/20 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[#b5aa99]">
                <span>Status Voting</span>
                <span className="text-emerald-400 font-bold">Final &amp; Rahasia</span>
              </div>
              <div className="flex items-center justify-between text-[#b5aa99]">
                <span>Waktu Submit</span>
                <span className="text-[#f7f3eb] font-medium">{formatTimestamp(votedAt)}</span>
              </div>
            </div>

            <p className="text-xs text-[#b5aa99] leading-relaxed">
              Seluruh 10 nominasi pilihanmu telah tersimpan secara rahasia. Sampai jumpa di malam
              penganugerahan Farewell Makrab HIMASTA 2026! Jika ada kesalahan mendesak, hubungi
              PHT/Admin untuk reset suara.
            </p>
          </div>
        ) : !isOpen ? (
          /* STATE 4: VOTING CLOSED FOR STAFF */
          <div className="max-w-lg mx-auto my-auto w-full bg-[#181410]/95 border border-amber-500/30 rounded-3xl p-8 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-300">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h2
                className="text-2xl font-bold text-[#f7f3eb]"
                style={{ fontFamily: 'var(--font-playfair), serif' }}
              >
                Voting Saat Ini Ditutup
              </h2>
              <p className="text-xs text-[#b5aa99] leading-relaxed">
                Halo <strong className="text-[#f7f3eb]">{voter.name}</strong>, pemungutan suara
                Farewell Awarding saat ini belum dibuka atau sudah ditutup oleh panitia.
              </p>
            </div>
          </div>
        ) : (
          /* STATE 5: ACTIVE BALLOT FORM (10 NOMINATIONS) */
          <div className="space-y-6 pb-10">
            {/* Sticky Ballot Progress Bar */}
            <div className="sticky top-[65px] z-20 bg-[#14100c]/95 backdrop-blur-md border border-[#d4af37]/25 rounded-2xl p-4 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#f7f3eb] flex items-center gap-2">
                    <Crown className="w-4 h-4 text-[#d4af37]" />
                    <span>{voter.name}</span>
                    <span className="text-[11px] font-normal text-[#b5aa99]">
                      ({voter.department})
                    </span>
                  </p>
                  <p className="text-[11px] text-[#b5aa99] mt-0.5">
                    Pilih 10 rekan Staff yang berbeda untuk masing-masing kategori.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-sm font-black text-[#f3d88b]">
                      {selectedCount} / {categories.length}
                    </span>
                    <p className="text-[10px] text-[#b5aa99]">Nominasi Terpilih</p>
                  </div>
                  <div className="w-28 h-2 rounded-full bg-[#0e0c0a] border border-[#d4af37]/20 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#b88f22] to-[#f3d88b] transition-all duration-300"
                      style={{
                        width: `${
                          categories.length > 0 ? (selectedCount / categories.length) * 100 : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 10 Nomination Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((cat) => {
                const selectedNomineeId = selections[cat.id];
                const selectedNominee = selectedNomineeId
                  ? nomineeMap.get(selectedNomineeId)
                  : undefined;
                const isPickerOpen = openPickerCatId === cat.id;

                return (
                  <div
                    key={cat.id}
                    className={`rounded-2xl border p-5 transition relative ${
                      selectedNominee
                        ? 'bg-[#1a150f] border-[#d4af37]/45 shadow-lg shadow-[#d4af37]/5'
                        : 'bg-[#15110d]/90 border-[#d4af37]/20 hover:border-[#d4af37]/35'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 mb-4">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 border ${
                          selectedNominee
                            ? 'bg-[#d4af37] text-[#15110b] border-[#f3d88b]'
                            : 'bg-[#d4af37]/10 text-[#f3d88b] border-[#d4af37]/30'
                        }`}
                      >
                        {selectedNominee ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          String(cat.number).padStart(2, '0')
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm sm:text-base text-[#f7f3eb] leading-snug">
                          {cat.title}
                        </h3>
                        {cat.description && (
                          <p className="text-xs text-[#b5aa99] mt-1 leading-relaxed">
                            {cat.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Selected Pill / Trigger */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenPickerCatId(isPickerOpen ? null : cat.id);
                          setPickerSearch('');
                        }}
                        className={`flex-1 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                          selectedNominee
                            ? 'bg-[#0e0c0a] border-[#d4af37]/40 text-[#f7f3eb]'
                            : 'bg-[#0e0c0a]/80 border-[#d4af37]/20 text-[#b5aa99] hover:border-[#d4af37]/45 hover:text-[#f7f3eb]'
                        }`}
                      >
                        {selectedNominee ? (
                          <div className="min-w-0">
                            <p className="font-bold text-[#f3d88b] truncate">
                              {selectedNominee.name}
                            </p>
                            <p className="text-[10px] text-[#b5aa99] truncate">
                              {selectedNominee.department}
                            </p>
                          </div>
                        ) : (
                          <span>Pilih kandidat staff...</span>
                        )}
                        <ChevronDown
                          className={`w-4 h-4 text-[#d4af37] shrink-0 transition-transform ${
                            isPickerOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {selectedNominee && (
                        <button
                          type="button"
                          onClick={() => handleClearSelection(cat.id)}
                          title="Hapus pilihan"
                          className="p-2.5 rounded-xl bg-[#0e0c0a] border border-[#d4af37]/20 text-[#b5aa99] hover:text-rose-400 hover:border-rose-500/40 transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Inline Searchable Picker */}
                    {isPickerOpen && (
                      <div className="mt-3 rounded-xl bg-[#0e0c0a] border border-[#d4af37]/35 shadow-2xl overflow-hidden">
                        <div className="p-2.5 border-b border-[#d4af37]/15 flex items-center gap-2">
                          <Search className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                          <input
                            type="text"
                            autoFocus
                            placeholder="Cari nama atau departemen..."
                            value={pickerSearch}
                            onChange={(e) => setPickerSearch(e.target.value)}
                            className="w-full bg-transparent text-xs text-[#f7f3eb] placeholder-[#b5aa99]/50 focus:outline-none"
                          />
                        </div>

                        <div className="max-h-56 overflow-y-auto divide-y divide-[#d4af37]/10">
                          {filteredNominees.length === 0 ? (
                            <p className="p-4 text-center text-xs text-[#b5aa99]">
                              Tidak ada staff yang cocok.
                            </p>
                          ) : (
                            filteredNominees.map((nominee) => {
                              const usedInCategory = selectedByNominee.get(nominee.id);
                              const isSelectedHere = selectedNomineeId === nominee.id;
                              const isDisabled =
                                Boolean(usedInCategory) && usedInCategory?.id !== cat.id;

                              return (
                                <button
                                  key={nominee.id}
                                  type="button"
                                  disabled={isDisabled}
                                  onClick={() => handleSelectNominee(cat.id, nominee.id)}
                                  className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 transition ${
                                    isSelectedHere
                                      ? 'bg-[#d4af37]/20 text-[#f3d88b]'
                                      : isDisabled
                                      ? 'opacity-45 cursor-not-allowed bg-[#120f0c]'
                                      : 'hover:bg-[#d4af37]/10 text-[#f7f3eb] cursor-pointer'
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold truncate">{nominee.name}</p>
                                    <p className="text-[10px] text-[#b5aa99] truncate">
                                      {nominee.department}
                                    </p>
                                  </div>

                                  {isSelectedHere ? (
                                    <span className="text-[10px] font-bold text-[#f3d88b] shrink-0">
                                      Terpilih
                                    </span>
                                  ) : isDisabled && usedInCategory ? (
                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/25 text-[#d4af37] shrink-0">
                                      Dipilih di #{usedInCategory.number}
                                    </span>
                                  ) : null}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Submit Bar */}
            <div className="bg-[#181410]/95 border border-[#d4af37]/25 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-[#f7f3eb]">
                  {allSelected
                    ? 'Semua 10 nominasi sudah terisi!'
                    : `Lengkapi ${categories.length - selectedCount} nominasi lagi untuk mengirim.`}
                </p>
                <p className="text-xs text-[#b5aa99]">
                  Kamu akan meninjau ringkasan pilihan sebelum suara dikirim secara final.
                </p>
              </div>

              <button
                type="button"
                disabled={!allSelected}
                onClick={() => {
                  setSubmitError('');
                  setShowConfirmModal(true);
                }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#e5c458] to-[#b88f22] hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed text-[#15110b] font-bold text-sm transition shadow-lg shadow-[#d4af37]/15 flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>
                  Tinjau &amp; Kirim Pilihan ({selectedCount}/{categories.length})
                </span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Final Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181410] border border-[#d4af37]/40 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-[#d4af37]/20 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#d4af37]">
                  Konfirmasi Final
                </p>
                <h3
                  className="text-xl font-bold text-[#f7f3eb]"
                  style={{ fontFamily: 'var(--font-playfair), serif' }}
                >
                  Ringkasan Pilihanmu
                </h3>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmModal(false)}
                className="p-2 rounded-xl text-[#b5aa99] hover:text-[#f7f3eb] hover:bg-white/5 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-2.5">
              {categories.map((cat) => {
                const chosen = nomineeMap.get(selections[cat.id]);
                return (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#0e0c0a] border border-[#d4af37]/15"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-[#d4af37] mr-2">
                        #{String(cat.number).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-semibold text-[#f7f3eb]">{cat.title}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-[#f3d88b]">{chosen?.name || '-'}</p>
                      <p className="text-[10px] text-[#b5aa99]">{chosen?.department || ''}</p>
                    </div>
                  </div>
                );
              })}

              <div className="mt-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Perhatian:</strong> Pilihan bersifat <strong>final &amp; rahasia</strong>.
                  Setelah dikirim, suara tidak dapat diubah sendiri.
                </span>
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#d4af37]/20 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 bg-[#130f0c]">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2.5 rounded-xl border border-[#d4af37]/25 text-xs font-semibold text-[#b5aa99] hover:text-[#f7f3eb] transition cursor-pointer"
              >
                Periksa Lagi
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b88f22] text-[#15110b] text-xs font-bold flex items-center justify-center gap-2 hover:brightness-105 disabled:opacity-50 transition cursor-pointer"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-[#15110b] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Ya, Kirim Suara Final</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
