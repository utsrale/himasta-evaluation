import { NextResponse } from 'next/server';
import { getStaffById, getActivePeriod, getPeriodById, addEvaluation, Period } from '@/lib/db';
import { canEvaluateInAngkatan } from '@/lib/angkatan-plotting';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      periodId,
      evaluatorId,
      targetId,
      scoreSikap,
      scoreKomunikasi,
      scoreImprovement,
      scoreProfesionalisme,
      scoreLeadership,
      scorePlenoRespect,
      scorePlenoDisiplin,
      scorePlenoAktifProker,
      scorePlenoKepanitiaan,
      scorePlenoPartisipasiLain,
      scorePlenoKomunikasiGrup,
      scorePlenoTanggungJawab,
    } = body;

    // Validate fields
    if (!evaluatorId || !targetId) {
      return NextResponse.json({ error: 'Data penilai dan staf yang dinilai harus lengkap.' }, { status: 400 });
    }

    let activePeriod: Period | undefined;
    if (periodId) {
      const p = await getPeriodById(periodId);
      if (p && p.status === 'active') {
        activePeriod = p;
      } else {
        return NextResponse.json({ error: 'Periode penilaian tidak ditemukan atau sudah tidak aktif.' }, { status: 400 });
      }
    } else {
      activePeriod = await getActivePeriod();
    }

    if (!activePeriod) {
      return NextResponse.json({ error: 'Tidak ada periode penilaian yang aktif saat ini.' }, { status: 400 });
    }

    const isPleno = activePeriod.type === 'pleno';
    const isAngkatan = activePeriod.type === 'magista_angkatan';
    const isMagista = activePeriod.type.startsWith('magista_');

    if (isPleno) {
      const scores = [
        scorePlenoRespect,
        scorePlenoDisiplin,
        scorePlenoAktifProker,
        scorePlenoKepanitiaan,
        scorePlenoPartisipasiLain,
        scorePlenoKomunikasiGrup,
        scorePlenoTanggungJawab,
      ];
      if (scores.some((s) => typeof s !== 'number' || s < 1 || s > 10)) {
        return NextResponse.json({ error: 'Nilai indikator Pleno harus berupa angka antara 1 sampai 10.' }, { status: 400 });
      }
    } else {
      const scores = [scoreSikap, scoreKomunikasi, scoreImprovement, scoreProfesionalisme, scoreLeadership];
      if (scores.some((s) => typeof s !== 'number' || s < 1 || s > 10)) {
        return NextResponse.json({ error: 'Nilai indikator harus berupa angka antara 1 sampai 10.' }, { status: 400 });
      }
    }

    const evaluator = await getStaffById(evaluatorId);
    const target = await getStaffById(targetId);

    if (!evaluator) {
      return NextResponse.json({ error: 'Penilai tidak ditemukan.' }, { status: 404 });
    }
    if (!target) {
      return NextResponse.json({ error: 'Peserta/staf yang dinilai tidak ditemukan.' }, { status: 404 });
    }

    // Validate self-evaluation: self-evaluation is not allowed
    if (evaluatorId === targetId) {
      return NextResponse.json({ error: 'Penilaian diri sendiri tidak diperbolehkan.' }, { status: 403 });
    }

    if (isAngkatan) {
      if (evaluator.role !== 'intern' || target.role !== 'intern') {
        return NextResponse.json({ error: 'Pada periode Magang Angkatan, penilaian dilakukan antar peserta magang.' }, { status: 403 });
      }
      if (!canEvaluateInAngkatan(evaluator, target)) {
        return NextResponse.json({ error: 'Anda hanya diperbolehkan menilai rekan satu divisi angkatan Anda atau Ketua Pelaksana.' }, { status: 403 });
      }
    } else {
      // Validate department restriction for non-angkatan periods
      if (evaluator.role !== 'director_vice' && evaluator.department !== target.department) {
        return NextResponse.json({ error: 'Anda hanya diperbolehkan menilai anggota dari departemen Anda sendiri.' }, { status: 403 });
      }

      if (isMagista) {
        if (evaluator.role !== 'pht') {
          return NextResponse.json({ error: 'Hanya PHT yang diperbolehkan menilai peserta MAGISTA departemen.' }, { status: 403 });
        }
        if (target.role !== 'intern') {
          return NextResponse.json({ error: 'Pada periode MAGISTA, hanya peserta magang yang dapat dinilai.' }, { status: 403 });
        }
      } else if (isPleno) {
        if (evaluator.role === 'director_vice') {
          return NextResponse.json({ error: 'Director & Vice Director tidak melakukan penilaian pada periode Rapat Pleno.' }, { status: 403 });
        }

        if (evaluator.role === 'staff') {
          if (target.role !== 'staff' && target.role !== 'pht') {
            return NextResponse.json({ error: 'Staf hanya diperbolehkan menilai staf lain atau PHT pada periode Rapat Pleno.' }, { status: 403 });
          }
        } else if (evaluator.role === 'pht') {
          if (target.role !== 'staff' && target.role !== 'pht') {
            return NextResponse.json({ error: 'PHT hanya diperbolehkan menilai staf atau PHT lain pada periode Rapat Pleno.' }, { status: 403 });
          }
        }
      } else {
        if (evaluator.role === 'intern') {
          return NextResponse.json({ error: 'Peserta magang tidak melakukan penilaian pada periode evaluasi rutin.' }, { status: 403 });
        }
        // Validate target role: only 'staff' role can be evaluated in routine periods
        if (target.role !== 'staff') {
          return NextResponse.json({ error: 'Hanya staf yang dapat dinilai.' }, { status: 403 });
        }
      }
    }

    // Insert evaluation
    const evaluation = await addEvaluation({
      periodId: activePeriod.id,
      evaluatorId,
      targetId,
      scoreSikap: isPleno ? 0 : scoreSikap,
      scoreKomunikasi: isPleno ? 0 : scoreKomunikasi,
      scoreImprovement: isPleno ? 0 : scoreImprovement,
      scoreProfesionalisme: isPleno ? 0 : scoreProfesionalisme,
      scoreLeadership: isPleno ? 0 : scoreLeadership,
      scorePlenoRespect: isPleno ? scorePlenoRespect : 0,
      scorePlenoDisiplin: isPleno ? scorePlenoDisiplin : 0,
      scorePlenoAktifProker: isPleno ? scorePlenoAktifProker : 0,
      scorePlenoKepanitiaan: isPleno ? scorePlenoKepanitiaan : 0,
      scorePlenoPartisipasiLain: isPleno ? scorePlenoPartisipasiLain : 0,
      scorePlenoKomunikasiGrup: isPleno ? scorePlenoKomunikasiGrup : 0,
      scorePlenoTanggungJawab: isPleno ? scorePlenoTanggungJawab : 0,
    });

    return NextResponse.json({ success: true, evaluation });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Gagal menyimpan penilaian.' }, { status: 500 });
  }
}
