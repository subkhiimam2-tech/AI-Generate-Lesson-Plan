import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  ModulAjarContent,
  ModulInputData,
  RevisableSectionKey,
  RevisionActionType,
} from './src/types/modul.ts';
import { generateFullModul, reviseModulSection } from './server/modulAi.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_SECTIONS = new Set<RevisableSectionKey>([
  'informasiUmum',
  'tujuanKktpPemahaman',
  'materiPembelajaran',
  'langkahPembelajaran',
  'asesmenPengayaanRefleksi',
  'lkpd',
  'evaluasiKisiKunciRubrik',
  'ringkasanGlosariumPustaka',
]);

const VALID_ACTIONS = new Set<RevisionActionType>([
  'regenerate',
  'perbaiki_bahasa',
  'tambah_aktivitas',
  'sederhanakan_kegiatan',
  'kembangkan_lkpd',
  'variasi_soal',
  'ubah_alokasi_waktu',
  'ganti_model',
]);

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const upper = raw.toUpperCase();

  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 500, message: raw };
  }
  if (
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('403') ||
    upper.includes('401')
  ) {
    return {
      status: 403,
      message:
        'API Key Gemini tidak valid atau ditolak. Periksa kembali GEMINI_API_KEY pada panel Settings > Secrets.',
    };
  }
  if (
    upper.includes('503') ||
    upper.includes('UNAVAILABLE') ||
    upper.includes('HIGH DEMAND') ||
    upper.includes('OVERLOADED')
  ) {
    return {
      status: 503,
      message:
        'Layanan AI sedang mengalami lonjakan permintaan sementara (503). Sistem sudah mencoba ulang secara otomatis, silakan klik Generate kembali beberapa detik lagi.',
    };
  }
  if (upper.includes('RESOURCE_EXHAUSTED') || upper.includes('429')) {
    return {
      status: 429,
      message:
        'Kuota permintaan Gemini API sedang penuh atau batas paket gratis tercapai (429). Tunggu sekitar 15–30 detik lalu coba kembali, atau pilih API key dengan billing aktif melalui panel Settings > Secrets untuk kuota yang lebih tinggi.',
    };
  }
  return {
    status: 500,
    message: raw || 'Terjadi kesalahan saat memproses permintaan AI.',
  };
}

