import { BookOpen, CheckCircle2, FileDown, Layers, ShieldCheck, Sparkles } from 'lucide-react';

interface GuideViewProps {
  onStartCreate: () => void;
}

export function GuideView({ onStartCreate }: GuideViewProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE6DF] pb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Panduan Penggunaan AI GENERATED LESSON PLAN
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Petunjuk praktis penyusunan modul ajar madrasah untuk guru Pondok Pesantren Maskumambang.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartCreate}
          className="rounded-lg bg-[#0B4631] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#073323] whitespace-nowrap"
        >
          Buat Modul Sekarang
        </button>
      </div>

      {/* 4 Step Workflow */}
      <section className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B4631] text-xs font-bold text-white tabular-nums">
              01
            </span>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Siapkan Identitas &amp; Capaian Pembelajaran (CP)
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Isi identitas guru, jenjang (MI/MTs/MA/SMK/Lainnya), kelas/fase, alokasi waktu, dan salin
            Capaian Pembelajaran (CP) resmi sesuai KMA Nomor 450 Tahun 2024 &amp; KMA Nomor 1503
            Tahun 2025 (untuk madrasah) atau aturan Kementerian Pendidikan yang berlaku (untuk SMK).
            Substansi CP akan dijaga utuh oleh sistem.
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B4631] text-xs font-bold text-white tabular-nums">
              02
            </span>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Pilih Model &amp; Pendekatan Pembelajaran
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Pilih satu dari 13 model pembelajaran (seperti PBL, PjBL, Discovery, Inquiry, atau
            Cooperative Learning dengan sub-pilihan Jigsaw, STAD, Think Pair Share, NHT, dan Group
            Investigation). Sintaks kegiatan inti akan disusun spesifik sesuai model terpilih.
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B4631] text-xs font-bold text-white tabular-nums">
              03
            </span>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Edit &amp; Revisi Terarah per Bagian
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Setelah modul selesai dibuat, Anda dapat menyunting teks atau tabel secara langsung, atau
            meminta AI merevisi bagian tertentu saja (Perbaiki Bahasa, Tambah Aktivitas, Sederhanakan,
            Kembangkan LKPD, Buat Variasi Soal, Ubah Alokasi Waktu, atau Ganti Model Pembelajaran)
            tanpa mengubah bagian lain yang sudah Anda setujui.
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B4631] text-xs font-bold text-white tabular-nums">
              04
            </span>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Verifikasi Guru &amp; Ekspor Word / PDF
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Periksa kembali kesesuaian dalil atau referensi bertanda <em>[Perlu Verifikasi Guru]</em>{' '}
            serta kolom pengesahan Kepala Madrasah. Setelah mantap, unduh dokumen siap cetak dalam
            format Microsoft Word (.docx) atau PDF berukuran A4.
          </p>
        </div>
      </section>

      {/* Regulatory & Pesantren Principles */}
      <section className="mt-8 rounded-xl border border-[#DCE6DF] bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#0B4631]" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Prinsip Pedagogis, Regulasi Madrasah &amp; Nilai Maskumambang
          </h2>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0B4631]">
              <BookOpen className="h-4 w-4" /> Acuan Kurikulum Kemenag &amp; Kemendikdasmen
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B4631]" />
                <span>
                  Jenjang MI/MTs/MA mengacu pada KMA Nomor 450 Tahun 2024 dan KMA Nomor 1503 Tahun
                  2025.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B4631]" />
                <span>
                  Jenjang SMK mengacu pada aturan Capaian Pembelajaran Kementerian Pendidikan yang
                  berlaku (Kurikulum Merdeka SMK Fase E &amp; Fase F serta konteks kompetensi kejuruan).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B4631]" />
                <span>
                  Menerapkan prinsip Pembelajaran Mendalam: berkesadaran (mindful), bermakna
                  (meaningful), dan menggembirakan (joyful).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B4631]" />
                <span>
                  Menjaga keselarasan antara CP, Tujuan Pembelajaran (TP), KKTP, langkah kegiatan,
                  dan instrumen asesmen.
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0B4631]">
              <Sparkles className="h-4 w-4 text-[#C49A2B]" /> Karakteristik Pesantren Maskumambang
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C49A2B]" />
                <span>
                  Integrasi adab menuntut ilmu, akhlakul karimah, kemandirian, kedisiplinan, dan
                  kepedulian lingkungan santri.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C49A2B]" />
                <span>
                  Rujukan Al-Qur&apos;an dan Hadis hanya disertakan jika relevan secara pedagogis;
                  bagian yang perlu dicek ulang ditandai untuk verifikasi guru.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C49A2B]" />
                <span>
                  Hasil AI bersifat draf pendamping profesional yang sepenuhnya dapat disesuaikan dan
                  disahkan oleh guru serta kepala madrasah.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Model & Export Summary */}
      <section className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#0B4631]" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              13 Model Pembelajaran yang Didukung
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Problem Based Learning (PBL), Project Based Learning (PjBL), Discovery Learning, Inquiry
            Learning, Cooperative Learning (Jigsaw, STAD, Think Pair Share, Numbered Heads Together,
            Group Investigation), Contextual Teaching and Learning (CTL), Direct Instruction,
            Differentiated Learning, Experiential Learning, Collaborative Learning, Case Based
            Learning, Flipped Classroom, serta model kepesantrenan/lainnya sesuai kebutuhan guru.
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6DF] bg-white p-6">
          <div className="flex items-center gap-2">
            <FileDown className="h-5 w-5 text-[#0B4631]" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Standar Dokumen Word (.docx) &amp; PDF
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Ekspor Word menggunakan ukuran kertas A4, margin standar, font Times New Roman ukuran 12,
            tabel sintaks dan kisi-kisi yang rapi, penomoran halaman, serta kolom pengesahan. Ekspor
            PDF dirancang dengan struktur dan tabel yang selaras tanpa potongan teks.
          </p>
        </div>
      </section>
    </div>
  );
}
