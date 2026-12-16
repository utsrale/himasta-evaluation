'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  ExternalLink,
  FileSpreadsheet,
  Lock,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trophy,
  Unlock,
  Users,
} from 'lucide-react';
import type {
  AwardingCategoryResult,
  AwardingSummaryResponse,
} from '@/lib/awarding';

interface AwardingAdminResponse extends AwardingSummaryResponse {
  isOpen: boolean;
  updatedAt: string | null;
}

interface AwardingAdminTabProps {
  adminToken: string;
}

export default function AwardingAdminTab({ adminToken }: AwardingAdminTabProps) {
  const [data, setData] = useState<AwardingAdminResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toggling, setToggling] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [subTab, setSubTab] = useState<'results' | 'progress'>('results');
  const [expandedCatIds, setExpandedCatIds] = useState<Record<string, boolean>>({});
  const [progressFilter, setProgressFilter] = useState<'all' | 'voted' | 'pending'>('all');
  const [progressSearch, setProgressSearch] = useState('');
  const [resettingId, setResettingId] = useState<string | null>(null);

  const fetchAwarding = useCallback(async () => {
    if (!adminToken) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/awarding', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Gagal memuat data Farewell Awarding.');
        return;
      }
      setData(json as AwardingAdminResponse);
    } catch {
      setError('Tidak dapat terhubung ke server untuk memuat data Awarding.');
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    if (!adminToken) return;
    let active = true;
    async function loadInitial() {
      try {
        const res = await fetch('/api/admin/awarding', {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        const json = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(json.error || 'Gagal memuat data Farewell Awarding.');
        } else {
          setData(json as AwardingAdminResponse);
        }
      } catch {
        if (active) {
          setError('Tidak dapat terhubung ke server untuk memuat data Awarding.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, [adminToken]);

  const handleToggleOpen = async () => {
    if (!data || toggling) return;
    setToggling(true);
    try {
      const nextState = !data.isOpen;
      const res = await fetch('/api/admin/awarding', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isOpen: nextState }),
      });
      const json = await res.json();
      if (!res.ok) {
        alert(json.error || 'Gagal mengubah status voting.');
        return;
      }
      setData((prev) => (prev ? { ...prev, isOpen: nextState } : prev));
    } catch {
      alert('Gagal mengubah status voting.');
    } finally {
      setToggling(false);
    }
  };

  const handleCopyLink = async () => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/awarding`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      alert(`Salin tautan berikut: ${url}`);
    }
  };

  const handleExportExcel = () => {
    window.open(
      `/api/admin/awarding/export?token=${encodeURIComponent(adminToken)}`,
      '_blank'
    );
  };

  const handleResetVoter = async (voterId: string, name: string) => {
    const ok = window.confirm(
      `Reset suara milik "${name}"? Semua 10 suara dari staff ini akan dihapus sehingga ia dapat mengisi ulang.`
    );
    if (!ok) return;

    setResettingId(voterId);
    try {
      const res = await fetch(
        `/api/admin/awarding?voterId=${encodeURIComponent(voterId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      const json = await res.json();
      if (!res.ok) {
        alert(json.error || 'Gagal mereset suara pemilih.');
        return;
      }
      await fetchAwarding();
    } catch {
      alert('Terjadi kesalahan saat mereset suara pemilih.');
    } finally {
      setResettingId(null);
    }
  };

  const toggleExpand = (categoryId: string) => {
    setExpandedCatIds((prev) => ({ ...prev, [categoryId]: !prev[categoryId] }));
  };

  const filteredProgress = useMemo(() => {
    if (!data) return [];
    const q = progressSearch.trim().toLowerCase();
    return data.voterProgress.filter((v) => {
      if (progressFilter === 'voted' && !v.hasVoted) return false;
      if (progressFilter === 'pending' && v.hasVoted) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.department.toLowerCase().includes(q) ||
        v.jabatan.toLowerCase().includes(q)
      );
    });
  }, [data, progressFilter, progressSearch]);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-8 h-8 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-[#6e6358]/70">Memuat data Farewell Awarding...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-700 space-y-3">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-bold text-sm">Data Farewell Awarding Tidak Dapat Dimuat</h3>
            <p className="text-xs leading-relaxed">{error}</p>
            <p className="text-xs text-rose-600/80">
              Pastikan Anda sudah menjalankan <code className="font-mono bg-rose-500/10 px-1.5 py-0.5 rounded">scripts/setup-awarding.sql</code> di Supabase SQL Editor.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={fetchAwarding}
          className="px-3.5 py-1.5 rounded-lg bg-white border border-rose-500/30 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Coba Lagi
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-2xl bg-[#faf8f5] border border-[#e5dfd3]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
              data.isOpen
                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/25'
                : 'bg-rose-500/10 text-rose-700 border-rose-500/25'
            }`}
          >
            {data.isOpen ? '🟢 Voting Dibuka' : '🔴 Voting Ditutup'}
          </span>

          <button
            type="button"
            disabled={toggling}
            onClick={handleToggleOpen}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer disabled:opacity-50 ${
              data.isOpen
                ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 border-rose-500/25'
                : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 border-emerald-500/25'
            }`}
          >
            {data.isOpen ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            <span>{data.isOpen ? 'Tutup Voting' : 'Buka Voting'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#d4af37]/10 text-[#2a241e] border border-[#e5dfd3] text-xs font-semibold transition cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Link Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#b38f24]" />
                <span>Salin Link /awarding</span>
              </>
            )}
          </button>

          <a
            href="/awarding"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#d4af37]/10 text-[#b38f24] border border-[#d4af37]/35 text-xs font-semibold transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Buka /awarding</span>
          </a>

          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b38f24] text-[#1f1b18] text-xs font-bold shadow-sm hover:brightness-105 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>

          <button
            type="button"
            onClick={fetchAwarding}
            title="Segarkan Data Awarding"
            className="p-2 rounded-xl bg-white hover:bg-[#d4af37]/10 text-[#b38f24] border border-[#e5dfd3] transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#faf8f5] border border-[#e5dfd3]">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#6e6358]/70">
            Total Staff Pemilih
          </p>
          <p className="text-2xl font-black text-[#2a241e] mt-1">{data.summary.totalStaff}</p>
          <p className="text-[10px] text-[#6e6358]/70 mt-0.5">Role staff aktif</p>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            Sudah Memilih
          </p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{data.summary.votedCount}</p>
          <p className="text-[10px] text-emerald-700/70 mt-0.5">Suara final tercatat</p>
        </div>
        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
            Belum Memilih
          </p>
          <p className="text-2xl font-black text-amber-700 mt-1">{data.summary.remainingCount}</p>
          <p className="text-[10px] text-amber-700/70 mt-0.5">Menunggu partisipasi</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#d4af37]/10 border border-[#d4af37]/30">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8e6f14]">
            Partisipasi
          </p>
          <p className="text-2xl font-black text-[#8e6f14] mt-1">
            {data.summary.participationRate}%
          </p>
          <p className="text-[10px] text-[#8e6f14]/80 mt-0.5">Dari total staff</p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5dfd3] pb-3">
        <div className="flex bg-[#faf8f5] border border-[#e5dfd3] p-1 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setSubTab('results')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
              subTab === 'results'
                ? 'bg-[#d4af37] text-[#1f1b18] font-bold shadow-xs'
                : 'text-[#6e6358] hover:text-[#2a241e]'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Rekap Pemenang &amp; Top 3</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('progress')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
              subTab === 'progress'
                ? 'bg-[#d4af37] text-[#1f1b18] font-bold shadow-xs'
                : 'text-[#6e6358] hover:text-[#2a241e]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Progres Pemilih ({data.summary.votedCount}/{data.summary.totalStaff})</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[#6e6358]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#b38f24]" />
          <span>Suara bersifat rahasia — pilihan individu tidak ditampilkan</span>
        </div>
      </div>

      {/* SUB-TAB 1: RESULTS */}
      {subTab === 'results' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.categories.map((catResult: AwardingCategoryResult) => {
            const isExpanded = Boolean(expandedCatIds[catResult.category.id]);
            const displayedList = isExpanded
              ? catResult.allCandidates
              : catResult.top3;

            return (
              <div
                key={catResult.category.id}
                className="rounded-2xl border border-[#e5dfd3] bg-[#faf8f5]/70 p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Category Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#8e6f14] font-bold text-xs flex items-center justify-center shrink-0">
                        {String(catResult.category.number).padStart(2, '0')}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-[#2a241e]">
                          {catResult.category.title}
                        </h3>
                        {catResult.category.description && (
                          <p className="text-[11px] text-[#6e6358] mt-0.5">
                            {catResult.category.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1.5">
                      {catResult.isTie && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-800 border border-amber-500/30">
                          Seri (Tie)
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-[#e5dfd3] text-[#6e6358]">
                        {catResult.totalVotes} suara
                      </span>
                    </div>
                  </div>

                  {/* Winner Banner */}
                  {catResult.winners.length > 0 ? (
                    <div className="p-3 rounded-xl bg-gradient-to-r from-[#d4af37]/20 via-[#d4af37]/10 to-transparent border border-[#d4af37]/35 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Crown className="w-4 h-4 text-[#b38f24] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#2a241e] truncate">
                            {catResult.winners.map((w) => w.name).join(' & ')}
                          </p>
                          <p className="text-[10px] text-[#6e6358] truncate">
                            {catResult.winners.map((w) => w.department).join(' · ')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-black text-[#8e6f14]">
                          {catResult.winners[0].votes} suara
                        </p>
                        <p className="text-[10px] text-[#6e6358]">
                          {catResult.winners[0].percentage}%
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-white border border-[#e5dfd3] text-xs text-[#6e6358]/70 text-center">
                      Belum ada suara masuk untuk kategori ini.
                    </div>
                  )}

                  {/* Top 3 / Expanded List */}
                  {displayedList.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {displayedList.map((cand) => (
                        <div key={cand.staffId} className="space-y-1">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-[10px] font-bold text-[#6e6358] w-5">
                                #{cand.rank}
                              </span>
                              <span className="font-semibold text-[#2a241e] truncate">
                                {cand.name}
                              </span>
                              <span className="text-[10px] text-[#6e6358]/80 truncate hidden sm:inline">
                                · {cand.department}
                              </span>
                            </div>
                            <span className="text-[11px] font-bold text-[#6e6358] shrink-0">
                              {cand.votes} ({cand.percentage}%)
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white border border-[#e5dfd3] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                cand.rank === 1
                                  ? 'bg-[#d4af37]'
                                  : cand.rank === 2
                                  ? 'bg-slate-400'
                                  : 'bg-amber-700/60'
                              }`}
                              style={{ width: `${cand.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {catResult.allCandidates.length > 3 && (
                  <button
                    type="button"
                    onClick={() => toggleExpand(catResult.category.id)}
                    className="w-full py-1.5 rounded-lg border border-[#e5dfd3] bg-white hover:bg-[#d4af37]/5 text-[11px] font-semibold text-[#6e6358] flex items-center justify-center gap-1 transition cursor-pointer"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        <span>Tampilkan Top 3</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        <span>Lihat Semua Suara ({catResult.allCandidates.length} kandidat)</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* SUB-TAB 2: VOTER PROGRESS */}
      {subTab === 'progress' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { key: 'all', label: `Semua (${data.summary.totalStaff})` },
                { key: 'voted', label: `Sudah Memilih (${data.summary.votedCount})` },
                { key: 'pending', label: `Belum Memilih (${data.summary.remainingCount})` },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    setProgressFilter(item.key as 'all' | 'voted' | 'pending')
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    progressFilter === item.key
                      ? 'bg-[#d4af37] text-[#1f1b18] border-[#b38f24] font-bold'
                      : 'bg-white text-[#6e6358] border-[#e5dfd3] hover:border-[#d4af37]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="relative sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#6e6358]/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama atau departemen..."
                value={progressSearch}
                onChange={(e) => setProgressSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#faf8f5] border border-[#e5dfd3] text-xs focus:outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#e5dfd3]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#faf8f5] border-b border-[#e5dfd3] text-[10px] uppercase tracking-wider text-[#6e6358]">
                  <th className="py-3 px-4">No</th>
                  <th className="py-3 px-4">Nama Staff</th>
                  <th className="py-3 px-4">Departemen</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Waktu Submit</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5dfd3] bg-white">
                {filteredProgress.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#6e6358]/70">
                      Tidak ada data staff yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  filteredProgress.map((voter, idx) => (
                    <tr key={voter.id} className="hover:bg-[#faf8f5]/60">
                      <td className="py-3 px-4 text-[#6e6358]">{idx + 1}</td>
                      <td className="py-3 px-4 font-semibold text-[#2a241e]">{voter.name}</td>
                      <td className="py-3 px-4 text-[#6e6358]">{voter.department}</td>
                      <td className="py-3 px-4">
                        {voter.hasVoted ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-700 border border-emerald-500/25">
                            <CheckCircle2 className="w-3 h-3" />
                            Sudah Memilih
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-700 border border-amber-500/25">
                            Belum Memilih
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-[#6e6358]">
                        {voter.votedAt
                          ? new Date(voter.votedAt).toLocaleString('id-ID')
                          : '-'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {voter.hasVoted ? (
                          <button
                            type="button"
                            disabled={resettingId === voter.id}
                            onClick={() => handleResetVoter(voter.id, voter.name)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 border border-rose-500/25 text-[11px] font-semibold transition disabled:opacity-50 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>{resettingId === voter.id ? 'Mereset...' : 'Reset Vote'}</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#6e6358]/50">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