function validateModulInput(body: unknown): ModulInputData {
  if (!body || typeof body !== 'object') {
    throw new Error('Data masukan tidak valid.');
  }
  const data = body as Partial<ModulInputData>;
  const requiredStrings: Array<[keyof ModulInputData, string]> = [
    ['namaMadrasah', 'Nama Madrasah'],
    ['namaGuru', 'Nama Guru'],
    ['mataPelajaran', 'Mata Pelajaran'],
    ['kelasFase', 'Kelas/Fase'],
    ['alokasiWaktu', 'Alokasi Waktu'],
    ['topikMateri', 'Topik/Materi Pembelajaran'],
    ['capaianPembelajaran', 'Capaian Pembelajaran (CP)'],
    ['modelPembelajaran', 'Model Pembelajaran'],
  ];

  for (const [key, label] of requiredStrings) {
    const val = data[key];
    if (typeof val !== 'string' || val.trim().length === 0) {
      throw new Error(`Kolom "${label}" wajib diisi.`);
    }
  }

  const pertemuan = Number(data.jumlahPertemuan);
  if (!Number.isInteger(pertemuan) || pertemuan < 1 || pertemuan > 12) {
    throw new Error('Jumlah pertemuan harus berupa angka bulat antara 1 hingga 12.');
  }

  return {
    namaMadrasah: data.namaMadrasah!.trim(),
    namaGuru: data.namaGuru!.trim(),
    mataPelajaran: data.mataPelajaran!.trim(),
    jenjang: data.jenjang ?? 'MTs',
    jenjangLainnya: typeof data.jenjangLainnya === 'string' ? data.jenjangLainnya.trim() : '',
    kelasFase: data.kelasFase!.trim(),
    semester: data.semester === 'Genap' ? 'Genap' : 'Ganjil',
    tahunPelajaran: typeof data.tahunPelajaran === 'string' && data.tahunPelajaran.trim() ? data.tahunPelajaran.trim() : '2026/2027',
    alokasiWaktu: data.alokasiWaktu!.trim(),
    jumlahPertemuan: pertemuan,
    topikMateri: data.topikMateri!.trim(),
    capaianPembelajaran: data.capaianPembelajaran!.trim(),
    karakteristikPesertaDidik: typeof data.karakteristikPesertaDidik === 'string' ? data.karakteristikPesertaDidik.trim() : '',
    kondisiLingkungan: typeof data.kondisiLingkungan === 'string' ? data.kondisiLingkungan.trim() : '',
    modelPembelajaran: data.modelPembelajaran!.trim(),
    modelPembelajaranLainnya: typeof data.modelPembelajaranLainnya === 'string' ? data.modelPembelajaranLainnya.trim() : '',
    subModelCooperative: data.subModelCooperative ?? '',
    pendekatanPembelajaran: Array.isArray(data.pendekatanPembelajaran)
      ? data.pendekatanPembelajaran.filter((x): x is string => typeof x === 'string')
      : ['Pembelajaran Mendalam (Deep Learning)'],
    metodePembelajaran: typeof data.metodePembelajaran === 'string' ? data.metodePembelajaran.trim() : '',
    mediaPembelajaran: typeof data.mediaPembelajaran === 'string' ? data.mediaPembelajaran.trim() : '',
    pengaturanTambahan: typeof data.pengaturanTambahan === 'string' ? data.pengaturanTambahan.trim() : '',
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // Pembatas permintaan sederhana per IP agar kuota Gemini gratis tidak cepat habis.
  const RATE_WINDOW_MS = 60 * 60 * 1000;
  const RATE_MAX = Number(process.env.RATE_LIMIT_PER_HOUR) || 20;
  const hits = new Map<string, number[]>();
  setInterval(() => {
    const cutoff = Date.now() - RATE_WINDOW_MS;
    for (const [ip, ts] of hits) {
      const kept = ts.filter((t) => t > cutoff);
      if (kept.length) hits.set(ip, kept); else hits.delete(ip);
    }
  }, 10 * 60 * 1000).unref();
  app.use('/api/modul', (req, res, next) => {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((t) => t > now - RATE_WINDOW_MS);
    if (recent.length >= RATE_MAX) {
      res.status(429).json({
        error: `Batas penggunaan tercapai (${RATE_MAX} permintaan per jam per pengguna). Silakan coba lagi nanti.`,
      });
      return;
    }
    recent.push(now);
    hits.set(ip, recent);
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/modul/generate', async (req, res) => {
    try {
      const validatedInput = validateModulInput(req.body);
      const content = await generateFullModul(validatedInput);
      res.json({ content });
    } catch (err) {
      const parsed = formatApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  app.post('/api/modul/revise-section', async (req, res) => {
    try {
      const body = req.body as {
        currentModul?: ModulAjarContent;
        input?: ModulInputData;
        sectionKey?: RevisableSectionKey;
        actionType?: RevisionActionType;
        instruction?: string;
        newModel?: string;
        newSubModel?: string;
        newAlokasiWaktu?: string;
      };

      if (!body || !body.currentModul || !body.input) {
        res.status(400).json({ error: 'Data modul saat ini tidak lengkap.' });
        return;
      }
      if (!body.sectionKey || !VALID_SECTIONS.has(body.sectionKey)) {
        res.status(400).json({ error: 'Bagian modul yang akan direvisi tidak valid.' });
        return;
      }
      if (!body.actionType || !VALID_ACTIONS.has(body.actionType)) {
        res.status(400).json({ error: 'Jenis tindakan revisi tidak valid.' });
        return;
      }

      const result = await reviseModulSection({
        currentModul: body.currentModul,
        input: body.input,
        sectionKey: body.sectionKey,
        actionType: body.actionType,
        instruction: typeof body.instruction === 'string' ? body.instruction.trim() : undefined,
        newModel: typeof body.newModel === 'string' ? body.newModel.trim() : undefined,
        newSubModel: typeof body.newSubModel === 'string' ? body.newSubModel.trim() : undefined,
        newAlokasiWaktu: typeof body.newAlokasiWaktu === 'string' ? body.newAlokasiWaktu.trim() : undefined,
      });

      res.json(result);
    } catch (err) {
      const parsed = formatApiError(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Modul Ajar AI server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
