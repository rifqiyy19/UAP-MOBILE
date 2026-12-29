import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';

function readEnv(name) {
  const file = fs.readFileSync('.env', 'utf8');
  const line = file.split(/\r?\n/).find(
    x => x.trim().startsWith(name + '=')
  );
  return line ? line.substring(line.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '') : '';
}

const url = readEnv('EXPO_PUBLIC_SUPABASE_URL');
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.DEMO_USER_PASSWORD;

if (!url || !key || !password) {
  throw new Error('Konfigurasi Supabase atau password belum tersedia.');
}
if (password.length < 8) {
  throw new Error('Password minimal 8 karakter.');
}

const supabase = createClient(url, key, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const students = [
  'Ahmad Fauzan',
  'Siti Nurhaliza',
  'Muhammad Rizky',
  'Aulia Putri',
  'Dimas Pratama',
  'Nabila Safitri',
  'Fajar Ramadhan',
  'Intan Permata',
  'Reza Maulana',
  'Nadia Amelia',
  'Ilham Akbar',
  'Citra Lestari',
  'Bagas Saputra',
  'Zahra Khairunnisa',
  'Arif Setiawan',
  'Putri Maharani',
  'Rafi Hidayat',
  'Salsa Aprilia',
  'Yoga Pratama'
];

const institutions = [
  'Universitas Muhammadiyah Malang',
  'Universitas Brawijaya',
  'Universitas Negeri Malang',
  'Institut Teknologi Sepuluh Nopember',
  'Universitas Airlangga'
];

async function main() {
  console.log('\n===== MEMERIKSA AKUN =====');

  const { data: profileData, error: profileError } =
    await supabase
      .from('profiles')
      .select('id, full_name, email, role');

  if (profileError) throw profileError;

  let userProfiles = profileData.filter(p => p.role === 'user');

  console.log('Jumlah User saat ini:', userProfiles.length);

  if (userProfiles.length >= 20) {
    console.log('Target minimal 20 akun sudah terpenuhi.');
  }

  const { data: taskData, error: taskError } = await supabase
    .from('onboarding_tasks')
    .select('id, title, sort_order')
    .eq('is_active', true)
    .order('sort_order');

  if (taskError) throw taskError;
  if (!taskData?.length) {
    throw new Error('Tidak ditemukan tugas onboarding aktif.');
  }

  const { data: authData, error: authError } =
    await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 1000
    });

  if (authError) throw authError;

  const authUsers = new Map(
    authData.users.map(u => [u.email?.toLowerCase(), u])
  );

  const createdUsers = [];

  console.log('\n===== MEMBUAT AKUN =====');

  for (let i = 0; i < students.length && userProfiles.length < 20; i++) {
    const fullName = students[i];
    const email = `onboarding.demo${String(i + 1).padStart(2, '0')}@example.com`;

    let authUser = authUsers.get(email);

    if (authUser) {
      const existingProfile = userProfiles.find(
        p => p.id === authUser.id
      );

      if (!existingProfile) {
        throw new Error(
          `Akun ${email} sudah ada di Auth tetapi profilnya belum tersedia. Periksa trigger.`
        );
      }

      console.log('Sudah tersedia:', email);
      continue;
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        name: fullName
      }
    });

    if (error) {
      throw new Error(`Gagal membuat ${email}: ${error.message}`);
    }

    authUser = data.user;

    // Tunggu trigger pembuatan profil selesai.
    let profileCreated = false;

    for (let attempt = 0; attempt < 10; attempt++) {
      const { data: profile, error: checkError } = await supabase
        .from('profiles')
        .select('id, full_name, email, role')
        .eq('id', authUser.id)
        .maybeSingle();

      if (checkError) throw checkError;

      if (profile) {
        if (profile.role !== 'user') {
          throw new Error(`Role tidak sesuai untuk ${email}.`);
        }
        userProfiles.push(profile);
        profileCreated = true;
        break;
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }

    if (!profileCreated) {
      throw new Error(`Profil ${email} tidak dibuat oleh trigger.`);
    }

    authUsers.set(email, authUser);
    createdUsers.push(email);

    console.log('Berhasil:', fullName, '-', email);
  }

  if (userProfiles.length < 20) {
    throw new Error('Belum mencapai 20 akun User.');
  }

  console.log('\n===== MEMBUAT USER PROGRESS =====');

  const completionLevels = [16, 12, 9, 6, 3];
  let inserted = 0;

  for (let i = 0; i < userProfiles.length; i++) {
    const user = userProfiles[i];

    const { data: existing, error: existingError } = await supabase
      .from('user_progress')
      .select('task_id')
      .eq('user_id', user.id);

    if (existingError) throw existingError;

    const existingIds = new Set(existing.map(x => x.task_id));

    const completedCount = completionLevels[i % 5];

    const rows = taskData
      .filter(task => !existingIds.has(task.id))
      .map(task => {
        const index = taskData.findIndex(t => t.id === task.id);
        const completed = index < completedCount;

        return {
          user_id: user.id,
          task_id: task.id,
          is_completed: completed,
          completed_at: completed
            ? new Date(Date.now() - ((i + index) % 14) * 86400000).toISOString()
            : null
        };
      });

    if (rows.length) {
      const { error } = await supabase
        .from('user_progress')
        .insert(rows);

      if (error) throw error;
      inserted += rows.length;
    }

    console.log(
      `${user.full_name}: ${completedCount}/${taskData.length} tugas selesai`
    );
  }

  console.log('\n================================');
  console.log('PROSES SELESAI');
  console.log('Total akun User:', userProfiles.length);
  console.log('Akun baru dibuat:', createdUsers.length);
  console.log('Progress baru:', inserted);
  console.log('Total tugas aktif:', taskData.length);
  console.log('================================');
  console.log('Email akun baru:');
  createdUsers.forEach(email => console.log('-', email));
  console.log('Password akun baru: gunakan password yang dimasukkan saat eksekusi.');
}

main().catch(error => {
  console.error('\nPROSES GAGAL:', error.message);
  process.exitCode = 1;
});
