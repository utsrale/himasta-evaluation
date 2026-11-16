import { NextResponse } from 'next/server';
import { getStaffList, getEvaluations, getPeriods } from '@/lib/db';
import { isValidPasscode } from '@/lib/auth';
import { getAngkatanInfo } from '@/lib/angkatan-plotting';
import * as XLSX from 'xlsx';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const periodId = searchParams.get('periodId');
    const token = searchParams.get('token');

    // Check passcode auth (passed as query param since it's a file download link)
    if (!token || !isValidPasscode(token)) {
      return new Response('Unauthorized', { status: 401 });
    }

    if (!periodId) {
      return new Response('Parameter periodId diperlukan.', { status: 400 });
    }

    const periods = await getPeriods();
    const period = periods.find((p) => p.id === periodId);
    if (!period) {
      return new Response('Periode tidak ditemukan.', { status: 404 });
    }

    const staffList = await getStaffList();
    const evaluations = await getEvaluations(periodId);

    const isPleno = period.type === 'pleno';
    const isAngkatan = period.type === 'magista_angkatan';

    // 1. Prepare Data_Rapi (Raw Evaluations)
    const rawData = evaluations
      .filter((e) => e.evaluatorId !== e.targetId)
      .map((e, index) => {
      const evaluator = staffList.find((s) => s.id === e.evaluatorId);
      const target = staffList.find((s) => s.id === e.targetId);
      const evalAngk = evaluator && isAngkatan ? getAngkatanInfo(evaluator) : null;
      const targetAngk = target && isAngkatan ? getAngkatanInfo(target) : null;

      const overall = isPleno ? (
        (e.scorePlenoRespect || 0) +
        (e.scorePlenoDisiplin || 0) +
        (e.scorePlenoAktifProker || 0) +
        (e.scorePlenoKepanitiaan || 0) +
        (e.scorePlenoPartisipasiLain || 0) +
        (e.scorePlenoKomunikasiGrup || 0) +
        (e.scorePlenoTanggungJawab || 0)
      ) / 7 : (
        e.scoreSikap +
        e.scoreKomunikasi +
        e.scoreImprovement +
        e.scoreProfesionalisme +
        e.scoreLeadership
      ) / 5;

      const baseInfo = {
        'No': index + 1,
        'Waktu Submit': new Date(e.createdAt).toLocaleString('id-ID'),
        'Nama Penilai': evaluator ? evaluator.name : 'Unknown',
        'Departemen Penilai': evaluator
          ? (isAngkatan ? (evalAngk ? `${evalAngk.division} · ${evaluator.department}` : evaluator.department) : evaluator.department)
          : 'Unknown',
        'Jabatan Penilai': evaluator
          ? (isAngkatan ? (evalAngk?.isKetuaPelaksana ? 'Ketua Pelaksana' : (evalAngk?.isKoor ? 'Koordinator Divisi' : 'Anggota Divisi')) : evaluator.jabatan)
          : 'Unknown',
        'Staf yang Dinilai': target ? target.name : 'Unknown',
        'Departemen Staf': target
          ? (isAngkatan ? (targetAngk ? `${targetAngk.division} · ${target.department}` : target.department) : target.department)
          : 'Unknown',
      };

      if (isPleno) {
        return {
          ...baseInfo,
          'Respect & Peduli terhadap Teman': e.scorePlenoRespect || 0,
          'Disiplin Kehadiran Rapat/Kegiatan': e.scorePlenoDisiplin || 0,
          'Aktif Proker/Non-Proker Dept': e.scorePlenoAktifProker || 0,
          'Kontribusi Kepanitiaan Besar': e.scorePlenoKepanitiaan || 0,
          'Partisipasi Dept Lain': e.scorePlenoPartisipasiLain || 0,
          'Komunikasi & Respons Grup': e.scorePlenoKomunikasiGrup || 0,
          'Tanggung Jawab Amanah': e.scorePlenoTanggungJawab || 0,
          'Rata-rata Nilai': Math.round(overall * 100) / 100,
        };
      } else {
        return {
          ...baseInfo,
          'Sikap & Etika': e.scoreSikap,
          'Kerjasama & Komunikasi': e.scoreKomunikasi,
          'Self Improvement': e.scoreImprovement,
          'Profesionalisme': e.scoreProfesionalisme,
          'Leadership': e.scoreLeadership,
          'Rata-rata Nilai': Math.round(overall * 100) / 100,
        };
      }
    });

    // 2. Prepare Ranking
    const targetRolesForRanking = isPleno
      ? ['staff', 'pht']
      : isAngkatan
      ? ['intern']
      : ['staff'];

    const rankings = staffList.filter((s) => targetRolesForRanking.includes(s.role)).map((staff) => {
      const staffEvals = evaluations.filter((e) => e.targetId === staff.id && e.evaluatorId !== staff.id);
      const staffEvaluators = staffEvals.map((e) => ({
        eval: e,
        evaluator: staffList.find((s) => s.id === e.evaluatorId),
      })).filter(item => item.evaluator !== undefined);

      const staffGroup = staffEvaluators.filter(item => item.evaluator!.role === 'staff');
      const phtGroup = staffEvaluators.filter(item => item.evaluator!.role === 'pht');
      const directorGroup = staffEvaluators.filter(item => item.evaluator!.role === 'director_vice');

      const calcGroupAvg = (group: typeof staffEvaluators) => {
        if (group.length === 0) return null;
        const sum = group.reduce((acc, curr) => {
          const evalAvg = isPleno ? (
            (curr.eval.scorePlenoRespect || 0) +
            (curr.eval.scorePlenoDisiplin || 0) +
            (curr.eval.scorePlenoAktifProker || 0) +
            (curr.eval.scorePlenoKepanitiaan || 0) +
            (curr.eval.scorePlenoPartisipasiLain || 0) +
            (curr.eval.scorePlenoKomunikasiGrup || 0) +
            (curr.eval.scorePlenoTanggungJawab || 0)
          ) / 7 : (
            curr.eval.scoreSikap +
            curr.eval.scoreKomunikasi +
            curr.eval.scoreImprovement +
            curr.eval.scoreProfesionalisme +
            curr.eval.scoreLeadership
          ) / 5;
          return acc + evalAvg;
        }, 0);
        return sum / group.length;
      };

      const avgStaff = calcGroupAvg(staffGroup);
      const avgPht = calcGroupAvg(phtGroup);
      const avgDirector = calcGroupAvg(directorGroup);

      // Calculate final score: simple average for pleno & angkatan, weighted for routine
      let finalScore = 0;
      if (isPleno) {
        if (staffEvals.length > 0) {
          const sumOfEvals = staffEvals.reduce((acc, curr) => {
            const evalAvg = (
              (curr.scorePlenoRespect || 0) +
              (curr.scorePlenoDisiplin || 0) +
              (curr.scorePlenoAktifProker || 0) +
              (curr.scorePlenoKepanitiaan || 0) +
              (curr.scorePlenoPartisipasiLain || 0) +
              (curr.scorePlenoKomunikasiGrup || 0) +
              (curr.scorePlenoTanggungJawab || 0)
            ) / 7;
            return acc + evalAvg;
          }, 0);
          finalScore = sumOfEvals / staffEvals.length;
        }
      } else if (isAngkatan) {
        if (staffEvals.length > 0) {
          const sumOfEvals = staffEvals.reduce((acc, curr) => {
            const evalAvg = (
              curr.scoreSikap +
              curr.scoreKomunikasi +
              curr.scoreImprovement +
              curr.scoreProfesionalisme +
              curr.scoreLeadership
            ) / 5;
            return acc + evalAvg;
          }, 0);
          finalScore = sumOfEvals / staffEvals.length;
        }
      } else {
        let totalWeight = 0;
        let weightedSum = 0;

        if (avgStaff !== null) {
          totalWeight += 0.4;
          weightedSum += avgStaff * 0.4;
        }
        if (avgPht !== null) {
          totalWeight += 0.5;
          weightedSum += avgPht * 0.5;
        }
        if (avgDirector !== null) {
          totalWeight += 0.1;
          weightedSum += avgDirector * 0.1;
        }

        finalScore = totalWeight > 0 ? (weightedSum / totalWeight) : 0;
      }

      // Determine category
      let category = 'Belum Dinilai';
      const hasEvaluations = (isPleno || isAngkatan) ? staffEvals.length > 0 : (avgStaff !== null || avgPht !== null || avgDirector !== null);
      if (hasEvaluations) {
        if (finalScore >= 8.5) category = 'Sangat Baik';
        else if (finalScore >= 7.0) category = 'Baik';
        else if (finalScore >= 5.5) category = 'Cukup';
        else if (finalScore >= 4.0) category = 'Kurang';
        else category = 'Sangat Kurang';
      }

      const angk = isAngkatan ? getAngkatanInfo(staff) : null;
      const avgSikap = staffEvals.length > 0 ? Math.round((staffEvals.reduce((s, e) => s + e.scoreSikap, 0) / staffEvals.length) * 100) / 100 : null;
      const avgKomunikasi = staffEvals.length > 0 ? Math.round((staffEvals.reduce((s, e) => s + e.scoreKomunikasi, 0) / staffEvals.length) * 100) / 100 : null;
      const avgImprovement = staffEvals.length > 0 ? Math.round((staffEvals.reduce((s, e) => s + e.scoreImprovement, 0) / staffEvals.length) * 100) / 100 : null;
      const avgProfesionalisme = staffEvals.length > 0 ? Math.round((staffEvals.reduce((s, e) => s + e.scoreProfesionalisme, 0) / staffEvals.length) * 100) / 100 : null;
      const avgLeadership = staffEvals.length > 0 ? Math.round((staffEvals.reduce((s, e) => s + e.scoreLeadership, 0) / staffEvals.length) * 100) / 100 : null;

      return {
        name: staff.name,
        department: staff.department,
        division: angk?.division || staff.department,
        nim: angk?.nim || '',
        jabatan: angk
          ? (angk.isKetuaPelaksana ? 'Ketua Pelaksana' : (angk.isKoor ? 'Koordinator Divisi' : 'Anggota Divisi'))
          : staff.jabatan,
        countStaff: staffGroup.length,
        avgStaff: avgStaff !== null ? Math.round(avgStaff * 100) / 100 : null,
        countPht: phtGroup.length,
        avgPht: avgPht !== null ? Math.round(avgPht * 100) / 100 : null,
        countDirector: directorGroup.length,
        avgDirector: avgDirector !== null ? Math.round(avgDirector * 100) / 100 : null,
        avgSikap,
        avgKomunikasi,
        avgImprovement,
        avgProfesionalisme,
        avgLeadership,
        totalEvaluations: staffEvals.length,
        finalScore: Math.round(finalScore * 100) / 100,
        category,
        individualScores: isPleno ? staffEvals.map(curr => {
            return (
              (curr.scorePlenoRespect || 0) +
              (curr.scorePlenoDisiplin || 0) +
              (curr.scorePlenoAktifProker || 0) +
              (curr.scorePlenoKepanitiaan || 0) +
              (curr.scorePlenoPartisipasiLain || 0) +
              (curr.scorePlenoKomunikasiGrup || 0) +
              (curr.scorePlenoTanggungJawab || 0)
            ) / 7;
        }) : [],
      };
    });

    // Sort by score
    rankings.sort((a, b) => b.finalScore - a.finalScore || a.name.localeCompare(b.name));

    const rankingRows = rankings.map((r, index) => {
      if (isAngkatan) {
        return {
          'Rank': r.totalEvaluations > 0 ? index + 1 : '-',
          'Nama Peserta': r.name,
          'NIM': r.nim,
          'Divisi Angkatan': r.division,
          'Departemen Asal': r.department,
          'Peran': r.jabatan,
          'Sikap & Etika': r.avgSikap !== null ? r.avgSikap : '-',
          'Kerjasama & Komunikasi': r.avgKomunikasi !== null ? r.avgKomunikasi : '-',
          'Self Improvement': r.avgImprovement !== null ? r.avgImprovement : '-',
          'Profesionalisme': r.avgProfesionalisme !== null ? r.avgProfesionalisme : '-',
          'Leadership': r.avgLeadership !== null ? r.avgLeadership : '-',
          'Total Penilai': r.totalEvaluations,
          'Nilai Akhir (Rata-rata)': r.totalEvaluations > 0 ? r.finalScore : '-',
          'Kategori Performa': r.category,
        };
      }

      const baseRow: any = {
        'Rank': r.totalEvaluations > 0 ? index + 1 : '-',
        'Nama Staf': r.name,
        'Departemen': r.department,
        'Jabatan': r.jabatan,
      };
      
      if (isPleno) {
        baseRow['Total Penilai'] = r.totalEvaluations;
        baseRow['Nilai Akhir (Rata-rata)'] = r.totalEvaluations > 0 ? r.finalScore : '-';
        baseRow['Kategori Performa'] = r.category;
        
        r.individualScores.forEach((score, i) => {
          baseRow[`Penilai ${i + 1}`] = Math.round(score * 100) / 100;
        });
      } else {
        baseRow['Rata-rata Nilai Staff (40%)'] = r.avgStaff !== null ? r.avgStaff : '-';
        baseRow['Jumlah Penilai Staff'] = r.countStaff;
        baseRow['Rata-rata Nilai PHT (50%)'] = r.avgPht !== null ? r.avgPht : '-';
        baseRow['Jumlah Penilai PHT'] = r.countPht;
        baseRow['Rata-rata Nilai Dir/Wadir (10%)'] = r.avgDirector !== null ? r.avgDirector : '-';
        baseRow['Jumlah Penilai Dir/Wadir'] = r.countDirector;
        baseRow['Total Penilai'] = r.totalEvaluations;
        baseRow['Nilai Akhir (Weighted)'] = r.totalEvaluations > 0 ? r.finalScore : '-';
        baseRow['Kategori Performa'] = r.category;
      }
      
      return baseRow;
    });

    // Generate sheet and workbook
    const wb = XLSX.utils.book_new();
    const wsRank = XLSX.utils.json_to_sheet(rankingRows);
    XLSX.utils.book_append_sheet(wb, wsRank, 'Ranking Keseluruhan');

    // 3. Add per-department / per-division ranking sheets
    const departments = Array.from(
      new Set(rankings.map((r) => (isAngkatan ? r.division : r.department)))
    ).sort();
    for (const dept of departments) {
      const deptRankings = rankings
        .filter((r) => (isAngkatan ? r.division : r.department) === dept)
        .sort((a, b) => b.finalScore - a.finalScore || a.name.localeCompare(b.name));

      const deptRows = deptRankings.map((r, index) => {
        if (isAngkatan) {
          return {
            'Rank': r.totalEvaluations > 0 ? index + 1 : '-',
            'Nama Peserta': r.name,
            'NIM': r.nim,
            'Departemen Asal': r.department,
            'Peran': r.jabatan,
            'Sikap & Etika': r.avgSikap !== null ? r.avgSikap : '-',
            'Kerjasama & Komunikasi': r.avgKomunikasi !== null ? r.avgKomunikasi : '-',
            'Self Improvement': r.avgImprovement !== null ? r.avgImprovement : '-',
            'Profesionalisme': r.avgProfesionalisme !== null ? r.avgProfesionalisme : '-',
            'Leadership': r.avgLeadership !== null ? r.avgLeadership : '-',
            'Total Penilai': r.totalEvaluations,
            'Nilai Akhir (Rata-rata)': r.totalEvaluations > 0 ? r.finalScore : '-',
            'Kategori Performa': r.category,
          };
        }

        const baseRow: any = {
          'Rank': r.totalEvaluations > 0 ? index + 1 : '-',
          'Nama Staf': r.name,
          'Jabatan': r.jabatan,
        };

        if (isPleno) {
          baseRow['Total Penilai'] = r.totalEvaluations;
          baseRow['Nilai Akhir (Rata-rata)'] = r.totalEvaluations > 0 ? r.finalScore : '-';
          baseRow['Kategori Performa'] = r.category;
          
          r.individualScores.forEach((score, i) => {
            baseRow[`Penilai ${i + 1}`] = Math.round(score * 100) / 100;
          });
        } else {
          baseRow['Rata-rata Nilai Staff (40%)'] = r.avgStaff !== null ? r.avgStaff : '-';
          baseRow['Jumlah Penilai Staff'] = r.countStaff;
          baseRow['Rata-rata Nilai PHT (50%)'] = r.avgPht !== null ? r.avgPht : '-';
          baseRow['Jumlah Penilai PHT'] = r.countPht;
          baseRow['Rata-rata Nilai Dir/Wadir (10%)'] = r.avgDirector !== null ? r.avgDirector : '-';
          baseRow['Jumlah Penilai Dir/Wadir'] = r.countDirector;
          baseRow['Total Penilai'] = r.totalEvaluations;
          baseRow['Nilai Akhir (Weighted)'] = r.totalEvaluations > 0 ? r.finalScore : '-';
          baseRow['Kategori Performa'] = r.category;
        }

        return baseRow;
      });

      // Sheet name max 31 chars in Excel
      const sheetName = dept.length > 31 ? dept.substring(0, 31) : dept;
      const wsDept = XLSX.utils.json_to_sheet(deptRows);
      XLSX.utils.book_append_sheet(wb, wsDept, sheetName);
    }

    const wsRaw = XLSX.utils.json_to_sheet(rawData);
    XLSX.utils.book_append_sheet(wb, wsRaw, 'Data Rapi');

    const fileBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    const periodSlug = period.name.replace(/\s+/g, '_');
    const filename = `Rekap_Penilaian_HIMASTA_${periodSlug}.xlsx`;

    return new Response(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    return new Response(error.message || 'Gagal mengekspor file.', { status: 500 });
  }
}
