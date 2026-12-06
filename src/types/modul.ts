export type JenjangPendidikan = 'MI' | 'MTs' | 'MA' | 'SMK' | 'Lainnya';

export type CooperativeSubModel =
  | 'Jigsaw'
  | 'Student Teams Achievement Divisions (STAD)'
  | 'Think Pair Share'
  | 'Numbered Heads Together'
  | 'Group Investigation';

export const LEARNING_MODELS = [
  'Problem Based Learning (PBL)',
  'Project Based Learning (PjBL)',
  'Discovery Learning',
  'Inquiry Learning',
  'Cooperative Learning',
  'Contextual Teaching and Learning (CTL)',
  'Direct Instruction',
  'Differentiated Learning',
  'Experiential Learning',
  'Collaborative Learning',
  'Case Based Learning',
  'Flipped Classroom',
  'Model pembelajaran lainnya',
] as const;

export const COOPERATIVE_SUB_MODELS: CooperativeSubModel[] = [
  'Jigsaw',
  'Student Teams Achievement Divisions (STAD)',
  'Think Pair Share',
  'Numbered Heads Together',
  'Group Investigation',
];

export const LEARNING_APPROACHES = [
  'Pembelajaran Mendalam (Deep Learning)',
  'Pembelajaran Berdiferensiasi',
  'Pembelajaran Kontekstual',
  'Pembelajaran Berbasis HOTS',
  'Integrasi Literasi dan Numerasi',
] as const;

export const METHOD_PRESETS = [
  'Ditentukan AI (Otomatis sesuai model)',
  'Ceramah Interaktif, Diskusi, dan Tanya Jawab',
  'Diskusi Kelompok, Presentasi, dan Penugasan',
  'Demonstrasi, Praktik, dan Simulasi',
  'Studi Kasus, Debat Terbimbing, dan Refleksi',
  'Observasi, Eksperimen, dan Proyek Mini',
] as const;

export const MEDIA_PRESETS = [
  'Ditentukan AI (Otomatis sesuai materi)',
  'LKPD Cetak, Papan Tulis, dan Buku Teks Madrasah',
  'Slide Presentasi, Video Pembelajaran, dan LCD Proyektor',
  'Kitab Kuning / Al-Qur’an & Terjemah, Kartu Konsep, dan Papan Tulis',
  'Alat Peraga Konkret, Lingkungan Sekitar Pesantren, dan LKPD',
] as const;

export interface ModulInputData {
  namaMadrasah: string;
  namaGuru: string;
  mataPelajaran: string;
  jenjang: JenjangPendidikan;
  jenjangLainnya?: string;
  kelasFase: string;
  semester: 'Ganjil' | 'Genap';
  tahunPelajaran: string;
  alokasiWaktu: string;
  jumlahPertemuan: number;
  topikMateri: string;

  capaianPembelajaran: string;
  karakteristikPesertaDidik: string;
  kondisiLingkungan: string;
  modelPembelajaran: string;
  modelPembelajaranLainnya?: string;
  subModelCooperative?: CooperativeSubModel | '';
  pendekatanPembelajaran: string[];
  metodePembelajaran: string;
  mediaPembelajaran: string;
  pengaturanTambahan: string;
}

export interface IdentitasModulResult {
  namaMadrasah: string;
  namaGuru: string;
  mataPelajaran: string;
  jenjang: string;
  kelasFase: string;
  semester: string;
  tahunPelajaran: string;
  alokasiWaktu: string;
  jumlahPertemuan: number;
  topikMateri: string;
}

export interface SaranaPrasarana {
  media: string[];
  alatBahan: string[];
  sumberBelajar: string[];
}

export interface InformasiUmum {
  identitasModul: IdentitasModulResult;
  kompetensiAwal: string;
  karakteristikPesertaDidik: string;
  profilPelajarKarakter: string[];
  saranaPrasarana: SaranaPrasarana;
  targetPesertaDidik: string;
  modelPembelajaran: string;
  pendekatanMetode: {
    pendekatan: string[];
    metode: string[];
  };
}

export interface KktpItem {
  kode: string;
  kriteria: string;
  indikator: string;
}

export interface KegiatanTahapItem {
  aspek: string;
  aktivitasGuru: string;
  aktivitasPesertaDidik: string;
  waktu: string;
}

