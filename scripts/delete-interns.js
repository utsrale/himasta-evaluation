const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const envPath = path.join(__dirname, '..', '.env.local');
if (!fs.existsSync(envPath)) {
  console.error('Error: .env.local file not found!');
  process.exit(1);
}

const env = {};
fs.readFileSync(envPath, 'utf-8')
  .split(/\r?\n/)
  .forEach((line) => {
    const idx = line.indexOf('=');
    if (idx > 0) {
      env[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
    }
  });

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: Supabase URL or Key missing in .env.local!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function countByRole() {
  const { data, error } = await supabase.from('staff').select('id, role');
  if (error) throw error;
  const counts = { director_vice: 0, pht: 0, staff: 0, intern: 0, other: 0 };
  for (const row of data || []) {
    if (row.role in counts) counts[row.role]++;
    else counts.other++;
  }
  return counts;
}

async function deleteInterns() {
  try {
    console.log('Before deletion:', await countByRole());

    const { data: interns, error: fetchErr } = await supabase
      .from('staff')
      .select('id')
      .eq('role', 'intern');

    if (fetchErr) throw fetchErr;

    const internIds = (interns || []).map((r) => r.id);
    console.log(`Found ${internIds.length} intern rows to delete.`);

    if (internIds.length === 0) {
      console.log('No intern rows found. Nothing to delete.');
      return;
    }

    // Delete evaluations referencing intern IDs in chunks of 50
    const chunkSize = 50;
    for (let i = 0; i < internIds.length; i += chunkSize) {
      const chunk = internIds.slice(i, i + chunkSize);

      const { error: evalErr1 } = await supabase
        .from('evaluations')
        .delete()
        .in('evaluatorId', chunk);
      if (evalErr1) throw evalErr1;

      const { error: evalErr2 } = await supabase
        .from('evaluations')
        .delete()
        .in('targetId', chunk);
      if (evalErr2) throw evalErr2;
    }
    console.log('Deleted evaluations referencing intern IDs.');

    // Delete intern rows from staff
    const { error: staffErr } = await supabase
      .from('staff')
      .delete()
      .eq('role', 'intern');
    if (staffErr) throw staffErr;

    console.log('After deletion:', await countByRole());
  } catch (err) {
    console.error('Failed to delete interns:', err);
    process.exit(1);
  }
}

deleteInterns();
