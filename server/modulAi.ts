import { GoogleGenAI, ThinkingLevel, Type, type Schema } from '@google/genai';
import type {
  ModulAjarContent,
  ModulInputData,
  RevisableSectionKey,
  RevisionActionType,
} from '../src/types/modul.ts';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY belum dikonfigurasi pada server. Silakan atur GEMINI_API_KEY di panel Secrets AI Studio.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientHighDemandError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err);
  const upper = raw.toUpperCase();
  return (
    upper.includes('503') ||
    upper.includes('UNAVAILABLE') ||
    upper.includes('HIGH DEMAND') ||
    upper.includes('OVERLOADED') ||
    upper.includes('DEADLINE_EXCEEDED') ||
    upper.includes('429') ||
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('FETCH FAILED') ||
    upper.includes('ECONNRESET')
  );
}

function parseRetryDelayMs(err: unknown): number | null {
  const raw = err instanceof Error ? err.message : String(err);
  const match = raw.match(/retry(?:Delay["']?\s*[:=]\s*["']?| in )(\d+(?:\.\d+)?)s/i);
  if (!match) return null;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  return Math.min(Math.max(Math.ceil(seconds * 1000), 2000), 9000);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateJsonWithRetry<T>(
  ai: GoogleGenAI,
  contents: string,
  responseSchema: Schema
): Promise<T> {
  const attempts: Array<{ model: string; useLowThinking: boolean; baseDelayMs: number }> = [
    { model: 'gemini-4-hydrogen', useLowThinking: true, baseDelayMs: 0 },
    { model: 'gemini-3.1-flash-lite', useLowThinking: false, baseDelayMs: 400 },
    { model: 'gemini-3.1-flash-lite', useLowThinking: false, baseDelayMs: 3500 },
    { model: 'gemini-4-hydrogen', useLowThinking: true, baseDelayMs: 4000 },
  ];

  let lastError: unknown;

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    if (attempt.baseDelayMs > 0) {
      const serverHintMs = i >= 2 ? parseRetryDelayMs(lastError) : null;
      await sleep(serverHintMs ?? attempt.baseDelayMs);
    }

    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema,
          ...(attempt.useLowThinking
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Model AI tidak mengembalikan data modul ajar. Silakan coba lagi.');
      }

      const cleanedText = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      return JSON.parse(cleanedText) as T;
    } catch (err) {
      lastError = err;
      if (!isTransientHighDemandError(err)) {
        throw err;
      }
    }
  }

  throw lastError;
}

const SYNTAX_BY_MODEL: Record<string, string> = {
  'Problem Based Learning (PBL)':
    'Sintaks PBL: (1) Orientasi peserta didik terhadap masalah, (2) Mengorganisasikan peserta didik untuk belajar, (3) Membimbing penyelidikan individu maupun kelompok, (4) Mengembangkan dan menyajikan hasil karya, (5) Menganalisis dan mengevaluasi proses pemecahan masalah.',
  'Project Based Learning (PjBL)':
    'Sintaks PjBL: (1) Pertanyaan mendasar, (2) Mendesain perencanaan proyek, (3) Menyusun jadwal pembuatan proyek, (4) Memonitor keaktifan dan perkembangan proyek, (5) Menguji hasil proyek, (6) Evaluasi pengalaman belajar.',
  'Discovery Learning':
    'Sintaks Discovery Learning: (1) Pemberian rangsangan (Stimulation), (2) Pernyataan/Identifikasi masalah (Problem Statement), (3) Pengumpulan data (Data Collection), (4) Pengolahan data (Data Processing), (5) Pembuktian (Verification), (6) Menarik simpulan/generalisasi (Generalization).',
  'Inquiry Learning':
    'Sintaks Inquiry Learning: (1) Orientasi masalah, (2) Merumuskan masalah, (3) Merumuskan hipotesis, (4) Mengumpulkan data, (5) Menguji hipotesis, (6) Merumuskan kesimpulan.',
  'Cooperative Learning':
    'Sintaks Cooperative Learning sesuai tipe: Jigsaw (kelompok asal -> kelompok ahli -> kembali ke kelompok asal saling mengajar -> evaluasi -> penghargaan); STAD (penyajian kelas -> kerja tim heterogen -> kuis individu -> skor peningkatan -> penghargaan tim); Think Pair Share (Think mandiri -> Pair diskusi berpasangan -> Share ke kelas -> konfirmasi); Numbered Heads Together (penomoran -> pertanyaan -> berpikir bersama -> panggil nomor acak & presentasi -> penguatan); Group Investigation (seleksi topik -> perencanaan -> investigasi -> analisis & sintesis -> presentasi & evaluasi).',
  'Contextual Teaching and Learning (CTL)':
    'Sintaks CTL: Konstruktivisme (Constructivism), Menemukan (Inquiry), Bertanya (Questioning), Masyarakat Belajar (Learning Community), Pemodelan (Modeling), Refleksi (Reflection), Penilaian Sebenarnya (Authentic Assessment).',
  'Direct Instruction':
    'Sintaks Direct Instruction: (1) Orientasi & penyampaian tujuan, (2) Presentasi & demonstrasi terstruktur, (3) Latihan terbimbing, (4) Pengecekan pemahaman & umpan balik, (5) Latihan mandiri.',
  'Differentiated Learning':
    'Sintaks Differentiated Learning: (1) Pemetaan kesiapan/minat/profil belajar, (2) Eksplorasi konten berdiferensiasi, (3) Aktivitas proses berjenjang (scaffolding), (4) Pembuatan & penyajian produk beragam, (5) Refleksi & umpan balik formatif.',
  'Experiential Learning':
    'Sintaks Experiential Learning: (1) Pengalaman konkret (Concrete Experience), (2) Observasi reflektif (Reflective Observation), (3) Konseptualisasi abstrak (Abstract Conceptualization), (4) Eksperimentasi aktif (Active Experimentation).',
  'Collaborative Learning':
    'Sintaks Collaborative Learning: (1) Pembentukan kelompok & kesepakatan peran, (2) Eksplorasi masalah bersama, (3) Negosiasi gagasan & penyusunan solusi kolaboratif, (4) Presentasi & telaah sejawat (Peer Review), (5) Refleksi proses kolaborasi.',
  'Case Based Learning':
    'Sintaks Case Based Learning: (1) Pengenalan kasus autentik, (2) Identifikasi fakta & isu kunci kasus, (3) Analisis konsep & perumusan alternatif solusi, (4) Diskusi/debat pengambilan keputusan kasus, (5) Generalisasi prinsip & refleksi.',
  'Flipped Classroom':
    'Sintaks Flipped Classroom: (1) Konfirmasi & klarifikasi pemahaman pra-kelas (telaah bahan ajar mandiri di asrama/rumah), (2) Pendalaman konsep melalui tantangan aplikatif di kelas, (3) Kolaborasi pemecahan masalah/praktik terbimbing, (4) Presentasi & umpan balik langsung guru, (5) Refleksi & tindak lanjut.',
};

function getSyntaxGuideForModel(modelName: string, subModel?: string): string {
  if (modelName === 'Cooperative Learning' && subModel) {
    return `WAJIB terapkan sintaks Cooperative Learning tipe ${subModel}: ${SYNTAX_BY_MODEL['Cooperative Learning']}`;
  }
  return (
    SYNTAX_BY_MODEL[modelName] ??
    `Terapkan tahapan sintaks resmi dan konkret sesuai model pembelajaran "${modelName}".`
  );
}

const SYSTEM_INSTRUCTION = `Anda adalah Pakar Kurikulum Madrasah & Sekolah di Pondok Pesantren Maskumambang.

ACUAN REGULASI & PEDAGOGI:
1. Untuk jenjang Madrasah (MI, MTs, MA, dan pendidikan keagamaan Kemenag): KMA Nomor 450 Tahun 2024, KMA Nomor 1503 Tahun 2025, serta Panduan Pembelajaran dan Asesmen Madrasah.
2. Untuk jenjang SMK (Kemendikdasmen/Kemendikbudristek): Regulasi Kurikulum Merdeka SMK yang berlaku (Keputusan Kepala BSKAP tentang Capaian Pembelajaran Fase E & Fase F), serta penguatan kompetensi kejuruan/vokasi, K3LH bila relevan, dan konteks dunia kerja/industri (DUDI).
3. Prinsip Pembelajaran Mendalam: berkesadaran (mindful), bermakna (meaningful), dan menggembirakan (joyful).

PRINSIP PENYUSUNAN MUTLAK:
1. Capaian Pembelajaran (CP) dari guru adalah sumber utama. JANGAN mengubah substansi CP.
2. Turunkan CP menjadi TP yang spesifik, terukur, realistis, serta selaras dengan KKTP, langkah kegiatan, asesmen, kisi-kisi, dan soal.
3. Kegiatan Inti WAJIB mengikuti sintaks model pembelajaran terpilih. Aktivitas Guru & Peserta Didik harus OPERASIONAL dan KONKRET sesuai topik, bukan kalimat generik.
4. Total alokasi waktu Pendahuluan + Inti + Penutup setiap pertemuan harus sesuai alokasi waktu guru.
5. Integrasikan nilai keislaman, akhlakul karimah, adab menuntut ilmu, kemandirian, kedisiplinan, dan kehidupan santri Maskumambang secara alami.
6. KEJUJURAN DALIL & REFERENSI: Jangan memaksakan dalil bila tidak relevan. JANGAN PERNAH mengarang ayat, hadis, nomor surah/ayat, atau referensi. Tandai "[Perlu Verifikasi Guru]" jika rujukan belum dapat dipastikan.
7. Jangan mengklaim dokumen telah disahkan resmi; sertakan catatan verifikasi guru. Gunakan Bahasa Indonesia akademik yang jelas dan komunikatif.`;

// Reusable schema fragments
const informasiUmumSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    identitasModul: {
      type: Type.OBJECT,
      properties: {
        namaMadrasah: { type: Type.STRING },
        namaGuru: { type: Type.STRING },
        mataPelajaran: { type: Type.STRING },
        jenjang: { type: Type.STRING },
        kelasFase: { type: Type.STRING },
        semester: { type: Type.STRING },
        tahunPelajaran: { type: Type.STRING },
        alokasiWaktu: { type: Type.STRING },
        jumlahPertemuan: { type: Type.INTEGER },
        topikMateri: { type: Type.STRING },
      },
      required: [
        'namaMadrasah',
        'namaGuru',
        'mataPelajaran',
        'jenjang',
        'kelasFase',
        'semester',
        'tahunPelajaran',
        'alokasiWaktu',
        'jumlahPertemuan',
        'topikMateri',
      ],
    },
    kompetensiAwal: { type: Type.STRING },
    karakteristikPesertaDidik: { type: Type.STRING },
    profilPelajarKarakter: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Profil Pelajar Pancasila, P5RA/Rahmatan lil Alamin, dan karakter santri Maskumambang.',
    },
    saranaPrasarana: {
      type: Type.OBJECT,
      properties: {
        media: { type: Type.ARRAY, items: { type: Type.STRING } },
        alatBahan: { type: Type.ARRAY, items: { type: Type.STRING } },
        sumberBelajar: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['media', 'alatBahan', 'sumberBelajar'],
    },
    targetPesertaDidik: { type: Type.STRING },
    modelPembelajaran: { type: Type.STRING },
    pendekatanMetode: {
      type: Type.OBJECT,
      properties: {
        pendekatan: { type: Type.ARRAY, items: { type: Type.STRING } },
        metode: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['pendekatan', 'metode'],
    },
  },
  required: [
    'identitasModul',
    'kompetensiAwal',
    'karakteristikPesertaDidik',
    'profilPelajarKarakter',
    'saranaPrasarana',
    'targetPesertaDidik',
    'modelPembelajaran',
    'pendekatanMetode',
  ],
};

const langkahPembelajaranSchema: Schema = {
  type: Type.ARRAY,
  description: 'Daftar pertemuan pembelajaran sejumlah jumlahPertemuan yang diminta.',
  items: {
    type: Type.OBJECT,
    properties: {
      pertemuanKe: { type: Type.INTEGER },
      judulPertemuan: { type: Type.STRING },
      alokasiWaktuPertemuan: { type: Type.STRING },
      pendahuluan: {
        type: Type.ARRAY,
        description: 'Wajib memuat salam & pembukaan, doa, cek kehadiran & kesiapan belajar, apersepsi, motivasi, dan penyampaian tujuan pembelajaran.',
        items: {
          type: Type.OBJECT,
          properties: {
            aspek: { type: Type.STRING },
            aktivitasGuru: { type: Type.STRING },
            aktivitasPesertaDidik: { type: Type.STRING },
            waktu: { type: Type.STRING },
          },
          required: ['aspek', 'aktivitasGuru', 'aktivitasPesertaDidik', 'waktu'],
        },
      },
      inti: {
        type: Type.OBJECT,
        properties: {
          namaModel: { type: Type.STRING },
          sintaks: {
            type: Type.ARRAY,
            description: 'Sintaks model pembelajaran terpilih dengan aktivitas guru dan peserta didik yang operasional, konkret, dan spesifik materi.',
            items: {
              type: Type.OBJECT,
              properties: {
                tahapanSintaks: { type: Type.STRING },
                aktivitasGuru: { type: Type.STRING },
                aktivitasPesertaDidik: { type: Type.STRING },
                alokasiWaktu: { type: Type.STRING },
              },
              required: ['tahapanSintaks', 'aktivitasGuru', 'aktivitasPesertaDidik', 'alokasiWaktu'],
            },
          },
        },
        required: ['namaModel', 'sintaks'],
      },
      penutup: {
        type: Type.ARRAY,
        description: 'Wajib memuat penyusunan kesimpulan, refleksi pembelajaran, umpan balik, tindak lanjut, informasi pembelajaran berikutnya, serta doa dan salam penutup.',
        items: {
          type: Type.OBJECT,
          properties: {
            aspek: { type: Type.STRING },
            aktivitasGuru: { type: Type.STRING },
            aktivitasPesertaDidik: { type: Type.STRING },
            waktu: { type: Type.STRING },
          },
          required: ['aspek', 'aktivitasGuru', 'aktivitasPesertaDidik', 'waktu'],
        },
      },
    },
    required: ['pertemuanKe', 'judulPertemuan', 'alokasiWaktuPertemuan', 'pendahuluan', 'inti', 'penutup'],
  },
};

const komponenIntiSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    capaianPembelajaran: { type: Type.STRING },
    tujuanPembelajaran: { type: Type.ARRAY, items: { type: Type.STRING } },
    kktp: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          kode: { type: Type.STRING },
          kriteria: { type: Type.STRING },
          indikator: { type: Type.STRING },
        },
        required: ['kode', 'kriteria', 'indikator'],
      },
    },
    pemahamanBermakna: { type: Type.STRING },
    pertanyaanPemantik: { type: Type.ARRAY, items: { type: Type.STRING } },
    materiPembelajaran: {
      type: Type.OBJECT,
      properties: {
        uraianMateri: { type: Type.STRING },
        integrasiNilaiPesantren: { type: Type.STRING },
        dalilAtauReferensiKeislaman: { type: Type.STRING },
      },
      required: ['uraianMateri', 'integrasiNilaiPesantren', 'dalilAtauReferensiKeislaman'],
    },
    mediaSumberBelajar: { type: Type.ARRAY, items: { type: Type.STRING } },
    langkahPembelajaran: langkahPembelajaranSchema,
    asesmenPembelajaran: {
      type: Type.OBJECT,
      properties: {
        asesmenAwal: { type: Type.STRING },
        asesmenFormatif: { type: Type.STRING },
        asesmenSumatif: { type: Type.STRING },
        teknikDanInstrumen: { type: Type.STRING },
      },
      required: ['asesmenAwal', 'asesmenFormatif', 'asesmenSumatif', 'teknikDanInstrumen'],
    },
    pengayaanRemedial: {
      type: Type.OBJECT,
      properties: {
        pengayaan: { type: Type.STRING },
        remedial: { type: Type.STRING },
      },
      required: ['pengayaan', 'remedial'],
    },
    refleksiGuru: { type: Type.ARRAY, items: { type: Type.STRING } },
    refleksiPesertaDidik: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    'capaianPembelajaran',
    'tujuanPembelajaran',
    'kktp',
    'pemahamanBermakna',
    'pertanyaanPemantik',
    'materiPembelajaran',
    'mediaSumberBelajar',
    'langkahPembelajaran',
    'asesmenPembelajaran',
    'pengayaanRemedial',
    'refleksiGuru',
    'refleksiPesertaDidik',
  ],
};

const lkpdSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    judul: { type: Type.STRING },
    tujuan: { type: Type.STRING },
    petunjukBelajar: { type: Type.ARRAY, items: { type: Type.STRING } },
    alatBahan: { type: Type.ARRAY, items: { type: Type.STRING } },
    tugasAktivitas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nomor: { type: Type.INTEGER },
          instruksi: { type: Type.STRING },
          ruangJawabanPanduan: { type: Type.STRING },
        },
        required: ['nomor', 'instruksi', 'ruangJawabanPanduan'],
      },
    },
  },
  required: ['judul', 'tujuan', 'petunjukBelajar', 'alatBahan', 'tugasAktivitas'],
};

const lampiranSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    ringkasanMateri: { type: Type.STRING },
    lkpd: lkpdSchema,
    instrumenAsesmen: {
      type: Type.OBJECT,
      properties: {
        deskripsi: { type: Type.STRING },
        aspekPenilaian: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              aspek: { type: Type.STRING },
              teknik: { type: Type.STRING },
              bentuk: { type: Type.STRING },
              waktu: { type: Type.STRING },
            },
            required: ['aspek', 'teknik', 'bentuk', 'waktu'],
          },
        },
      },
      required: ['deskripsi', 'aspekPenilaian'],
    },
    kisiKisiSoal: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nomor: { type: Type.INTEGER },
          tujuanPembelajaran: { type: Type.STRING },
          materi: { type: Type.STRING },
          indikatorSoal: { type: Type.STRING },
          levelKognitif: { type: Type.STRING },
          bentukSoal: { type: Type.STRING },
        },
        required: ['nomor', 'tujuanPembelajaran', 'materi', 'indikatorSoal', 'levelKognitif', 'bentukSoal'],
      },
    },
    soalEvaluasi: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nomor: { type: Type.INTEGER },
          bentuk: { type: Type.STRING },
          pertanyaan: { type: Type.STRING },
          pilihan: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['nomor', 'bentuk', 'pertanyaan'],
      },
    },
    kunciJawaban: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          nomor: { type: Type.INTEGER },
          jawaban: { type: Type.STRING },
          pedomanPenskoran: { type: Type.STRING },
        },
        required: ['nomor', 'jawaban', 'pedomanPenskoran'],
      },
    },
    rubrikPenilaian: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          kriteria: { type: Type.STRING },
          sangatBaik: { type: Type.STRING },
          baik: { type: Type.STRING },
          cukup: { type: Type.STRING },
          perluBimbingan: { type: Type.STRING },
        },
        required: ['kriteria', 'sangatBaik', 'baik', 'cukup', 'perluBimbingan'],
      },
    },
    glosarium: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          istilah: { type: Type.STRING },
          definisi: { type: Type.STRING },
        },
        required: ['istilah', 'definisi'],
      },
    },
    daftarPustaka: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'ringkasanMateri',
    'lkpd',
    'instrumenAsesmen',
    'kisiKisiSoal',
    'soalEvaluasi',
    'kunciJawaban',
    'rubrikPenilaian',
    'glosarium',
    'daftarPustaka',
  ],
};

const fullModulSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    informasiUmum: informasiUmumSchema,
    komponenInti: komponenIntiSchema,
    lampiran: lampiranSchema,
    catatanVerifikasi: { type: Type.STRING },
    pengesahan: {
      type: Type.OBJECT,
      properties: {
        tempatTanggal: { type: Type.STRING },
        kepalaMadrasah: { type: Type.STRING },
        nipKepala: { type: Type.STRING },
        guruMapel: { type: Type.STRING },
        nipGuru: { type: Type.STRING },
      },
      required: ['tempatTanggal', 'kepalaMadrasah', 'nipKepala', 'guruMapel', 'nipGuru'],
    },
  },
  required: ['informasiUmum', 'komponenInti', 'lampiran', 'catatanVerifikasi', 'pengesahan'],
};

function formatModelLabel(input: ModulInputData): string {
  if (input.modelPembelajaran === 'Cooperative Learning' && input.subModelCooperative) {
    return `Cooperative Learning (Tipe ${input.subModelCooperative})`;
  }
  if (input.modelPembelajaran === 'Model pembelajaran lainnya' && input.modelPembelajaranLainnya) {
    return input.modelPembelajaranLainnya;
  }
  return input.modelPembelajaran;
}

function buildInputContextPrompt(input: ModulInputData): string {
  const jenjangText =
    input.jenjang === 'Lainnya' && input.jenjangLainnya
      ? input.jenjangLainnya
      : input.jenjang;
  const modelFull = formatModelLabel(input);

  return `
DATA INPUT GURU:
- Nama Madrasah/Satuan Pendidikan: ${input.namaMadrasah}
- Nama Guru: ${input.namaGuru}
- Mata Pelajaran: ${input.mataPelajaran}
- Jenjang Pendidikan: ${jenjangText}
- Kelas/Fase: ${input.kelasFase}
- Semester: ${input.semester}
- Tahun Pelajaran: ${input.tahunPelajaran}
- Alokasi Waktu: ${input.alokasiWaktu}
- Jumlah Pertemuan: ${input.jumlahPertemuan}
- Topik/Materi Pembelajaran: ${input.topikMateri}
- Capaian Pembelajaran (CP) Asli (JANGAN UBAH SUBSTANSI): ${input.capaianPembelajaran}
- Karakteristik Peserta Didik: ${input.karakteristikPesertaDidik || 'Santri madrasah dengan beragam kesiapan belajar dan latar kepesantrenan (sesuaikan secara pedagogis)'}
- Kondisi dan Lingkungan Pembelajaran: ${input.kondisiLingkungan || 'Lingkungan pembelajaran madrasah di Pondok Pesantren Maskumambang'}
- Model Pembelajaran Terpilih: ${modelFull}
- Pendekatan Pembelajaran: ${input.pendekatanPembelajaran.length > 0 ? input.pendekatanPembelajaran.join(', ') : 'Pembelajaran Mendalam (Deep Learning)'}
- Metode Pembelajaran: ${input.metodePembelajaran || 'Ditentukan AI sesuai model dan karakteristik materi'}
- Media Pembelajaran: ${input.mediaPembelajaran || 'Ditentukan AI sesuai materi dan kondisi pesantren'}
- Pengaturan Pembelajaran Tambahan: ${input.pengaturanTambahan || 'Tidak ada catatan khusus tambahan'}
`.trim();
}

