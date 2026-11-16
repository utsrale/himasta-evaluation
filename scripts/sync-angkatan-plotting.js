const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const { createClient } = require('@supabase/supabase-js');

const rootDir = path.join(__dirname, '..');
const envPath = path.join(rootDir, '.env.local');

if (!fs.existsSync(envPath)) {
  console.error('Error: .env.local file not found!');
  process.exit(1);
}

const dotenvContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
dotenvContent.split('\n').forEach((line) => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    env[parts[0].trim()] = parts.slice(1).join('=').trim();
  }
});

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const excelPath = path.join(rootDir, 'Plottingan Magang Akt Niskala 26.xlsx');
if (!fs.existsSync(excelPath)) {
  console.error('Error: Plottingan Magang Akt Niskala 26.xlsx not found!');
  process.exit(1);
}

async function main() {
  const wb = XLSX.readFile(excelPath);
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  let currentDiv = '';
  const divisions = [];
  const entries = [];
  const seenNims = new Set();
  const seenEmails = new Set();

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row[0] && String(row[0]).trim()) {
      currentDiv = String(row[0]).trim();
      if (!divisions.includes(currentDiv)) {
        divisions.push(currentDiv);
      }
    }

    const rawName = String(row[2] || '').trim();
    const nim = String(row[3] || '').trim();
    const email = String(row[4] || '').trim().toLowerCase();

    if (!rawName && !nim && !email) continue;
    if (!currentDiv || !rawName || !nim || !email) {
      throw new Error(`Incomplete row at index ${i}: ${JSON.stringify(row)}`);
    }
    if (seenNims.has(nim)) {
      throw new Error(`Duplicate NIM found: ${nim}`);
    }
    if (seenEmails.has(email)) {
      throw new Error(`Duplicate email found: ${email}`);
    }
    seenNims.add(nim);
    seenEmails.add(email);

    const isKoor = /\(koor\)/i.test(rawName);
    const cleanName = rawName.replace(/\s*\(koor\)\s*/gi, '').trim();
    const isKetuaPelaksana = currentDiv === 'Ketua Pelaksana';

    entries.push({
      nim,
      name: cleanName,
      division: currentDiv,
      isKoor,
      isKetuaPelaksana,
      email,
    });
  }

  console.log(`Parsed ${entries.length} interns across ${divisions.length} divisions.`);

  // 1. Generate src/lib/angkatan-plotting.ts
  const plottingMap = {};
  for (const e of entries) {
    plottingMap[e.nim] = {
      nim: e.nim,
      name: e.name,
      division: e.division,
      isKoor: e.isKoor,
      isKetuaPelaksana: e.isKetuaPelaksana,
    };
  }

  const tsContent = `// Auto-generated from Plottingan Magang Akt Niskala 26.xlsx by scripts/sync-angkatan-plotting.js
import type { Staff } from './db';

export interface AngkatanPlottingEntry {
  nim: string;
  name: string;
  division: string;
  isKoor: boolean;
  isKetuaPelaksana: boolean;
}

export const ANGKATAN_DIVISIONS = ${JSON.stringify(divisions, null, 2)} as const;

export const ANGKATAN_PLOTTING_BY_NIM: Record<string, AngkatanPlottingEntry> = ${JSON.stringify(plottingMap, null, 2)};

export function getInternNim(staff: Pick<Staff, 'id' | 'jabatan'>): string | null {
  const m = staff.id.match(/\\d{14}/) || staff.jabatan.match(/\\d{14}/);
  return m ? m[0] : null;
}

export function getAngkatanInfo(
  staff: Pick<Staff, 'id' | 'jabatan' | 'role'>
): AngkatanPlottingEntry | null {
  if (staff.role !== 'intern') return null;
  const nim = getInternNim(staff);
  if (!nim) return null;
  return ANGKATAN_PLOTTING_BY_NIM[nim] || null;
}

export function canEvaluateInAngkatan(
  evaluator: Pick<Staff, 'id' | 'jabatan' | 'role'>,
  target: Pick<Staff, 'id' | 'jabatan' | 'role'>
): boolean {
  if (evaluator.role !== 'intern' || target.role !== 'intern') return false;
  if (evaluator.id === target.id) return false;

  const evalInfo = getAngkatanInfo(evaluator);
  const targetInfo = getAngkatanInfo(target);
  if (!evalInfo || !targetInfo) return false;

  // Ketua Pelaksana evaluates all interns and is evaluated by all interns
  if (evalInfo.isKetuaPelaksana || targetInfo.isKetuaPelaksana) return true;

  return evalInfo.division === targetInfo.division;
}
`;

  const outTsPath = path.join(rootDir, 'src', 'lib', 'angkatan-plotting.ts');
  fs.writeFileSync(outTsPath, tsContent, 'utf-8');
  console.log(`Generated ${outTsPath}`);

  // 2. Update emails in Supabase staff table
  const { data: dbInterns, error: fetchErr } = await supabase
    .from('staff')
    .select('*')
    .eq('role', 'intern');

  if (fetchErr) {
    throw fetchErr;
  }

  const dbByNim = new Map();
  for (const s of dbInterns || []) {
    const m = s.id.match(/\d{14}/) || s.jabatan.match(/\d{14}/);
    if (m) dbByNim.set(m[0], s);
  }

  let updatedCount = 0;
  let unchangedCount = 0;
  const rowsToUpdate = [];
  for (const e of entries) {
    const dbRow = dbByNim.get(e.nim);
    if (!dbRow) {
      throw new Error(`Intern NIM ${e.nim} (${e.name}) not found in Supabase staff table!`);
    }
    if (dbRow.email.toLowerCase() !== e.email) {
      rowsToUpdate.push({
        id: dbRow.id,
        name: dbRow.name,
        jabatan: dbRow.jabatan,
        department: dbRow.department,
        role: dbRow.role,
        email: e.email,
      });
    } else {
      unchangedCount++;
    }
  }

  const chunkSize = 50;
  for (let i = 0; i < rowsToUpdate.length; i += chunkSize) {
    const chunk = rowsToUpdate.slice(i, i + chunkSize);
    const { error: updErr } = await supabase
      .from('staff')
      .upsert(chunk, { onConflict: 'id' });
    if (updErr) {
      throw new Error(`Failed batch upserting emails: ${updErr.message}`);
    }
    updatedCount += chunk.length;
  }

  console.log(`Supabase email sync complete: ${updatedCount} updated, ${unchangedCount} already matched.`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