export interface SintaksIntiRow {
  tahapanSintaks: string;
  aktivitasGuru: string;
  aktivitasPesertaDidik: string;
  alokasiWaktu: string;
}

export interface PertemuanPembelajaran {
  pertemuanKe: number;
  judulPertemuan: string;
  alokasiWaktuPertemuan: string;
  pendahuluan: KegiatanTahapItem[];
  inti: {
    namaModel: string;
    sintaks: SintaksIntiRow[];
  };
  penutup: KegiatanTahapItem[];
}

export interface KomponenInti {
  capaianPembelajaran: string;
  tujuanPembelajaran: string[];
  kktp: KktpItem[];
  pemahamanBermakna: string;
  pertanyaanPemantik: string[];
  materiPembelajaran: {
    uraianMateri: string;
    integrasiNilaiPesantren: string;
    dalilAtauReferensiKeislaman: string;
  };
  mediaSumberBelajar: string[];
  langkahPembelajaran: PertemuanPembelajaran[];
  asesmenPembelajaran: {
    asesmenAwal: string;
    asesmenFormatif: string;
    asesmenSumatif: string;
    teknikDanInstrumen: string;
  };
  pengayaanRemedial: {
    pengayaan: string;
    remedial: string;
  };
  refleksiGuru: string[];
  refleksiPesertaDidik: string[];
}

export interface LkpdTugasItem {
  nomor: number;
  instruksi: string;
  ruangJawabanPanduan: string;
}

export interface InstrumenAsesmenRow {
  aspek: string;
  teknik: string;
  bentuk: string;
  waktu: string;
}

export interface KisiKisiRow {
  nomor: number;
  tujuanPembelajaran: string;
  materi: string;
  indikatorSoal: string;
  levelKognitif: string;
  bentukSoal: string;
}

export interface SoalEvaluasiItem {
  nomor: number;
  bentuk: string;
  pertanyaan: string;
  pilihan?: string[];
}

export interface KunciJawabanItem {
  nomor: number;
  jawaban: string;
  pedomanPenskoran: string;
}

export interface RubrikPenilaianRow {
  kriteria: string;
  sangatBaik: string;
  baik: string;
  cukup: string;
  perluBimbingan: string;
}

export interface GlosariumItem {
  istilah: string;
  definisi: string;
}

export interface LampiranModul {
  ringkasanMateri: string;
  lkpd: {
    judul: string;
    tujuan: string;
    petunjukBelajar: string[];
    alatBahan: string[];
    tugasAktivitas: LkpdTugasItem[];
  };
  instrumenAsesmen: {
    deskripsi: string;
    aspekPenilaian: InstrumenAsesmenRow[];
  };
  kisiKisiSoal: KisiKisiRow[];
  soalEvaluasi: SoalEvaluasiItem[];
  kunciJawaban: KunciJawabanItem[];
  rubrikPenilaian: RubrikPenilaianRow[];
  glosarium: GlosariumItem[];
  daftarPustaka: string[];
}

export interface PengesahanModul {
  tempatTanggal: string;
  kepalaMadrasah: string;
  nipKepala: string;
  guruMapel: string;
  nipGuru: string;
}

export interface ModulAjarContent {
  informasiUmum: InformasiUmum;
  komponenInti: KomponenInti;
  lampiran: LampiranModul;
  catatanVerifikasi: string;
  pengesahan: PengesahanModul;
}

export interface SavedModulRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  input: ModulInputData;
  content: ModulAjarContent;
}

export type RevisableSectionKey =
  | 'informasiUmum'
  | 'tujuanKktpPemahaman'
  | 'materiPembelajaran'
  | 'langkahPembelajaran'
  | 'asesmenPengayaanRefleksi'
  | 'lkpd'
  | 'evaluasiKisiKunciRubrik'
  | 'ringkasanGlosariumPustaka';

export type RevisionActionType =
  | 'regenerate'
  | 'perbaiki_bahasa'
  | 'tambah_aktivitas'
  | 'sederhanakan_kegiatan'
  | 'kembangkan_lkpd'
  | 'variasi_soal'
  | 'ubah_alokasi_waktu'
  | 'ganti_model';