export async function generateFullModul(input: ModulInputData): Promise<ModulAjarContent> {
  const ai = getAiClient();
  const isSmk = input.jenjang === 'SMK';
  const regulatoryHint = isSmk
    ? 'Sesuaikan dengan regulasi Kurikulum Merdeka SMK Kementerian Pendidikan yang berlaku (Keputusan Kepala BSKAP tentang Capaian Pembelajaran Fase E/F dan panduan asesmen kejuruan), serta integrasikan karakter akhlak dan etos kerja santri Pondok Pesantren Maskumambang.'
    : 'Sesuaikan dengan regulasi madrasah Kemenag RI (KMA Nomor 450 Tahun 2024 dan KMA Nomor 1503 Tahun 2025) serta konteks Pondok Pesantren Maskumambang.';
  const kepalaPlaceholder = isSmk ? 'Kepala Sekolah (Isi Nama)' : 'Kepala Madrasah (Isi Nama)';

  const syntaxGuide = getSyntaxGuideForModel(input.modelPembelajaran, input.subModelCooperative);

  const prompt = `Susun sebuah Modul Ajar lengkap, operasional, sistematis, dan siap pakai untuk guru Pondok Pesantren Maskumambang berdasarkan data berikut:

${buildInputContextPrompt(input)}

SINTAKS MODEL TERPILIH:
${syntaxGuide}

KETENTUAN TAMBAHAN:
- ${regulatoryHint}
- Jumlah item dalam "langkahPembelajaran" harus TEPAT ${input.jumlahPertemuan} pertemuan.
- Setiap pertemuan WAJIB memiliki tahapan Pendahuluan (salam, doa, presensi/kesiapan, apersepsi, motivasi, penyampaian tujuan), Inti (harus mengikuti sintaks resmi model "${formatModelLabel(input)}"), dan Penutup (kesimpulan, refleksi, umpan balik, tindak lanjut, info pertemuan berikutnya, doa & salam penutup).
- Pada setiap baris langkah kegiatan, tulis Aktivitas Guru dan Aktivitas Peserta Didik secara konkret dan spesifik terhadap topik "${input.topikMateri}".
- Pastikan jumlah menit dalam Pendahuluan + Inti + Penutup pada setiap pertemuan selaras dengan alokasi waktu "${input.alokasiWaktu}".
- Susun soal evaluasi minimal 5 soal yang sesuai dengan kisi-kisi, lengkap dengan kunci jawaban dan pedoman penskoran.
- Isi "pengesahan.tempatTanggal" dengan format seperti "Gresik, ... ${new Date().getFullYear()}" (Maskumambang, Dukun, Gresik) dan isi "pengesahan.guruMapel" dengan "${input.namaGuru}", serta "pengesahan.kepalaMadrasah" dengan "${kepalaPlaceholder}" dan NIP dengan "-" jika belum diisi.
- Pastikan tidak ada ayat/hadis/referensi karangan; tandai "[Perlu Verifikasi Guru]" bila ada rujukan kitab/ayat/regulasi yang memerlukan verifikasi manual guru.`;

  const generated = await generateJsonWithRetry<ModulAjarContent>(ai, prompt, fullModulSchema);
  if (
    !generated ||
    !generated.informasiUmum ||
    !generated.informasiUmum.identitasModul ||
    !generated.komponenInti ||
    !generated.lampiran
  ) {
    throw new Error('Struktur modul ajar dari AI belum lengkap. Silakan coba generate kembali.');
  }
  return generated;
}

