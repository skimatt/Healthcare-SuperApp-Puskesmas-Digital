// File: backend/src/index.ts
import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Inisialisasi Supabase Admin Client di sisi backend
// Gunakan service_role key untuk akses penuh
const supabaseUrl = process.env.SUPABASE_URL as string;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY as string;

// Pastikan variabel lingkungan ada
if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Endpoint utama
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'Welcome to the Healthcare SuperApp API!' });
});

// Endpoint untuk mendapatkan semua data pasien
app.get('/api/v1/pasien', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('pasien')
      .select('*, profiles(full_name, email)');

    if (error) {
      throw error;
    }
    res.status(200).json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint untuk menambahkan data pasien baru
app.post('/api/v1/pasien', async (req: Request, res: Response) => {
  const { full_name, email, password, birth_date, address, nik } = req.body;

  try {
    // 1. Buat user baru di Supabase Auth menggunakan Admin Client
    const { data: userData, error: userError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Konfirmasi email secara otomatis
      user_metadata: { full_name: full_name },
    });

    if (userError) {
      throw userError;
    }
    
    // User ID dari pengguna yang baru dibuat
    const userId = userData.user.id;
    
    // 2. Tambahkan entri ke tabel 'pasien'
    const { data: pasienData, error: pasienError } = await supabaseAdmin
      .from('pasien')
      .insert({ pasien_id: userId, birth_date, address, nik })
      .select();

    if (pasienError) {
      throw pasienError;
    }
    
    // 3. Tambahkan entri ke tabel 'profiles' secara eksplisit
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({ id: userId, full_name, email, role: 'pasien' })
      .select();

    if (profileError) {
      throw profileError;
    }

    res.status(201).json({ 
      message: 'Patient created successfully.',
      user: userData.user,
      pasien: pasienData[0],
      profile: profileData[0]
    });

  } catch (error: any) {
    console.error('Error creating new patient:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint untuk memperbarui data pasien
app.put('/api/v1/pasien/:id', async (req: Request, res: Response) => {
  const { birth_date, address, nik } = req.body;
  const { id } = req.params;

  try {
    const { data, error } = await supabaseAdmin
      .from('pasien')
      .update({ birth_date, address, nik })
      .eq('pasien_id', id)
      .select();

    if (error) {
      throw error;
    }
    res.status(200).json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint untuk menghapus data pasien
app.delete('/api/v1/pasien/:id', async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    // 1. Hapus entri dari tabel 'pasien'
    const { error: pasienError } = await supabaseAdmin
      .from('pasien')
      .delete()
      .eq('pasien_id', id);

    if (pasienError) {
      throw pasienError;
    }

    // 2. Hapus entri dari tabel 'profiles'
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .delete()
      .eq('id', id);

    if (profileError) {
      throw profileError;
    }
    
    // 3. Hapus pengguna dari Supabase Auth
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id);

    if (authError) {
      throw authError;
    }

    res.status(204).json({ message: 'Patient deleted successfully.' });

  } catch (error: any) {
    console.error('Error deleting patient:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`🚀 Server is running on http://localhost:${port}`);
});
