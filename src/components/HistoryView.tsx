import { useState } from 'react';
import {
  Copy,
  Download,
  Eye,
  FilePlus2,
  FileText,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import type { SavedModulRecord } from '../types/modul';

interface HistoryViewProps {
  records: SavedModulRecord[];
  onCreateNew: () => void;
  onOpenEditor: (record: SavedModulRecord, initialMode?: 'edit' | 'preview') => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onDownloadWord: (record: SavedModulRecord) => Promise<void>;
  onDownloadPdf: (record: SavedModulRecord) => Promise<void>;
}

export function HistoryView({
  records,
  onCreateNew,
  onOpenEditor,
  onDuplicate,
  onDelete,
  onDownloadWord,
  onDownloadPdf,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [jenjangFilter, setJenjangFilter] = useState<string>('Semua');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [exportingKey, setExportingKey] = useState<string | null>(null);

  const filtered = records.filter((item) => {
    const matchesJenjang =
      jenjangFilter === 'Semua' || item.input.jenjang === jenjangFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.input.topikMateri.toLowerCase().includes(q) ||
      item.input.mataPelajaran.toLowerCase().includes(q) ||
      item.input.namaGuru.toLowerCase().includes(q) ||
      item.content.informasiUmum.modelPembelajaran.toLowerCase().includes(q);
    return matchesJenjang && matchesQuery;
  });

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const handleExport = async (
    record: SavedModulRecord,
    type: 'word' | 'pdf'
  ) => {
    const key = `${record.id}_${type}`;
    setExportingKey(key);
    try {
      if (type === 'word') {
        await onDownloadWord(record);
      } else {
        await onDownloadPdf(record);
      }
    } finally {
      setExportingKey(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Riwayat Modul Ajar
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola modul yang telah disusun: buka kembali, edit, gandakan, atau unduh ulang ke Word &amp; PDF.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B4631] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#073323] whitespace-nowrap"
        >
          <FilePlus2 className="h-4 w-4" />
          Buat Modul Baru
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-6 flex flex-col gap-4 rounded-xl border border-[#DCE6DF] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari topik, mata pelajaran, guru, atau model..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0B4631] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F5F2] p-1">
          {['Semua', 'MI', 'MTs', 'MA', 'SMK', 'Lainnya'].map((jenjang) => (
            <button
              key={jenjang}
              type="button"
              onClick={() => setJenjangFilter(jenjang)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                jenjangFilter === jenjang
                  ? 'bg-white text-[#0B4631] shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {jenjang}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="mt-6 rounded-xl border border-[#DCE6DF] bg-white">
        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-3 font-display text-base font-semibold text-slate-800">
              {records.length === 0
                ? 'Belum ada riwayat modul ajar'
                : 'Tidak ada modul yang sesuai pencarian'}
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
              {records.length === 0
                ? 'Setiap modul ajar yang Anda buat akan otomatis tersimpan di sini.'
                : 'Coba ubah kata kunci pencarian atau pilih filter jenjang lainnya.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E8EFEA]">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-base font-semibold text-slate-900 truncate">
                    {item.input.topikMateri}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="font-medium text-[#0B4631]">{item.input.mataPelajaran}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.input.jenjang === 'Lainnya' && item.input.jenjangLainnya
                        ? item.input.jenjangLainnya
                        : item.input.jenjang}{' '}
                      ({item.input.kelasFase})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.input.namaGuru}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.content.informasiUmum.modelPembelajaran}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400 tabular-nums">
                    Semester {item.input.semester} {item.input.tahunPelajaran} · {item.input.jumlahPertemuan} Pertemuan ({item.input.alokasiWaktu}) · Diperbarui {formatDate(item.updatedAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenEditor(item, 'edit')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B4631] px-3 py-2 text-xs font-medium text-white hover:bg-[#073323] whitespace-nowrap"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenEditor(item, 'preview')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Pratinjau
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport(item, 'word')}
                    disabled={exportingKey === `${item.id}_word`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Word
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport(item, 'pdf')}
                    disabled={exportingKey === `${item.id}_pdf`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicate(item.id)}
                    title="Gandakan Modul"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Gandakan
                  </button>

                  {confirmDeleteId === item.id ? (
                    <div className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1">
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="text-xs font-semibold text-rose-700 hover:underline px-1.5 py-0.5"
                      >
                        Ya, Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-xs text-slate-600 hover:underline px-1.5 py-0.5"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      title="Hapus Modul"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