export interface ReviseSectionParams {
  currentModul: ModulAjarContent;
  input: ModulInputData;
  sectionKey: RevisableSectionKey;
  actionType: RevisionActionType;
  instruction?: string;
  newModel?: string;
  newSubModel?: string;
  newAlokasiWaktu?: string;
}

export async function reviseModulSection(params: ReviseSectionParams): Promise<{
  updatedPatch: Record<string, unknown>;
  updatedModelLabel?: string;
  updatedAlokasiWaktu?: string;
}> {
  const ai = getAiClient();
  const {
    currentModul,
    input,
    sectionKey,
    actionType,
    instruction,
    newModel,
    newSubModel,
    newAlokasiWaktu,
  } = params;

  let targetSchema: Schema;
  let sectionTitle = '';
  let currentSectionJson = '';

  switch (sectionKey) {
    case 'informasiUmum':
      sectionTitle = 'Bagian I: Informasi Umum';
      targetSchema = informasiUmumSchema;
      currentSectionJson = JSON.stringify(currentModul.informasiUmum);
      break;
    case 'tujuanKktpPemahaman':
      sectionTitle = 'Bagian II (A): Tujuan Pembelajaran, KKTP, Pemahaman Bermakna, Pertanyaan Pemantik';
      targetSchema = {
        type: Type.OBJECT,
        properties: {
          tujuanPembelajaran: { type: Type.ARRAY, items: { type: Type.STRING } },
          kktp: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                kode: { type: Type.STRING },
                kriteria: { type: Type.STRING },
                indikator: { type: Type.STRING },
              },
              required: ['kode', 'kriteria', 'indikator'],
            },
          },
          pemahamanBermakna: { type: Type.STRING },
          pertanyaanPemantik: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['tujuanPembelajaran', 'kktp', 'pemahamanBermakna', 'pertanyaanPemantik'],
      };
      currentSectionJson = JSON.stringify({
        tujuanPembelajaran: currentModul.komponenInti.tujuanPembelajaran,
        kktp: currentModul.komponenInti.kktp,
        pemahamanBermakna: currentModul.komponenInti.pemahamanBermakna,
        pertanyaanPemantik: currentModul.komponenInti.pertanyaanPemantik,
      });
      break;
    case 'materiPembelajaran':
      sectionTitle = 'Bagian II (B): Materi Pembelajaran, Media, dan Sumber Belajar';
      targetSchema = {
        type: Type.OBJECT,
        properties: {
          materiPembelajaran: {
            type: Type.OBJECT,
            properties: {
              uraianMateri: { type: Type.STRING },
              integrasiNilaiPesantren: { type: Type.STRING },
              dalilAtauReferensiKeislaman: { type: Type.STRING },
            },
            required: ['uraianMateri', 'integrasiNilaiPesantren', 'dalilAtauReferensiKeislaman'],
          },
          mediaSumberBelajar: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['materiPembelajaran', 'mediaSumberBelajar'],
      };
      currentSectionJson = JSON.stringify({
        materiPembelajaran: currentModul.komponenInti.materiPembelajaran,
        mediaSumberBelajar: currentModul.komponenInti.mediaSumberBelajar,
      });
      break;
    case 'langkahPembelajaran':
      sectionTitle = 'Bagian II (C): Langkah-Langkah Pembelajaran';
      targetSchema = {
        type: Type.OBJECT,
        properties: {
          langkahPembelajaran: langkahPembelajaranSchema,
        },
        required: ['langkahPembelajaran'],
      };
      currentSectionJson = JSON.stringify({
        langkahPembelajaran: currentModul.komponenInti.langkahPembelajaran,
      });
      break;
    case 'asesmenPengayaanRefleksi':
      sectionTitle = 'Bagian II (D): Asesmen Pembelajaran, Pengayaan & Remedial, serta Refleksi';
      targetSchema = {
        type: Type.OBJECT,
        properties: {
          asesmenPembelajaran: {
            type: Type.OBJECT,
            properties: {
              asesmenAwal: { type: Type.STRING },
              asesmenFormatif: { type: Type.STRING },
              asesmenSumatif: { type: Type.STRING },
              teknikDanInstrumen: { type: Type.STRING },
            },
            required: ['asesmenAwal', 'asesmenFormatif', 'asesmenSumatif', 'teknikDanInstrumen'],
          },
          pengayaanRemedial: {
            type: Type.OBJECT,
            properties: {
              pengayaan: { type: Type.STRING },
              remedial: { type: Type.STRING },
            },
            required: ['pengayaan', 'remedial'],
          },
          refleksiGuru: { type: Type.ARRAY, items: { type: Type.STRING } },
          refleksiPesertaDidik: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['asesmenPembelajaran', 'pengayaanRemedial', 'refleksiGuru', 'refleksiPesertaDidik'],
      };
      currentSectionJson = JSON.stringify({
        asesmenPembelajaran: currentModul.komponenInti.asesmenPembelajaran,
        pengayaanRemedial: currentModul.komponenInti.pengayaanRemedial,
        refleksiGuru: currentModul.komponenInti.refleksiGuru,
        refleksiPesertaDidik: currentModul.komponenInti.refleksiPesertaDidik,
      });
      break;
    case 'lkpd':
      sectionTitle = 'Bagian III (A): Lembar Kerja Peserta Didik (LKPD)';
      targetSchema = lkpdSchema;
      currentSectionJson = JSON.stringify(currentModul.lampiran.lkpd);
      break;
    case 'evaluasiKisiKunciRubrik':
      sectionTitle = 'Bagian III (B): Instrumen Asesmen, Kisi-Kisi, Soal Evaluasi, Kunci Jawaban, dan Rubrik';
      targetSchema = {
        type: Type.OBJECT,
        properties: {
          instrumenAsesmen: lampiranSchema.properties!.instrumenAsesmen,
          kisiKisiSoal: lampiranSchema.properties!.kisiKisiSoal,
          soalEvaluasi: lampiranSchema.properties!.soalEvaluasi,
          kunciJawaban: lampiranSchema.properties!.kunciJawaban,
          rubrikPenilaian: lampiranSchema.properties!.rubrikPenilaian,
        },
        required: ['instrumenAsesmen', 'kisiKisiSoal', 'soalEvaluasi', 'kunciJawaban', 'rubrikPenilaian'],
      };
      currentSectionJson = JSON.stringify({
        instrumenAsesmen: currentModul.lampiran.instrumenAsesmen,
        kisiKisiSoal: currentModul.lampiran.kisiKisiSoal,
        soalEvaluasi: currentModul.lampiran.soalEvaluasi,
        kunciJawaban: currentModul.lampiran.kunciJawaban,
        rubrikPenilaian: currentModul.lampiran.rubrikPenilaian,
      });
      break;
    case 'ringkasanGlosariumPustaka':
      sectionTitle = 'Bagian III (C): Ringkasan Materi, Glosarium, dan Daftar Pustaka';
      targetSchema = {
        type: Type.OBJECT,
        properties: {
          ringkasanMateri: { type: Type.STRING },
          glosarium: lampiranSchema.properties!.glosarium,
          daftarPustaka: lampiranSchema.properties!.daftarPustaka,
        },
        required: ['ringkasanMateri', 'glosarium', 'daftarPustaka'],
      };
      currentSectionJson = JSON.stringify({
        ringkasanMateri: currentModul.lampiran.ringkasanMateri,
        glosarium: currentModul.lampiran.glosarium,
        daftarPustaka: currentModul.lampiran.daftarPustaka,
      });
      break;
  }

  let actionPrompt = '';
  const effectiveModelLabel =
    actionType === 'ganti_model' && newModel
      ? newModel === 'Cooperative Learning' && newSubModel
        ? `Cooperative Learning (Tipe ${newSubModel})`
        : newModel
      : currentModul.informasiUmum.modelPembelajaran;

  const effectiveAlokasi =
    actionType === 'ubah_alokasi_waktu' && newAlokasiWaktu
      ? newAlokasiWaktu
      : currentModul.informasiUmum.identitasModul.alokasiWaktu;

  switch (actionType) {
    case 'regenerate':
      actionPrompt = `Susun ulang bagian "${sectionTitle}" agar lebih tajam, kontekstual, dan selaras dengan CP & TP yang ada.`;
      break;
    case 'perbaiki_bahasa':
      actionPrompt = `Perbaiki tata bahasa Indonesia akademik pada "${sectionTitle}" agar lebih komunikatif, rapi, baku sesuai EYD V, dan mudah dipahami guru madrasah tanpa mengubah substansi pedagogis.`;
      break;
    case 'tambah_aktivitas':
      actionPrompt = `Tambahkan aktivitas pembelajaran yang lebih kaya, interaktif, berorientasi pembelajaran mendalam (mindful, meaningful, joyful), dan operasional pada "${sectionTitle}", sambil tetap menjaga total alokasi waktu "${effectiveAlokasi}".`;
      break;
    case 'sederhanakan_kegiatan':
      actionPrompt = `Sederhanakan langkah aktivitas pada "${sectionTitle}" agar lebih praktis, ringkas, mudah dilaksanakan di kelas madrasah/pesantren, namun tetap mematuhi sintaks model "${effectiveModelLabel}" dan alokasi waktu "${effectiveAlokasi}".`;
      break;
    case 'kembangkan_lkpd':
      actionPrompt = `Kembangkan LKPD agar lebih aplikatif, memuat stimulus/konteks kehidupan santri Maskumambang, langkah kerja bertahap yang jelas, dan pertanyaan pemandu HOTS.`;
      break;
    case 'variasi_soal':
      actionPrompt = `Buat variasi baru untuk kisi-kisi, soal evaluasi (campuran HOTS kontekstual dan pemahaman konsep), kunci jawaban beserta pedoman penskoran, serta rubrik penilaian yang selaras dengan TP dan KKTP.`;
      break;
    case 'ubah_alokasi_waktu':
      actionPrompt = `Sesuaikan ulang seluruh pembagian durasi menit pada Pendahuluan, setiap sintaks Kegiatan Inti, dan Penutup pada "${sectionTitle}" agar total waktunya tepat sesuai alokasi waktu baru: "${effectiveAlokasi}" untuk ${currentModul.informasiUmum.identitasModul.jumlahPertemuan} pertemuan.`;
      break;
    case 'ganti_model':
      actionPrompt = `Susun ulang Kegiatan Inti (dan sesuaikan apersepsi/penutup bila perlu) agar sepenuhnya menerapkan sintaks resmi model pembelajaran baru: "${effectiveModelLabel}". Pastikan jumlah pertemuan tetap ${currentModul.informasiUmum.identitasModul.jumlahPertemuan} dan total alokasi waktu per pertemuan tetap "${effectiveAlokasi}".`;
      break;
  }

  const revisionModelName =
    actionType === 'ganti_model' && newModel ? newModel : input.modelPembelajaran;
  const revisionSubModel =
    actionType === 'ganti_model' && newSubModel ? newSubModel : input.subModelCooperative;

  const prompt = `Anda diminta merevisi HANYA bagian tertentu dari Modul Ajar yang sudah disetujui guru.

KONTEKS MODUL UTAMA:
- Madrasah: ${currentModul.informasiUmum.identitasModul.namaMadrasah}
- Mapel / Jenjang / Kelas: ${currentModul.informasiUmum.identitasModul.mataPelajaran} / ${currentModul.informasiUmum.identitasModul.jenjang} / ${currentModul.informasiUmum.identitasModul.kelasFase}
- Topik: ${currentModul.informasiUmum.identitasModul.topikMateri}
- Model Pembelajaran: ${effectiveModelLabel}
- Panduan Sintaks: ${getSyntaxGuideForModel(revisionModelName, revisionSubModel)}
- Alokasi Waktu: ${effectiveAlokasi}
- CP: ${currentModul.komponenInti.capaianPembelajaran}
- Tujuan Pembelajaran: ${currentModul.komponenInti.tujuanPembelajaran.join(' | ')}
- Kondisi Tambahan Guru: ${input.pengaturanTambahan || '-'}

BAGIAN YANG DIREVISI: ${sectionTitle}
TINDAKAN REVISI: ${actionPrompt}
${instruction ? `INSTRUKSI KHUSUS GURU: ${instruction}` : ''}

ISI BAGIAN SAAT INI (untuk dipertahankan konteksnya dan diperbaiki sesuai permintaan):
${currentSectionJson}

Hasilkan JSON sesuai skema hanya untuk bagian ini.`;

  const updatedPatch = await generateJsonWithRetry<Record<string, unknown>>(
    ai,
    prompt,
    targetSchema
  );

  return {
    updatedPatch,
    updatedModelLabel: actionType === 'ganti_model' ? effectiveModelLabel : undefined,
    updatedAlokasiWaktu: actionType === 'ubah_alokasi_waktu' ? effectiveAlokasi : undefined,
  };
}
