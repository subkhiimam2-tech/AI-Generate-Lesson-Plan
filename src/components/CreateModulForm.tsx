import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, Check, Loader2, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import {
  COOPERATIVE_SUB_MODELS,
  LEARNING_APPROACHES,
  LEARNING_MODELS,
  MEDIA_PRESETS,
  METHOD_PRESETS,
  type CooperativeSubModel,
  type JenjangPendidikan,
  type ModulInputData,
} from '../types/modul';

interface CreateModulFormProps {
  isGenerating: boolean;
  errorMessage: string | null;
  onSubmit: (data: ModulInputData) => void;
  onCancel: () => void;
}

const INITIAL_STATE: ModulInputData = {
  namaMadrasah: 'Pondok Pesantren Maskumambang',
  namaGuru: '',
  mataPelajaran: '',
  jenjang: 'MTs',
  jenjangLainnya: '',
  kelasFase: '',
  semester: 'Ganjil',
  tahunPelajaran: '2026/2027',
  alokasiWaktu: '2 x 40 menit (80 menit)',
  jumlahPertemuan: 1,
  topikMateri: '',
  capaianPembelajaran: '',
  karakteristikPesertaDidik: '',
  kondisiLingkungan: '',
  modelPembelajaran: 'Problem Based Learning (PBL)',
  modelPembelajaranLainnya: '',
  subModelCooperative: 'Think Pair Share',
  pendekatanPembelajaran: ['Pembelajaran Mendalam (Deep Learning)', 'Pembelajaran Kontekstual'],
  metodePembelajaran: METHOD_PRESETS[0],
  mediaPembelajaran: MEDIA_PRESETS[0],
  pengaturanTambahan: '',
};

