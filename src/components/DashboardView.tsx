import { BookOpen, FilePlus2, FolderClock, ArrowRight, FileText, Trash2, Copy } from 'lucide-react';
import type { SavedModulRecord } from '../types/modul';
import type { AppView } from './TopBar';

interface DashboardViewProps {
  savedModuls: SavedModulRecord[];
  onNavigate: (view: AppView) => void;
  onOpenModul: (record: SavedModulRecord) => void;
  onDuplicateModul: (id: string) => void;
  onDeleteModul: (id: string) => void;
}

export function DashboardView({
  savedModuls,
  onNavigate,
  onOpenModul,
  onDuplicateModul,
  onDeleteModul,
}: DashboardViewProps) {
  const recentModuls = savedModuls.slice(0, 4);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Institutional Hero Header */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0B4631] px-6 py-10 text-white sm:px-10 sm:py-12">
        {/* Subtle Islamic Geometric SVG Motif */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          className="pointer-events-none absolute -right-12 -top-12 h-80 w-80 text-[#C49A2B] opacity-15"
          fill="none"
        >
          <circle cx="200" cy="200" r="150" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="200" cy="200" r="110" stroke="currentColor" strokeWidth="1" />
          <polygon
            points="200,30 245,155 370,200 245,245 200,370 155,245 30,200 155,155"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <polygon
            points="80,80 200,125 320,80 275,200 320,320 200,275 80,320 125,200"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>

        <div className="relative max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#E6C76B]">
            PONDOK PESANTREN MASKUMAMBANG
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
            AI GENERATED LESSON PLAN
          </h1>
          <p className="mt-2 font-display text-base font-medium text-[#E6C76B] sm:text-lg">
            Merancang Pembelajaran Lebih Mudah, Kreatif, dan Bermakna.
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
            Asisten cerdas guru dalam menyusun modul ajar yang inovatif, kontekstual, dan berorientasi
            pada pembelajaran bermakna. Selaras dengan KMA Nomor 450 Tahun 2024, KMA Nomor 1503 Tahun 2025,
            serta nilai kepesantrenan Maskumambang.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C49A2B] px-5 py-3 text-sm font-semibold text-[#072B1E] transition-colors duration-150 hover:bg-[#D5AB39] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <FilePlus2 className="h-4 w-4" />
              Buat Modul Ajar Baru
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-white/20 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <FolderClock className="h-4 w-4" />
              Riwayat Modul ({savedModuls.length})
            </button>
          </div>
        </div>
      </section>

      {/* Three Main Menu Cards */}
      <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('create')}
          className="group flex flex-col justify-between rounded-xl border border-[#DCE6DF] bg-white p-6 text-left transition-all duration-150 hover:border-[#0B4631] hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4631]"
        >
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF3ED] text-[#0B4631]">
              <FilePlus2 className="h-5 w-5" />
            </div>
            <h2 className="mt-5 font-display text-lg font-semibold text-slate-900">
              1. Buat Modul Ajar Baru
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Masukkan identitas pembelajaran, Capaian Pembelajaran (CP), dan pilih dari 13 model
              pembelajaran beserta sub-modelnya untuk disusun otomatis oleh AI.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B4631] group-hover:translate-x-0.5 transition-transform">
            Mulai Menyusun <ArrowRight className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="group flex flex-col justify-between rounded-xl border border-[#DCE6DF] bg-white p-6 text-left transition-all duration-150 hover:border-[#0B4631] hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4631]"
        >
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F6EFE0] text-[#967217]">
              <FolderClock className="h-5 w-5" />
            </div>
            <h2 className="mt-5 font-display text-lg font-semibold text-slate-900">
              2. Riwayat Modul Ajar
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Buka kembali modul ajar yang telah disimpan, lakukan revisi per bagian, gandakan untuk
              kelas paralel, atau ekspor ulang ke Microsoft Word dan PDF.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B4631] group-hover:translate-x-0.5 transition-transform">
            Lihat {savedModuls.length} Modul Tersimpan <ArrowRight className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('guide')}
          className="group flex flex-col justify-between rounded-xl border border-[#DCE6DF] bg-white p-6 text-left transition-all duration-150 hover:border-[#0B4631] hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4631]"
        >
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF3ED] text-[#0B4631]">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="mt-5 font-display text-lg font-semibold text-slate-900">
              3. Panduan Penggunaan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Pelajari cara memilih sintaks model pembelajaran, fitur revisi AI per bagian, acuan KMA
              450/2024 & KMA 1503/2025, serta tips ekspor dokumen A4 siap cetak.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B4631] group-hover:translate-x-0.5 transition-transform">
            Baca Panduan Guru <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      </section>

      {/* Recent Modules Section */}
      <section className="mt-10 rounded-xl border border-[#DCE6DF] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8EFEA] px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Modul Ajar Terakhir
            </h2>
            <p className="text-xs text-slate-500">
              Tersimpan otomatis di peramban perangkat ini dan siap diedit kapan saja.
            </p>
          </div>
          {savedModuls.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-sm font-medium text-[#0B4631] hover:underline whitespace-nowrap"
            >
              Lihat Semua
            </button>
          )}
        </div>

        {recentModuls.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 font-display text-sm font-semibold text-slate-800">
              Belum ada modul ajar yang disimpan
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
              Mulai susun modul ajar pertama Anda dengan memasukkan identitas madrasah, Capaian
              Pembelajaran, dan model pembelajaran pilihan.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0B4631] px-4 py-2 text-sm font-medium text-white hover:bg-[#073323]"
            >
              <FilePlus2 className="h-4 w-4" />
              Buat Modul Pertama
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#EEF3EF]">
            {recentModuls.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center hover:bg-[#FAFDFB]"
              >
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenModul(item)}
                    className="text-left font-display text-sm font-semibold text-slate-900 hover:text-[#0B4631] truncate block max-w-full"
                  >
                    {item.input.topikMateri}
                  </button>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{item.input.mataPelajaran}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.input.jenjang === 'Lainnya' && item.input.jenjangLainnya
                        ? item.input.jenjangLainnya
                        : item.input.jenjang}{' '}
                      ({item.input.kelasFase})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.content.informasiUmum.modelPembelajaran}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Diperbarui {formatDate(item.updatedAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenModul(item)}
                    className="rounded-lg border border-[#DCE6DF] bg-white px-3 py-1.5 text-xs font-medium text-[#0B4631] hover:bg-[#EAF3ED] whitespace-nowrap"
                  >
                    Buka & Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateModul(item.id)}
                    title="Gandakan modul"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteModul(item.id)}
                    title="Hapus modul"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
