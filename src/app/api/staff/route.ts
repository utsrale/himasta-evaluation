import { NextResponse } from 'next/server';
import { getStaffList, getActivePeriods, getEvaluations, Staff, Period, Evaluation } from '@/lib/db';
import { canEvaluateInAngkatan, getAngkatanInfo } from '@/lib/angkatan-plotting';

function isEvaluatorEligible(evaluator: Staff, period: Period): boolean {
  if (period.type === 'magista_angkatan') {
    return evaluator.role === 'intern';
  }
  if (evaluator.role === 'intern') return false;
  if (period.type.startsWith('magista_')) {
    return evaluator.role === 'pht';
  }
  if (period.type === 'pleno') {
    return evaluator.role !== 'director_vice';
  }
  if (period.type === 'routine') {
    return true; // director_vice, pht, staff
  }
  return false;
}

function toSafeStaff(s: Staff) {
  const { email: _, ...rest } = s;
  const angkatan = getAngkatanInfo(s);
  return angkatan
    ? {
        ...rest,
        angkatanDivision: angkatan.division,
        isKoor: angkatan.isKoor,
        isKetuaPelaksana: angkatan.isKetuaPelaksana,
      }
    : rest;
}

function getTargetsForPeriod(
  evaluator: Staff,
  period: Period,
  staffList: Staff[],
  evaluations: Evaluation[]
) {
  const periodEvals = evaluations.filter((e) => e.periodId === period.id);
  const doneEvaluations = periodEvals.filter((e) => e.evaluatorId === evaluator.id);
  const doneTargetIds = new Set(doneEvaluations.map((e) => e.targetId));

  const isPleno = period.type === 'pleno';
  const isAngkatan = period.type === 'magista_angkatan';
  const isMagista = period.type.startsWith('magista_');

  let availableStaff: Staff[] = [];
  let totalTargets = 0;

  if (isAngkatan) {
    const allAngkatanTargets = staffList
      .filter((s) => s.role === 'intern' && canEvaluateInAngkatan(evaluator, s))
      .sort((a, b) => {
        const aKetua = getAngkatanInfo(a)?.isKetuaPelaksana ? 1 : 0;
        const bKetua = getAngkatanInfo(b)?.isKetuaPelaksana ? 1 : 0;
        if (aKetua !== bKetua) return bKetua - aKetua; // Ketua Pelaksana always first
        return a.name.localeCompare(b.name);
      });
    availableStaff = allAngkatanTargets.filter((s) => !doneTargetIds.has(s.id));
    totalTargets = allAngkatanTargets.length;
  } else if (isMagista) {
    const deptInterns = staffList.filter(
      (s) => s.role === 'intern' && s.department === evaluator.department
    );
    availableStaff = deptInterns.filter((s) => !doneTargetIds.has(s.id));
    totalTargets = deptInterns.length;
  } else if (isPleno) {
    if (evaluator.role === 'pht') {
      availableStaff = staffList.filter(
        (s) =>
          s.department === evaluator.department &&
          (s.role === 'staff' || (s.role === 'pht' && s.id !== evaluator.id)) &&
          !doneTargetIds.has(s.id)
      );
      totalTargets = staffList.filter(
        (s) =>
          s.department === evaluator.department &&
          (s.role === 'staff' || (s.role === 'pht' && s.id !== evaluator.id))
      ).length;
    } else {
      availableStaff = staffList.filter(
        (s) =>
          s.department === evaluator.department &&
          (s.role === 'pht' || (s.role === 'staff' && s.id !== evaluator.id)) &&
          !doneTargetIds.has(s.id)
      );
      totalTargets = staffList.filter(
        (s) =>
          s.department === evaluator.department &&
          (s.role === 'pht' || (s.role === 'staff' && s.id !== evaluator.id))
      ).length;
    }
  } else {
    // Routine
    if (evaluator.role === 'director_vice') {
      availableStaff = staffList.filter((s) => s.role === 'staff' && !doneTargetIds.has(s.id));
      totalTargets = staffList.filter((s) => s.role === 'staff').length;
    } else if (evaluator.role === 'pht') {
      availableStaff = staffList.filter(
        (s) => s.department === evaluator.department && s.role === 'staff' && !doneTargetIds.has(s.id)
      );
      totalTargets = staffList.filter(
        (s) => s.department === evaluator.department && s.role === 'staff'
      ).length;
    } else {
      availableStaff = staffList.filter(
        (s) =>
          s.department === evaluator.department &&
          s.role === 'staff' &&
          s.id !== evaluator.id &&
          !doneTargetIds.has(s.id)
      );
      totalTargets = staffList.filter(
        (s) => s.department === evaluator.department && s.role === 'staff' && s.id !== evaluator.id
      ).length;
    }
  }

  return {
    availableStaff,
    doneCount: doneEvaluations.length,
    totalTargets,
    isFinished: doneEvaluations.length >= totalTargets && totalTargets > 0,
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const evaluatorId = searchParams.get('evaluatorId');
    const requestedPeriodId = searchParams.get('periodId');

    const staffList = await getStaffList();
    const activePeriods = await getActivePeriods();

    // If initial query without evaluator credentials
    if (!email && !evaluatorId) {
      const publicStaffList = staffList.map(toSafeStaff);
      return NextResponse.json({
        staff: publicStaffList,
        activePeriod: activePeriods[0] || null,
        activePeriods: activePeriods,
      });
    }

    if (activePeriods.length === 0) {
      return NextResponse.json({ error: 'Tidak ada periode penilaian yang aktif saat ini.' }, { status: 400 });
    }

    // Find evaluator
    let evaluator: Staff | undefined;
    if (email) {
      evaluator = staffList.find((s) => s.email.trim().toLowerCase() === email.trim().toLowerCase());
    } else if (evaluatorId) {
      evaluator = staffList.find((s) => s.id === evaluatorId);
    }

    if (!evaluator) {
      return NextResponse.json({ error: 'Data penilai tidak ditemukan dengan email tersebut.' }, { status: 404 });
    }

    // Filter active periods eligible for this evaluator
    const eligiblePeriods = activePeriods.filter((p) => isEvaluatorEligible(evaluator!, p));

    if (eligiblePeriods.length === 0) {
      const errMessage =
        evaluator.role === 'intern'
          ? 'Saat ini belum ada periode Penilaian Magang Angkatan yang aktif.'
          : `Tidak ada periode penilaian aktif yang relevan untuk peran Anda (${evaluator.role}).`;
      return NextResponse.json({ error: errMessage }, { status: 403 });
    }

    // Load evaluations to calculate real progress per eligible period
    const allEvaluations = await getEvaluations();

    const eligiblePeriodsSummary = eligiblePeriods.map((p) => {
      const { doneCount, totalTargets, isFinished } = getTargetsForPeriod(
        evaluator!,
        p,
        staffList,
        allEvaluations
      );
      return {
        period: p,
        done: doneCount,
        total: totalTargets,
        isFinished,
      };
    });

    // Check if a specific period was requested or if user needs to select
    let targetPeriod: Period | undefined;
    if (requestedPeriodId) {
      targetPeriod = eligiblePeriods.find((p) => p.id === requestedPeriodId);
      if (!targetPeriod) {
        return NextResponse.json(
          { error: 'Periode yang dipilih tidak aktif atau Anda tidak memiliki akses untuk periode tersebut.' },
          { status: 400 }
        );
      }
    } else if (eligiblePeriods.length === 1) {
      targetPeriod = eligiblePeriods[0];
    } else {
      return NextResponse.json({
        evaluator: toSafeStaff(evaluator),
        needsPeriodSelection: true,
        eligiblePeriods: eligiblePeriodsSummary,
      });
    }

    // Calculate available staff and targets for the chosen targetPeriod
    const { availableStaff, doneCount, totalTargets, isFinished } = getTargetsForPeriod(
      evaluator,
      targetPeriod,
      staffList,
      allEvaluations
    );

    return NextResponse.json({
      staff: availableStaff.map(toSafeStaff),
      evaluator: toSafeStaff(evaluator),
      activePeriod: targetPeriod,
      eligiblePeriods: eligiblePeriodsSummary,
      progress: {
        done: doneCount,
        total: totalTargets,
        isFinished,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