export function CreateModulForm({
  isGenerating,
  errorMessage,
  onSubmit,
  onCancel,
}: CreateModulFormProps) {
  const [form, setForm] = useState<ModulInputData>(INITIAL_STATE);
  const [customMethod, setCustomMethod] = useState(false);
  const [customMedia, setCustomMedia] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const toggleApproach = (approach: string) => {
    setForm((prev) => {
      const exists = prev.pendekatanPembelajaran.includes(approach);
      if (exists) {
        return {
          ...prev,
          pendekatanPembelajaran: prev.pendekatanPembelajaran.filter((item) => item !== approach),
        };
      }
      return {
        ...prev,
        pendekatanPembelajaran: [...prev.pendekatanPembelajaran, approach],
      };
    });
  };

  const fillExamplePreset = () => {
    setCustomMethod(false);
    setCustomMedia(false);
    setValidationError(null);
    setForm({
      namaMadrasah: 'Pondok Pesantren Maskumambang',
      namaGuru: 'Ustadz Ahmad Fauzi, S.Pd.I.',
      mataPelajaran: 'Fikih',
      jenjang: 'MTs',
      jenjangLainnya: '',
      kelasFase: 'VII / Fase D',
      semester: 'Ganjil',
      tahunPelajaran: '2026/2027',
      alokasiWaktu: '2 x 40 menit (80 menit)',
      jumlahPertemuan: 2,
      topikMateri: 'Thaharah (Bersuci dari Hadats dan Najis) dalam Kehidupan Santri',
      capaianPembelajaran:
        'Peserta didik menganalisis ketentuan bersuci (thaharah) dari hadats dan najis serta mempraktikkan tata cara wudhu, tayamum, dan mandi wajib sesuai tuntunan syariat sebagai wujud kepedulian terhadap kesucian diri dan lingkungan.',
      karakteristikPesertaDidik:
        'Santri mukim kelas VII dengan kemampuan baca tulis Al-Qur’an yang beragam; terbiasa hidup mandiri di asrama dan membutuhkan pengaitan langsung dengan praktik bersuci sehari-hari di pesantren.',
      kondisiLingkungan:
        'Ruang kelas madrasah yang terhubung dengan area tempat wudhu masjid pesantren untuk praktik langsung.',
      modelPembelajaran: 'Problem Based Learning (PBL)',
      modelPembelajaranLainnya: '',
      subModelCooperative: 'Think Pair Share',
      pendekatanPembelajaran: [
        'Pembelajaran Mendalam (Deep Learning)',
        'Pembelajaran Kontekstual',
        'Pembelajaran Berbasis HOTS',
      ],
      metodePembelajaran: METHOD_PRESETS[0],
      mediaPembelajaran: MEDIA_PRESETS[0],
      pengaturanTambahan:
        'Sertakan studi kasus penggunaan air secara hemat dan adab menjaga kebersihan kamar mandi asrama.',
    });
  };

  const validateAndSubmit = () => {
    setValidationError(null);

    if (!form.namaMadrasah.trim() || !form.namaGuru.trim() || !form.mataPelajaran.trim()) {
      setValidationError('Mohon lengkapi Nama Madrasah, Nama Guru, dan Mata Pelajaran.');
      return;
    }
    if (!form.kelasFase.trim() || !form.alokasiWaktu.trim() || !form.topikMateri.trim()) {
      setValidationError('Mohon lengkapi Kelas/Fase, Alokasi Waktu, dan Topik/Materi Pembelajaran.');
      return;
    }
    if (form.jenjang === 'Lainnya' && !form.jenjangLainnya?.trim()) {
      setValidationError('Mohon tuliskan nama Jenjang Pendidikan pada kolom Lainnya.');
      return;
    }
    if (
      form.modelPembelajaran === 'Model pembelajaran lainnya' &&
      !form.modelPembelajaranLainnya?.trim()
    ) {
      setValidationError('Mohon tuliskan nama Model Pembelajaran lainnya.');
      return;
    }
    if (!form.capaianPembelajaran.trim() || form.capaianPembelajaran.trim().length < 15) {
      setValidationError(
        'Mohon masukkan Capaian Pembelajaran (CP) secara lengkap sebagai dasar penyusunan modul.'
      );
      return;
    }

    onSubmit(form);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    validateAndSubmit();
  };

  const combinedError = validationError || errorMessage;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onCancel}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0B4631]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Beranda
          </button>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Buat Modul Ajar Baru
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Isi identitas pembelajaran dan Capaian Pembelajaran (CP), lalu AI akan menyusun perangkat
            ajar lengkap sesuai sintaks model pilihan Anda.
          </p>
        </div>

        <button
          type="button"
          onClick={fillExamplePreset}
          disabled={isGenerating}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#C49A2B]/50 bg-[#F6EFE0] px-3.5 py-2 text-xs font-semibold text-[#7A5B10] transition-colors hover:bg-[#EFE4CC] disabled:opacity-50 whitespace-nowrap"
        >
          <Wand2 className="h-3.5 w-3.5" />
          Isi Contoh Data (Fikih MTs)
        </button>
      </div>

      {combinedError && (
        <div
          role="alert"
          className="mb-6 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-900"
        >
          <div className="flex items-start gap-3 flex-1 min-w-[240px]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">Perhatian</p>
              <p className="mt-0.5 text-rose-800">{combinedError}</p>
            </div>
          </div>
          {!validationError && errorMessage && (
            <button
              type="button"
              onClick={validateAndSubmit}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Coba Generate Lagi
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Group A: Identitas Modul Ajar */}
        <section className="rounded-xl border border-[#DCE6DF] bg-white p-6 sm:p-8">
          <div className="border-b border-[#E8EFEA] pb-4">
            <h2 className="font-display text-lg font-semibold text-[#0B4631]">
              A. Identitas Modul Ajar
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Data administratif madrasah, pengampu, waktu, dan topik pokok materi.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-800">
                1. Nama Madrasah / Satuan Pendidikan <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={form.namaMadrasah}
                onChange={(e) => setForm({ ...form, namaMadrasah: e.target.value })}
                disabled={isGenerating}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                placeholder="Pondok Pesantren Maskumambang"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800">
                2. Nama Guru <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={form.namaGuru}
                onChange={(e) => setForm({ ...form, namaGuru: e.target.value })}
                disabled={isGenerating}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                placeholder="Contoh: Ustadzah Siti Nurhaliza, M.Pd."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800">
                3. Mata Pelajaran <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={form.mataPelajaran}
                onChange={(e) => setForm({ ...form, mataPelajaran: e.target.value })}
                disabled={isGenerating}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                placeholder="Contoh: Fikih, Akidah Akhlak, Matematika, IPA"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800">
                4. Jenjang Pendidikan <span className="text-rose-600">*</span>
              </label>
              <select
                value={form.jenjang}
                onChange={(e) =>
                  setForm({ ...form, jenjang: e.target.value as JenjangPendidikan })
                }
                disabled={isGenerating}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
              >
                <option value="MI">MI (Madrasah Ibtidaiyah)</option>
                <option value="MTs">MTs (Madrasah Tsanawiyah)</option>
                <option value="MA">MA (Madrasah Aliyah)</option>
                <option value="SMK">SMK (Sekolah Menengah Kejuruan)</option>
                <option value="Lainnya">Lainnya (Kulliyatul Muallimin / Ma&apos;had Aly / dll)</option>
              </select>
              {form.jenjang === 'SMK' && (
                <p className="mt-1.5 text-xs text-[#0B4631]">
                  Modul SMK disusun sesuai ketentuan Kurikulum Merdeka Kementerian Pendidikan yang
                  berlaku (Fase E/F &amp; konteks vokasi/kejuruan) dengan karakter santri Maskumambang.
                </p>
              )}
            </div>

            {form.jenjang === 'Lainnya' && (
              <div>
                <label className="block text-sm font-medium text-slate-800">
                  Sebutkan Jenjang Pendidikan <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={form.jenjangLainnya}
                  onChange={(e) => setForm({ ...form, jenjangLainnya: e.target.value })}
                  disabled={isGenerating}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                  placeholder="Contoh: PDF Wustha / Ulya / Diniyah"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-800">
                5. Kelas / Fase <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={form.kelasFase}
                onChange={(e) => setForm({ ...form, kelasFase: e.target.value })}
                disabled={isGenerating}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                placeholder={
                  form.jenjang === 'SMK'
                    ? 'Contoh: X / Fase E atau XI / Fase F'
                    : 'Contoh: VII / Fase D'
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800">
                6. Semester <span className="text-rose-600">*</span>
              </label>
              <select
                value={form.semester}
                onChange={(e) =>
                  setForm({ ...form, semester: e.target.value as 'Ganjil' | 'Genap' })
                }
                disabled={isGenerating}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
              >
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800">
                7. Tahun Pelajaran <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={form.tahunPelajaran}
                onChange={(e) => setForm({ ...form, tahunPelajaran: e.target.value })}
                disabled={isGenerating}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                placeholder="2026/2027"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800">
                8. Alokasi Waktu (per pertemuan / total) <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={form.alokasiWaktu}
                onChange={(e) => setForm({ ...form, alokasiWaktu: e.target.value })}
                disabled={isGenerating}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                placeholder="Contoh: 2 x 40 menit (80 menit)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800">
                9. Jumlah Pertemuan <span className="text-rose-600">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={form.jumlahPertemuan}
                onChange={(e) =>
                  setForm({
                    ...form,
                    jumlahPertemuan: Math.max(1, Math.min(12, Number(e.target.value) || 1)),
                  })
                }
                disabled={isGenerating}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-800">
                10. Topik / Materi Pembelajaran <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={form.topikMateri}
                onChange={(e) => setForm({ ...form, topikMateri: e.target.value })}
                disabled={isGenerating}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                placeholder="Contoh: Sistem Persamaan Linear Dua Variabel / Adab Menuntut Ilmu"
              />
            </div>
          </div>
        </section>

        {/* Group B: Capaian dan Desain Pembelajaran */}
        <section className="rounded-xl border border-[#DCE6DF] bg-white p-6 sm:p-8">
          <div className="border-b border-[#E8EFEA] pb-4">
            <h2 className="font-display text-lg font-semibold text-[#0B4631]">
              B. Capaian dan Desain Pembelajaran
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Capaian Pembelajaran (CP) menjadi acuan utama. Model yang dipilih menentukan sintaks
              kegiatan inti yang dihasilkan AI.
            </p>
          </div>

          <div className="mt-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-800">
                1. Capaian Pembelajaran (CP) <span className="text-rose-600">*</span>
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                {form.jenjang === 'SMK'
                  ? 'Salin Capaian Pembelajaran (CP) sesuai aturan Kementerian Pendidikan yang berlaku (Keputusan Kepala BSKAP tentang CP Kurikulum Merdeka SMK Fase E/F). Substansi CP akan dipertahankan utuh oleh AI.'
                  : 'Salin sesuai KMA Nomor 450 Tahun 2024 / KMA Nomor 1503 Tahun 2025 (atau aturan Kementerian Pendidikan yang berlaku untuk sekolah umum/kejuruan). Substansi CP akan dipertahankan utuh oleh AI.'}
              </p>
              <textarea
                rows={4}
                value={form.capaianPembelajaran}
                onChange={(e) => setForm({ ...form, capaianPembelajaran: e.target.value })}
                disabled={isGenerating}
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                placeholder={
                  form.jenjang === 'SMK'
                    ? 'Tuliskan teks Capaian Pembelajaran (CP) SMK pada Fase E atau Fase F sesuai mata pelajaran / konsentrasi keahlian...'
                    : 'Tuliskan teks Capaian Pembelajaran (CP) mata pelajaran pada fase terkait...'
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-800">
                  2. Karakteristik Peserta Didik <span className="text-xs font-normal text-slate-500">(Opsional)</span>
                </label>
                <textarea
                  rows={3}
                  value={form.karakteristikPesertaDidik}
                  onChange={(e) =>
                    setForm({ ...form, karakteristikPesertaDidik: e.target.value })
                  }
                  disabled={isGenerating}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                  placeholder="Contoh: Mayoritas santri mukim, beragam gaya belajar visual-kinestetik, sebagian sudah memahami dasar materi..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-800">
                  3. Kondisi dan Lingkungan Pembelajaran <span className="text-xs font-normal text-slate-500">(Opsional)</span>
                </label>
                <textarea
                  rows={3}
                  value={form.kondisiLingkungan}
                  onChange={(e) => setForm({ ...form, kondisiLingkungan: e.target.value })}
                  disabled={isGenerating}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                  placeholder="Contoh: Kelas dilengkapi proyektor, lingkungan asrama pesantren mendukung praktik langsung..."
                />
              </div>
            </div>

            {/* Model Pembelajaran & Cooperative Sub-model */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-800">
                  4. Model Pembelajaran <span className="text-rose-600">*</span>
                </label>
                <select
                  value={form.modelPembelajaran}
                  onChange={(e) => setForm({ ...form, modelPembelajaran: e.target.value })}
                  disabled={isGenerating}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                >
                  {LEARNING_MODELS.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>

              {form.modelPembelajaran === 'Cooperative Learning' && (
                <div>
                  <label className="block text-sm font-medium text-slate-800">
                    Sub-Model Cooperative Learning <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={form.subModelCooperative}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        subModelCooperative: e.target.value as CooperativeSubModel,
                      })
                    }
                    disabled={isGenerating}
                    className="mt-1.5 w-full rounded-lg border border-[#C49A2B] bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                  >
                    {COOPERATIVE_SUB_MODELS.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {form.modelPembelajaran === 'Model pembelajaran lainnya' && (
                <div>
                  <label className="block text-sm font-medium text-slate-800">
                    Nama Model Pembelajaran Lainnya <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.modelPembelajaranLainnya}
                    onChange={(e) =>
                      setForm({ ...form, modelPembelajaranLainnya: e.target.value })
                    }
                    disabled={isGenerating}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                    placeholder="Contoh: Sorogan / Bandongan / Team Games Tournament"
                  />
                </div>
              )}
            </div>

            {/* Multi-select Pendekatan Pembelajaran */}
            <div>
              <label className="block text-sm font-medium text-slate-800">
                5. Pendekatan Pembelajaran{' '}
                <span className="text-xs font-normal text-slate-500">
                  (Dapat memilih lebih dari satu)
                </span>
              </label>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {LEARNING_APPROACHES.map((approach) => {
                  const selected = form.pendekatanPembelajaran.includes(approach);
                  return (
                    <button
                      key={approach}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => toggleApproach(approach)}
                      className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                        selected
                          ? 'border-[#0B4631] bg-[#EAF3ED] text-[#0B4631]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          selected
                            ? 'border-[#0B4631] bg-[#0B4631] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                      <span>{approach}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Metode & Media Pembelajaran */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-slate-800">
                    6. Metode Pembelajaran
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomMethod((prev) => !prev);
                      if (!customMethod) {
                        setForm({ ...form, metodePembelajaran: '' });
                      } else {
                        setForm({ ...form, metodePembelajaran: METHOD_PRESETS[0] });
                      }
                    }}
                    className="text-xs font-medium text-[#0B4631] hover:underline"
                  >
                    {customMethod ? 'Pilih Daftar' : 'Tulis Sendiri'}
                  </button>
                </div>

                {customMethod ? (
                  <input
                    type="text"
                    value={form.metodePembelajaran}
                    onChange={(e) => setForm({ ...form, metodePembelajaran: e.target.value })}
                    disabled={isGenerating}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                    placeholder="Contoh: Tanya jawab, demonstrasi wudhu, diskusi kelompok"
                  />
                ) : (
                  <select
                    value={form.metodePembelajaran}
                    onChange={(e) => setForm({ ...form, metodePembelajaran: e.target.value })}
                    disabled={isGenerating}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                  >
                    {METHOD_PRESETS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-slate-800">
                    7. Media Pembelajaran
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomMedia((prev) => !prev);
                      if (!customMedia) {
                        setForm({ ...form, mediaPembelajaran: '' });
                      } else {
                        setForm({ ...form, mediaPembelajaran: MEDIA_PRESETS[0] });
                      }
                    }}
                    className="text-xs font-medium text-[#0B4631] hover:underline"
                  >
                    {customMedia ? 'Pilih Daftar' : 'Tulis Sendiri'}
                  </button>
                </div>

                {customMedia ? (
                  <input
                    type="text"
                    value={form.mediaPembelajaran}
                    onChange={(e) => setForm({ ...form, mediaPembelajaran: e.target.value })}
                    disabled={isGenerating}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                    placeholder="Contoh: Slide interaktif, kitab kuning, kartu soal"
                  />
                ) : (
                  <select
                    value={form.mediaPembelajaran}
                    onChange={(e) => setForm({ ...form, mediaPembelajaran: e.target.value })}
                    disabled={isGenerating}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                  >
                    {MEDIA_PRESETS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-800">
                8. Pengaturan Pembelajaran Tambahan{' '}
                <span className="text-xs font-normal text-slate-500">(Opsional)</span>
              </label>
              <textarea
                rows={2}
                value={form.pengaturanTambahan}
                onChange={(e) => setForm({ ...form, pengaturanTambahan: e.target.value })}
                disabled={isGenerating}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none focus:ring-2 focus:ring-[#0B4631]/20"
                placeholder="Contoh: Fokuskan soal evaluasi pada analisis kasus harian, atau sesuaikan untuk kelas putra/putri."
              />
            </div>
          </div>
        </section>

        {combinedError && (
          <div
            role="alert"
            className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-900"
          >
            <div className="flex items-start gap-3 flex-1 min-w-[240px]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p className="text-rose-800">{combinedError}</p>
            </div>
            {!validationError && errorMessage && (
              <button
                type="button"
                onClick={validateAndSubmit}
                disabled={isGenerating}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Coba Generate Lagi
              </button>
            )}
          </div>
        )}

        {/* Submit Action Bar */}
        <div className="flex flex-col-reverse items-stretch justify-between gap-4 rounded-xl border border-[#DCE6DF] bg-white px-6 py-5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onCancel}
            disabled={isGenerating}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#0B4631] px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#073323] disabled:cursor-not-allowed disabled:opacity-80 whitespace-nowrap"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                AI Sedang Menyusun Modul Ajar...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-[#E6C76B]" />
                GENERATE MODUL AJAR
              </>
            )}
          </button>
        </div>
      </form>

      {isGenerating && (
        <div className="mt-6 rounded-xl border border-[#C49A2B]/40 bg-[#FBF8F1] p-6">
          <div className="flex items-start gap-4">
            <Loader2 className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-[#0B4631]" />
            <div>
              <h3 className="font-display text-sm font-semibold text-[#0B4631]">
                Menyusun Perangkat Modul Ajar Lengkap...
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                AI sedang memetakan Capaian Pembelajaran ke Tujuan Pembelajaran &amp; KKTP,
                menyusun langkah Pendahuluan–Inti–Penutup sesuai sintaks{' '}
                <strong>{form.modelPembelajaran}</strong>, merancang LKPD, kisi-kisi, soal evaluasi,
                serta rubrik penilaian dalam konteks Pondok Pesantren Maskumambang. Mohon tunggu
                sekitar 15–30 detik.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
