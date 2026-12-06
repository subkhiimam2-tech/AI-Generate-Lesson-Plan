import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Clock,
  Download,
  Eye,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  COOPERATIVE_SUB_MODELS,
  LEARNING_MODELS,
  type CooperativeSubModel,
  type ModulAjarContent,
  type RevisableSectionKey,
  type RevisionActionType,
  type SavedModulRecord,
} from '../types/modul';
import { ModulDocumentPreview } from './ModulDocumentPreview';

interface ModulEditorViewProps {
  record: SavedModulRecord;
  initialMode?: 'edit' | 'preview';
  onSaveRecord: (updated: SavedModulRecord) => Promise<void>;
  onReviseSection: (params: {
    sectionKey: RevisableSectionKey;
    actionType: RevisionActionType;
    instruction?: string;
    newModel?: string;
    newSubModel?: string;
    newAlokasiWaktu?: string;
  }) => Promise<void>;
  onDownloadWord: (record: SavedModulRecord) => Promise<void>;
  onDownloadPdf: (record: SavedModulRecord) => Promise<void>;
}

const SECTION_NAV: Array<{ id: string; label: string }> = [
  { id: 'sec-info', label: 'I. Informasi Umum' },
  { id: 'sec-tujuan', label: 'II.1–5 CP, TP, KKTP & Pemantik' },
  { id: 'sec-materi', label: 'II.6–7 Materi & Media' },
  { id: 'sec-langkah', label: 'II.8 Langkah Pembelajaran' },
  { id: 'sec-asesmen', label: 'II.9–12 Asesmen & Refleksi' },
  { id: 'sec-lkpd', label: 'III.1–2 Ringkasan & LKPD' },
  { id: 'sec-evaluasi', label: 'III.3–7 Evaluasi & Rubrik' },
  { id: 'sec-pustaka', label: 'III.8–9 Glosarium & Pustaka' },
  { id: 'sec-pengesahan', label: 'Pengesahan Dokumen' },
];

export function ModulEditorView({
  record,
  initialMode = 'edit',
  onSaveRecord,
  onReviseSection,
  onDownloadWord,
  onDownloadPdf,
}: ModulEditorViewProps) {
  const [mode, setMode] = useState<'edit' | 'preview'>(initialMode);
  const [draft, setDraft] = useState<ModulAjarContent>(record?.content);
  const [editingSections, setEditingSections] = useState<Record<string, boolean>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [revisingSection, setRevisingSection] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exportingType, setExportingType] = useState<'word' | 'pdf' | null>(null);

  // Revision modal state
  const [revisionModal, setRevisionModal] = useState<{
    sectionKey: RevisableSectionKey;
    sectionTitle: string;
    defaultAction: RevisionActionType;
  } | null>(null);
  const [customInstruction, setCustomInstruction] = useState('');
  const [selectedAction, setSelectedAction] = useState<RevisionActionType>('regenerate');

  // Time allocation modal
  const [timeModalOpen, setTimeModalOpen] = useState(false);
  const [newAlokasiInput, setNewAlokasiInput] = useState(
    record?.content?.informasiUmum?.identitasModul?.alokasiWaktu ?? ''
  );

  // Switch learning model modal
  const [modelModalOpen, setModelModalOpen] = useState(false);
  const [newModelSelect, setNewModelSelect] = useState<string>(LEARNING_MODELS[0]);
  const [newSubModelSelect, setNewSubModelSelect] = useState<CooperativeSubModel>('Think Pair Share');

  // Keep draft synced when parent record changes (e.g. after targeted AI revision)
  useEffect(() => {
    if (record?.content) {
      setDraft(record.content);
      setHasUnsavedChanges(false);
      setNewAlokasiInput(record.content.informasiUmum?.identitasModul?.alokasiWaktu ?? '');
    }
  }, [record?.updatedAt, record?.content]);

  if (
    !draft ||
    !draft.informasiUmum ||
    !draft.informasiUmum.identitasModul ||
    !draft.komponenInti ||
    !draft.lampiran
  ) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
          <p className="font-semibold">Data modul ajar tidak lengkap atau rusak.</p>
          <p className="mt-1 text-rose-700">
            Silakan kembali ke halaman Buat Modul atau Riwayat untuk menyusun ulang modul ajar.
          </p>
        </div>
      </div>
    );
  }

  const updateDraft = (updater: (prev: ModulAjarContent) => ModulAjarContent) => {
    setDraft((prev) => updater(prev));
    setHasUnsavedChanges(true);
    setSaveMessage(null);
  };

  const toggleEditSection = (key: string) => {
    setEditingSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveAll = async () => {
    setErrorMsg(null);
    const updatedRecord: SavedModulRecord = {
      ...record,
      input: {
        ...record.input,
        topikMateri: draft.informasiUmum.identitasModul.topikMateri,
        alokasiWaktu: draft.informasiUmum.identitasModul.alokasiWaktu,
        namaGuru: draft.informasiUmum.identitasModul.namaGuru,
      },
      content: draft,
    };
    await onSaveRecord(updatedRecord);
    setEditingSections({});
    setHasUnsavedChanges(false);
    setSaveMessage('Perubahan berhasil disimpan');
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const handleQuickAiAction = async (
    sectionKey: RevisableSectionKey,
    actionType: RevisionActionType,
    instruction?: string,
    extra?: { newModel?: string; newSubModel?: string; newAlokasiWaktu?: string }
  ) => {
    setErrorMsg(null);
    setRevisingSection(sectionKey);
    try {
      // Save any manual edits first so AI sees latest teacher edits
      if (hasUnsavedChanges) {
        await handleSaveAll();
      }
      await onReviseSection({
        sectionKey,
        actionType,
        instruction,
        ...extra,
      });
      setSaveMessage('Bagian modul berhasil diperbarui oleh AI');
      setTimeout(() => setSaveMessage(null), 3500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal merevisi bagian modul.');
    } finally {
      setRevisingSection(null);
    }
  };

  const openRevisionDialog = (
    sectionKey: RevisableSectionKey,
    sectionTitle: string,
    defaultAction: RevisionActionType = 'regenerate'
  ) => {
    setRevisionModal({ sectionKey, sectionTitle, defaultAction });
    setSelectedAction(defaultAction);
    setCustomInstruction('');
  };

  const submitRevisionDialog = async () => {
    if (!revisionModal) return;
    const modal = revisionModal;
    setRevisionModal(null);
    await handleQuickAiAction(modal.sectionKey, selectedAction, customInstruction);
  };

  const handleExportWord = async () => {
    setExportingType('word');
    try {
      await onDownloadWord({ ...record, content: draft });
    } finally {
      setExportingType(null);
    }
  };

  const handleExportPdf = async () => {
    setExportingType('pdf');
    try {
      await onDownloadPdf({ ...record, content: draft });
    } finally {
      setExportingType(null);
    }
  };

  const linesToArray = (text: string) =>
    text
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const renderSectionToolbar = (
    sectionKey: RevisableSectionKey,
    editId: string,
    title: string,
    extraActions?: Array<{ label: string; action: RevisionActionType }>
  ) => {
    const isEditing = Boolean(editingSections[editId]);
    const isBusy = revisingSection === sectionKey;

    return (
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EFEA] pb-3.5">
        <h2 className="font-display text-base font-bold text-[#0B4631]">{title}</h2>
        <div className="flex flex-wrap items-center gap-2">
          {extraActions?.map((act) => (
            <button
              key={act.action}
              type="button"
              disabled={isBusy}
              onClick={() => handleQuickAiAction(sectionKey, act.action)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#C49A2B]/50 bg-[#FBF8F1] px-2.5 py-1.5 text-xs font-medium text-[#7A5B10] hover:bg-[#F6EFE0] disabled:opacity-50 whitespace-nowrap"
            >
              {isBusy ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Sparkles className="h-3 w-3" />
              )}
              {act.label}
            </button>
          ))}

          <button
            type="button"
            disabled={isBusy}
            onClick={() => openRevisionDialog(sectionKey, title, 'regenerate')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
          >
            {isBusy ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
            REGENERATE
          </button>

          {isEditing ? (
            <button
              type="button"
              onClick={handleSaveAll}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0B4631] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#073323] whitespace-nowrap"
            >
              <Check className="h-3 w-3" />
              SAVE CHANGES
            </button>
          ) : (
            <button
              type="button"
              onClick={() => toggleEditSection(editId)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#0B4631]/30 bg-[#EAF3ED] px-3 py-1.5 text-xs font-semibold text-[#0B4631] hover:bg-[#DCECE1] whitespace-nowrap"
            >
              <Pencil className="h-3 w-3" />
              EDIT
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Workspace Action Toolbar (non-sticky on mobile to respect 15% cap, sticky on desktop) */}
      <div className="no-print mb-6 rounded-xl border border-[#DCE6DF] bg-white p-4 md:sticky md:top-[62px] md:z-20 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <h1 className="font-display text-lg font-bold text-slate-900 truncate">
              {draft.informasiUmum.identitasModul.topikMateri}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              {draft.informasiUmum.identitasModul.mataPelajaran} ·{' '}
              {draft.informasiUmum.identitasModul.jenjang} ({draft.informasiUmum.identitasModul.kelasFase}) ·{' '}
              {draft.informasiUmum.modelPembelajaran} ·{' '}
              <span className="tabular-nums">{draft.informasiUmum.identitasModul.alokasiWaktu}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Segmented EDIT / PREVIEW Toggle */}
            <div className="flex items-center rounded-lg bg-[#F1F5F2] p-1">
              <button
                type="button"
                onClick={() => setMode('edit')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === 'edit'
                    ? 'bg-white text-[#0B4631] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
                EDIT
              </button>
              <button
                type="button"
                onClick={() => setMode('preview')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === 'preview'
                    ? 'bg-white text-[#0B4631] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                PREVIEW
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setNewAlokasiInput(draft.informasiUmum.identitasModul.alokasiWaktu);
                setTimeModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Clock className="h-3.5 w-3.5 text-[#0B4631]" />
              Ubah Waktu
            </button>

            <button
              type="button"
              onClick={() => setModelModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#0B4631]" />
              Ganti Model
            </button>

            <button
              type="button"
              onClick={handleSaveAll}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                hasUnsavedChanges
                  ? 'bg-[#C49A2B] text-[#072B1E] hover:bg-[#D5AB39]'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Save className="h-3.5 w-3.5" />
              SAVE CHANGES
            </button>

            <button
              type="button"
              onClick={handleExportWord}
              disabled={exportingType !== null}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B4631] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#073323] disabled:opacity-50 whitespace-nowrap"
            >
              {exportingType === 'word' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              DOWNLOAD WORD
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              disabled={exportingType !== null}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B4631] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B4631] hover:bg-[#EAF3ED] disabled:opacity-50 whitespace-nowrap"
            >
              {exportingType === 'pdf' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              DOWNLOAD PDF
            </button>
          </div>
        </div>

        {(saveMessage || errorMsg) && (
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 text-xs">
            {saveMessage && (
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0B4631]">
                <Check className="h-3.5 w-3.5" /> {saveMessage}
              </span>
            )}
            {errorMsg && (
              <span className="inline-flex items-center gap-1.5 font-medium text-rose-700">
                <AlertCircle className="h-3.5 w-3.5" /> {errorMsg}
              </span>
            )}
          </div>
        )}
      </div>

      {/* PREVIEW MODE */}
      {mode === 'preview' ? (
        <ModulDocumentPreview content={draft} />
      ) : (
        /* EDIT MODE WITH TABLE OF CONTENTS SIDEBAR */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="no-print hidden lg:block">
            <div className="sticky top-[150px] rounded-xl border border-[#DCE6DF] bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">Navigasi Komponen</p>
              <nav className="mt-3 space-y-1">
                {SECTION_NAV.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="block rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-[#EAF3ED] hover:text-[#0B4631]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          <div className="space-y-6">
            {/* Verification Notice */}
            {draft.catatanVerifikasi && (
              <div className="rounded-xl border border-[#C49A2B]/40 bg-[#FBF8F1] px-5 py-3.5 text-xs leading-relaxed text-amber-950">
                <strong>Catatan Verifikasi Guru:</strong> {draft.catatanVerifikasi}
              </div>
            )}

            {/* SECTION 1: BAGIAN I. INFORMASI UMUM */}
            <section
              id="sec-info"
              className="rounded-xl border border-[#DCE6DF] bg-white p-6 space-y-4"
            >
              {renderSectionToolbar('informasiUmum', 'sec-info', 'Bagian I. Informasi Umum', [
                { label: 'Perbaiki Bahasa', action: 'perbaiki_bahasa' },
              ])}

              {editingSections['sec-info'] ? (
                <div className="space-y-4 text-sm">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Nama Madrasah</label>
                      <input
                        type="text"
                        value={draft.informasiUmum.identitasModul.namaMadrasah}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            informasiUmum: {
                              ...p.informasiUmum,
                              identitasModul: {
                                ...p.informasiUmum.identitasModul,
                                namaMadrasah: e.target.value,
                              },
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Nama Guru</label>
                      <input
                        type="text"
                        value={draft.informasiUmum.identitasModul.namaGuru}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            informasiUmum: {
                              ...p.informasiUmum,
                              identitasModul: {
                                ...p.informasiUmum.identitasModul,
                                namaGuru: e.target.value,
                              },
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Topik / Materi</label>
                      <input
                        type="text"
                        value={draft.informasiUmum.identitasModul.topikMateri}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            informasiUmum: {
                              ...p.informasiUmum,
                              identitasModul: {
                                ...p.informasiUmum.identitasModul,
                                topikMateri: e.target.value,
                              },
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Target Peserta Didik</label>
                      <input
                        type="text"
                        value={draft.informasiUmum.targetPesertaDidik}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            informasiUmum: {
                              ...p.informasiUmum,
                              targetPesertaDidik: e.target.value,
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600">Kompetensi Awal</label>
                    <textarea
                      rows={2}
                      value={draft.informasiUmum.kompetensiAwal}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          informasiUmum: { ...p.informasiUmum, kompetensiAwal: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Karakteristik Peserta Didik
                    </label>
                    <textarea
                      rows={2}
                      value={draft.informasiUmum.karakteristikPesertaDidik}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          informasiUmum: {
                            ...p.informasiUmum,
                            karakteristikPesertaDidik: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Profil Pelajar &amp; Karakter Santri (satu baris per butir)
                    </label>
                    <textarea
                      rows={3}
                      value={draft.informasiUmum.profilPelajarKarakter.join('\n')}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          informasiUmum: {
                            ...p.informasiUmum,
                            profilPelajarKarakter: linesToArray(e.target.value),
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-slate-700">
                  <div className="grid grid-cols-1 gap-2 rounded-lg bg-[#F7FAF8] p-4 text-xs sm:grid-cols-2">
                    <p><strong>Madrasah:</strong> {draft.informasiUmum.identitasModul.namaMadrasah}</p>
                    <p><strong>Guru:</strong> {draft.informasiUmum.identitasModul.namaGuru}</p>
                    <p><strong>Mapel / Jenjang:</strong> {draft.informasiUmum.identitasModul.mataPelajaran} ({draft.informasiUmum.identitasModul.jenjang})</p>
                    <p><strong>Kelas / Semester:</strong> {draft.informasiUmum.identitasModul.kelasFase} · {draft.informasiUmum.identitasModul.semester}</p>
                    <p><strong>Alokasi &amp; Pertemuan:</strong> {draft.informasiUmum.identitasModul.alokasiWaktu} ({draft.informasiUmum.identitasModul.jumlahPertemuan} pertemuan)</p>
                    <p><strong>Model:</strong> {draft.informasiUmum.modelPembelajaran}</p>
                  </div>
                  <p><strong>Kompetensi Awal:</strong> {draft.informasiUmum.kompetensiAwal}</p>
                  <p><strong>Karakteristik Peserta Didik:</strong> {draft.informasiUmum.karakteristikPesertaDidik}</p>
                  <div>
                    <strong>Profil Pelajar &amp; Karakter Dikembangkan:</strong>
                    <ul className="mt-1 list-disc pl-5 space-y-0.5">
                      {draft.informasiUmum.profilPelajarKarakter.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <p>
                    <strong>Pendekatan &amp; Metode:</strong>{' '}
                    {draft.informasiUmum.pendekatanMetode.pendekatan.join(', ')} —{' '}
                    {draft.informasiUmum.pendekatanMetode.metode.join(', ')}
                  </p>
                </div>
              )}
            </section>

            {/* SECTION 2: CP, TP, KKTP, PEMAHAMAN BERMAKNA, PEMANTIK */}
            <section
              id="sec-tujuan"
              className="rounded-xl border border-[#DCE6DF] bg-white p-6 space-y-4"
            >
              {renderSectionToolbar(
                'tujuanKktpPemahaman',
                'sec-tujuan',
                'Bagian II (1–5). CP, Tujuan Pembelajaran, KKTP, Pemahaman Bermakna & Pemantik',
                [{ label: 'Perbaiki Bahasa', action: 'perbaiki_bahasa' }]
              )}

              {editingSections['sec-tujuan'] ? (
                <div className="space-y-4 text-sm">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Capaian Pembelajaran (CP)
                    </label>
                    <textarea
                      rows={3}
                      value={draft.komponenInti.capaianPembelajaran}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          komponenInti: { ...p.komponenInti, capaianPembelajaran: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Tujuan Pembelajaran (satu baris per tujuan)
                    </label>
                    <textarea
                      rows={4}
                      value={draft.komponenInti.tujuanPembelajaran.join('\n')}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          komponenInti: {
                            ...p.komponenInti,
                            tujuanPembelajaran: linesToArray(e.target.value),
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Pemahaman Bermakna
                    </label>
                    <textarea
                      rows={2}
                      value={draft.komponenInti.pemahamanBermakna}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          komponenInti: { ...p.komponenInti, pemahamanBermakna: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Pertanyaan Pemantik (satu baris per pertanyaan)
                    </label>
                    <textarea
                      rows={3}
                      value={draft.komponenInti.pertanyaanPemantik.join('\n')}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          komponenInti: {
                            ...p.komponenInti,
                            pertanyaanPemantik: linesToArray(e.target.value),
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-slate-700">
                  <div>
                    <strong>1. Capaian Pembelajaran (CP):</strong>
                    <p className="mt-1">{draft.komponenInti.capaianPembelajaran}</p>
                  </div>
                  <div>
                    <strong>2. Tujuan Pembelajaran (TP):</strong>
                    <ol className="mt-1 list-decimal pl-5 space-y-1">
                      {draft.komponenInti.tujuanPembelajaran.map((tp, idx) => (
                        <li key={idx}>{tp}</li>
                      ))}
                    </ol>
                  </div>
                  <div>
                    <strong>3. KKTP:</strong>
                    <div className="mt-1.5 overflow-x-auto">
                      <table className="w-full border-collapse border border-slate-200 text-xs">
                        <thead>
                          <tr className="bg-slate-50">
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Kode</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Kriteria</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Indikator</th>
                          </tr>
                        </thead>
                        <tbody>
                          {draft.komponenInti.kktp.map((k, idx) => (
                            <tr key={idx}>
                              <td className="border border-slate-200 px-2.5 py-1.5 font-medium tabular-nums">{k.kode}</td>
                              <td className="border border-slate-200 px-2.5 py-1.5">{k.kriteria}</td>
                              <td className="border border-slate-200 px-2.5 py-1.5">{k.indikator}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <p>
                    <strong>4. Pemahaman Bermakna:</strong> {draft.komponenInti.pemahamanBermakna}
                  </p>
                  <div>
                    <strong>5. Pertanyaan Pemantik:</strong>
                    <ul className="mt-1 list-disc pl-5 space-y-0.5">
                      {draft.komponenInti.pertanyaanPemantik.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>

            {/* SECTION 3: MATERI & MEDIA */}
            <section
              id="sec-materi"
              className="rounded-xl border border-[#DCE6DF] bg-white p-6 space-y-4"
            >
              {renderSectionToolbar(
                'materiPembelajaran',
                'sec-materi',
                'Bagian II (6–7). Materi Pembelajaran, Integrasi Pesantren & Media',
                [{ label: 'Perbaiki Bahasa', action: 'perbaiki_bahasa' }]
              )}

              {editingSections['sec-materi'] ? (
                <div className="space-y-4 text-sm">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Uraian Materi Pembelajaran</label>
                    <textarea
                      rows={5}
                      value={draft.komponenInti.materiPembelajaran.uraianMateri}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          komponenInti: {
                            ...p.komponenInti,
                            materiPembelajaran: {
                              ...p.komponenInti.materiPembelajaran,
                              uraianMateri: e.target.value,
                            },
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Integrasi Nilai Kepesantrenan Maskumambang
                    </label>
                    <textarea
                      rows={3}
                      value={draft.komponenInti.materiPembelajaran.integrasiNilaiPesantren}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          komponenInti: {
                            ...p.komponenInti,
                            materiPembelajaran: {
                              ...p.komponenInti.materiPembelajaran,
                              integrasiNilaiPesantren: e.target.value,
                            },
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Dalil / Referensi Keislaman
                    </label>
                    <textarea
                      rows={2}
                      value={draft.komponenInti.materiPembelajaran.dalilAtauReferensiKeislaman}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          komponenInti: {
                            ...p.komponenInti,
                            materiPembelajaran: {
                              ...p.komponenInti.materiPembelajaran,
                              dalilAtauReferensiKeislaman: e.target.value,
                            },
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Media &amp; Sumber Belajar (satu baris per butir)
                    </label>
                    <textarea
                      rows={3}
                      value={draft.komponenInti.mediaSumberBelajar.join('\n')}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          komponenInti: {
                            ...p.komponenInti,
                            mediaSumberBelajar: linesToArray(e.target.value),
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-slate-700">
                  <p className="whitespace-pre-line">
                    <strong>Uraian Materi:</strong> {draft.komponenInti.materiPembelajaran.uraianMateri}
                  </p>
                  <p className="whitespace-pre-line">
                    <strong>Integrasi Nilai Pesantren Maskumambang:</strong>{' '}
                    {draft.komponenInti.materiPembelajaran.integrasiNilaiPesantren}
                  </p>
                  <p className="whitespace-pre-line">
                    <strong>Dalil / Referensi Keislaman:</strong>{' '}
                    {draft.komponenInti.materiPembelajaran.dalilAtauReferensiKeislaman}
                  </p>
                  <div>
                    <strong>Media &amp; Sumber Belajar:</strong>
                    <ul className="mt-1 list-disc pl-5 space-y-0.5">
                      {draft.komponenInti.mediaSumberBelajar.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>

            {/* SECTION 4: LANGKAH PEMBELAJARAN */}
            <section
              id="sec-langkah"
              className="rounded-xl border border-[#DCE6DF] bg-white p-6 space-y-5"
            >
              {renderSectionToolbar(
                'langkahPembelajaran',
                'sec-langkah',
                'Bagian II (8). Langkah-Langkah Pembelajaran (Pendahuluan, Inti, Penutup)',
                [
                  { label: 'Tambah Aktivitas', action: 'tambah_aktivitas' },
                  { label: 'Sederhanakan Kegiatan', action: 'sederhanakan_kegiatan' },
                ]
              )}

              {draft.komponenInti.langkahPembelajaran.map((pertemuan, pIdx) => (
                <div key={pertemuan.pertemuanKe} className="rounded-lg border border-slate-200 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <h3 className="font-display text-sm font-bold text-[#0B4631]">
                      Pertemuan {pertemuan.pertemuanKe}: {pertemuan.judulPertemuan}
                    </h3>
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      {pertemuan.alokasiWaktuPertemuan}
                    </span>
                  </div>

                  {/* Pendahuluan */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                      A. Kegiatan Pendahuluan
                    </p>
                    <div className="mt-1.5 overflow-x-auto">
                      <table className="w-full border-collapse border border-slate-200 text-xs">
                        <thead>
                          <tr className="bg-slate-50">
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left w-36">Tahapan</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Aktivitas Guru</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Aktivitas Peserta Didik</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left w-20">Waktu</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pertemuan.pendahuluan.map((row, rIdx) => (
                            <tr key={rIdx}>
                              <td className="border border-slate-200 p-1.5 font-medium align-top">
                                {editingSections['sec-langkah'] ? (
                                  <input
                                    type="text"
                                    value={row.aspek}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = [...nextSteps[pIdx].pendahuluan];
                                        rows[rIdx] = { ...rows[rIdx], aspek: val };
                                        nextSteps[pIdx] = { ...nextSteps[pIdx], pendahuluan: rows };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      });
                                    }}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  row.aspek
                                )}
                              </td>
                              <td className="border border-slate-200 p-1.5 align-top">
                                {editingSections['sec-langkah'] ? (
                                  <textarea
                                    rows={2}
                                    value={row.aktivitasGuru}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = [...nextSteps[pIdx].pendahuluan];
                                        rows[rIdx] = { ...rows[rIdx], aktivitasGuru: val };
                                        nextSteps[pIdx] = { ...nextSteps[pIdx], pendahuluan: rows };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      });
                                    }}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  row.aktivitasGuru
                                )}
                              </td>
                              <td className="border border-slate-200 p-1.5 align-top">
                                {editingSections['sec-langkah'] ? (
                                  <textarea
                                    rows={2}
                                    value={row.aktivitasPesertaDidik}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = [...nextSteps[pIdx].pendahuluan];
                                        rows[rIdx] = { ...rows[rIdx], aktivitasPesertaDidik: val };
                                        nextSteps[pIdx] = { ...nextSteps[pIdx], pendahuluan: rows };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      });
                                    }}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  row.aktivitasPesertaDidik
                                )}
                              </td>
                              <td className="border border-slate-200 p-1.5 tabular-nums align-top">
                                {editingSections['sec-langkah'] ? (
                                  <input
                                    type="text"
                                    value={row.waktu}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = [...nextSteps[pIdx].pendahuluan];
                                        rows[rIdx] = { ...rows[rIdx], waktu: val };
                                        nextSteps[pIdx] = { ...nextSteps[pIdx], pendahuluan: rows };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      });
                                    }}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  row.waktu
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Kegiatan Inti */}
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#0B4631]">
                        B. Kegiatan Inti — Sintaks {pertemuan.inti.namaModel}
                      </p>
                      {editingSections['sec-langkah'] && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => {
                              const nextSteps = [...p.komponenInti.langkahPembelajaran];
                              nextSteps[pIdx] = {
                                ...nextSteps[pIdx],
                                inti: {
                                  ...nextSteps[pIdx].inti,
                                  sintaks: [
                                    ...nextSteps[pIdx].inti.sintaks,
                                    {
                                      tahapanSintaks: 'Tahap Tambahan',
                                      aktivitasGuru: 'Guru membimbing peserta didik...',
                                      aktivitasPesertaDidik: 'Peserta didik melaksanakan...',
                                      alokasiWaktu: '10 menit',
                                    },
                                  ],
                                },
                              };
                              return {
                                ...p,
                                komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                              };
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#0B4631] hover:underline"
                        >
                          <Plus className="h-3 w-3" /> Tambah Tahap
                        </button>
                      )}
                    </div>

                    <div className="mt-1.5 overflow-x-auto">
                      <table className="w-full border-collapse border border-slate-200 text-xs">
                        <thead>
                          <tr className="bg-[#EAF3ED] text-[#0B4631]">
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left w-40">Tahapan / Sintaks</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Aktivitas Guru</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Aktivitas Peserta Didik</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left w-24">Alokasi Waktu</th>
                            {editingSections['sec-langkah'] && (
                              <th className="border border-slate-200 px-2 py-1.5 w-10" />
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {pertemuan.inti.sintaks.map((row, sIdx) => (
                            <tr key={sIdx}>
                              <td className="border border-slate-200 p-1.5 font-semibold align-top">
                                {editingSections['sec-langkah'] ? (
                                  <textarea
                                    rows={2}
                                    value={row.tahapanSintaks}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = [...nextSteps[pIdx].inti.sintaks];
                                        rows[sIdx] = { ...rows[sIdx], tahapanSintaks: val };
                                        nextSteps[pIdx] = {
                                          ...nextSteps[pIdx],
                                          inti: { ...nextSteps[pIdx].inti, sintaks: rows },
                                        };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      });
                                    }}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  row.tahapanSintaks
                                )}
                              </td>
                              <td className="border border-slate-200 p-1.5 align-top">
                                {editingSections['sec-langkah'] ? (
                                  <textarea
                                    rows={3}
                                    value={row.aktivitasGuru}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = [...nextSteps[pIdx].inti.sintaks];
                                        rows[sIdx] = { ...rows[sIdx], aktivitasGuru: val };
                                        nextSteps[pIdx] = {
                                          ...nextSteps[pIdx],
                                          inti: { ...nextSteps[pIdx].inti, sintaks: rows },
                                        };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      });
                                    }}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  row.aktivitasGuru
                                )}
                              </td>
                              <td className="border border-slate-200 p-1.5 align-top">
                                {editingSections['sec-langkah'] ? (
                                  <textarea
                                    rows={3}
                                    value={row.aktivitasPesertaDidik}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = [...nextSteps[pIdx].inti.sintaks];
                                        rows[sIdx] = { ...rows[sIdx], aktivitasPesertaDidik: val };
                                        nextSteps[pIdx] = {
                                          ...nextSteps[pIdx],
                                          inti: { ...nextSteps[pIdx].inti, sintaks: rows },
                                        };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      });
                                    }}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  row.aktivitasPesertaDidik
                                )}
                              </td>
                              <td className="border border-slate-200 p-1.5 tabular-nums align-top">
                                {editingSections['sec-langkah'] ? (
                                  <input
                                    type="text"
                                    value={row.alokasiWaktu}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = [...nextSteps[pIdx].inti.sintaks];
                                        rows[sIdx] = { ...rows[sIdx], alokasiWaktu: val };
                                        nextSteps[pIdx] = {
                                          ...nextSteps[pIdx],
                                          inti: { ...nextSteps[pIdx].inti, sintaks: rows },
                                        };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      });
                                    }}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  row.alokasiWaktu
                                )}
                              </td>
                              {editingSections['sec-langkah'] && (
                                <td className="border border-slate-200 p-1 text-center align-top">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = nextSteps[pIdx].inti.sintaks.filter(
                                          (_, i) => i !== sIdx
                                        );
                                        nextSteps[pIdx] = {
                                          ...nextSteps[pIdx],
                                          inti: { ...nextSteps[pIdx].inti, sintaks: rows },
                                        };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      })
                                    }
                                    className="text-rose-600 hover:text-rose-800 p-1"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Penutup */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                      C. Kegiatan Penutup
                    </p>
                    <div className="mt-1.5 overflow-x-auto">
                      <table className="w-full border-collapse border border-slate-200 text-xs">
                        <thead>
                          <tr className="bg-slate-50">
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left w-36">Tahapan</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Aktivitas Guru</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Aktivitas Peserta Didik</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left w-20">Waktu</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pertemuan.penutup.map((row, rIdx) => (
                            <tr key={rIdx}>
                              <td className="border border-slate-200 p-1.5 font-medium align-top">
                                {row.aspek}
                              </td>
                              <td className="border border-slate-200 p-1.5 align-top">
                                {editingSections['sec-langkah'] ? (
                                  <textarea
                                    rows={2}
                                    value={row.aktivitasGuru}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = [...nextSteps[pIdx].penutup];
                                        rows[rIdx] = { ...rows[rIdx], aktivitasGuru: val };
                                        nextSteps[pIdx] = { ...nextSteps[pIdx], penutup: rows };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      });
                                    }}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  row.aktivitasGuru
                                )}
                              </td>
                              <td className="border border-slate-200 p-1.5 align-top">
                                {editingSections['sec-langkah'] ? (
                                  <textarea
                                    rows={2}
                                    value={row.aktivitasPesertaDidik}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = [...nextSteps[pIdx].penutup];
                                        rows[rIdx] = { ...rows[rIdx], aktivitasPesertaDidik: val };
                                        nextSteps[pIdx] = { ...nextSteps[pIdx], penutup: rows };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      });
                                    }}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  row.aktivitasPesertaDidik
                                )}
                              </td>
                              <td className="border border-slate-200 p-1.5 tabular-nums align-top">
                                {editingSections['sec-langkah'] ? (
                                  <input
                                    type="text"
                                    value={row.waktu}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateDraft((p) => {
                                        const nextSteps = [...p.komponenInti.langkahPembelajaran];
                                        const rows = [...nextSteps[pIdx].penutup];
                                        rows[rIdx] = { ...rows[rIdx], waktu: val };
                                        nextSteps[pIdx] = { ...nextSteps[pIdx], penutup: rows };
                                        return {
                                          ...p,
                                          komponenInti: { ...p.komponenInti, langkahPembelajaran: nextSteps },
                                        };
                                      });
                                    }}
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                ) : (
                                  row.waktu
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ))}
            </section>

            {/* SECTION 5: ASESMEN, PENGAYAAN, REFLEKSI */}
            <section
              id="sec-asesmen"
              className="rounded-xl border border-[#DCE6DF] bg-white p-6 space-y-4"
            >
              {renderSectionToolbar(
                'asesmenPengayaanRefleksi',
                'sec-asesmen',
                'Bagian II (9–12). Asesmen, Pengayaan & Remedial, serta Refleksi',
                [{ label: 'Perbaiki Bahasa', action: 'perbaiki_bahasa' }]
              )}

              {editingSections['sec-asesmen'] ? (
                <div className="space-y-3 text-sm">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Asesmen Awal</label>
                    <textarea
                      rows={2}
                      value={draft.komponenInti.asesmenPembelajaran.asesmenAwal}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          komponenInti: {
                            ...p.komponenInti,
                            asesmenPembelajaran: {
                              ...p.komponenInti.asesmenPembelajaran,
                              asesmenAwal: e.target.value,
                            },
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Asesmen Formatif</label>
                    <textarea
                      rows={2}
                      value={draft.komponenInti.asesmenPembelajaran.asesmenFormatif}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          komponenInti: {
                            ...p.komponenInti,
                            asesmenPembelajaran: {
                              ...p.komponenInti.asesmenPembelajaran,
                              asesmenFormatif: e.target.value,
                            },
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Asesmen Sumatif</label>
                    <textarea
                      rows={2}
                      value={draft.komponenInti.asesmenPembelajaran.asesmenSumatif}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          komponenInti: {
                            ...p.komponenInti,
                            asesmenPembelajaran: {
                              ...p.komponenInti.asesmenPembelajaran,
                              asesmenSumatif: e.target.value,
                            },
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Pengayaan</label>
                      <textarea
                        rows={2}
                        value={draft.komponenInti.pengayaanRemedial.pengayaan}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            komponenInti: {
                              ...p.komponenInti,
                              pengayaanRemedial: {
                                ...p.komponenInti.pengayaanRemedial,
                                pengayaan: e.target.value,
                              },
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Remedial</label>
                      <textarea
                        rows={2}
                        value={draft.komponenInti.pengayaanRemedial.remedial}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            komponenInti: {
                              ...p.komponenInti,
                              pengayaanRemedial: {
                                ...p.komponenInti.pengayaanRemedial,
                                remedial: e.target.value,
                              },
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 text-sm text-slate-700">
                  <p><strong>Asesmen Awal:</strong> {draft.komponenInti.asesmenPembelajaran.asesmenAwal}</p>
                  <p><strong>Asesmen Formatif:</strong> {draft.komponenInti.asesmenPembelajaran.asesmenFormatif}</p>
                  <p><strong>Asesmen Sumatif:</strong> {draft.komponenInti.asesmenPembelajaran.asesmenSumatif}</p>
                  <p><strong>Teknik &amp; Instrumen:</strong> {draft.komponenInti.asesmenPembelajaran.teknikDanInstrumen}</p>
                  <p><strong>Pengayaan:</strong> {draft.komponenInti.pengayaanRemedial.pengayaan}</p>
                  <p><strong>Remedial:</strong> {draft.komponenInti.pengayaanRemedial.remedial}</p>
                  <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                    <div>
                      <strong>Refleksi Guru:</strong>
                      <ul className="mt-1 list-disc pl-5 text-xs space-y-0.5">
                        {draft.komponenInti.refleksiGuru.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <strong>Refleksi Peserta Didik:</strong>
                      <ul className="mt-1 list-disc pl-5 text-xs space-y-0.5">
                        {draft.komponenInti.refleksiPesertaDidik.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* SECTION 6: LKPD */}
            <section
              id="sec-lkpd"
              className="rounded-xl border border-[#DCE6DF] bg-white p-6 space-y-4"
            >
              {renderSectionToolbar(
                'lkpd',
                'sec-lkpd',
                'Bagian III (2). Lembar Kerja Peserta Didik (LKPD)',
                [{ label: 'Kembangkan LKPD', action: 'kembangkan_lkpd' }]
              )}

              {editingSections['sec-lkpd'] ? (
                <div className="space-y-3 text-sm">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Judul LKPD</label>
                    <input
                      type="text"
                      value={draft.lampiran.lkpd.judul}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          lampiran: {
                            ...p.lampiran,
                            lkpd: { ...p.lampiran.lkpd, judul: e.target.value },
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Tujuan LKPD</label>
                    <textarea
                      rows={2}
                      value={draft.lampiran.lkpd.tujuan}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          lampiran: {
                            ...p.lampiran,
                            lkpd: { ...p.lampiran.lkpd, tujuan: e.target.value },
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-slate-600">Daftar Aktivitas LKPD</label>
                    {draft.lampiran.lkpd.tugasAktivitas.map((t, idx) => (
                      <div key={t.nomor} className="rounded-lg border border-slate-200 p-3 space-y-2">
                        <input
                          type="text"
                          value={t.instruksi}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((p) => {
                              const nextTugas = [...p.lampiran.lkpd.tugasAktivitas];
                              nextTugas[idx] = { ...nextTugas[idx], instruksi: val };
                              return {
                                ...p,
                                lampiran: {
                                  ...p.lampiran,
                                  lkpd: { ...p.lampiran.lkpd, tugasAktivitas: nextTugas },
                                },
                              };
                            });
                          }}
                          className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-medium"
                        />
                        <textarea
                          rows={2}
                          value={t.ruangJawabanPanduan}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((p) => {
                              const nextTugas = [...p.lampiran.lkpd.tugasAktivitas];
                              nextTugas[idx] = { ...nextTugas[idx], ruangJawabanPanduan: val };
                              return {
                                ...p,
                                lampiran: {
                                  ...p.lampiran,
                                  lkpd: { ...p.lampiran.lkpd, tugasAktivitas: nextTugas },
                                },
                              };
                            });
                          }}
                          className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 text-sm text-slate-700">
                  <p className="font-semibold text-slate-900">{draft.lampiran.lkpd.judul}</p>
                  <p><strong>Tujuan:</strong> {draft.lampiran.lkpd.tujuan}</p>
                  <div>
                    <strong>Petunjuk Belajar:</strong>
                    <ol className="mt-1 list-decimal pl-5 text-xs space-y-0.5">
                      {draft.lampiran.lkpd.petunjukBelajar.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ol>
                  </div>
                  <div className="space-y-2 pt-1">
                    {draft.lampiran.lkpd.tugasAktivitas.map((t) => (
                      <div key={t.nomor} className="rounded-lg bg-[#F7FAF8] p-3 text-xs">
                        <p className="font-semibold text-slate-900">
                          {t.nomor}. {t.instruksi}
                        </p>
                        <p className="mt-1 text-slate-600">{t.ruangJawabanPanduan}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* SECTION 7: EVALUASI, KISI-KISI, KUNCI, RUBRIK */}
            <section
              id="sec-evaluasi"
              className="rounded-xl border border-[#DCE6DF] bg-white p-6 space-y-4"
            >
              {renderSectionToolbar(
                'evaluasiKisiKunciRubrik',
                'sec-evaluasi',
                'Bagian III (3–7). Instrumen Asesmen, Kisi-Kisi, Soal Evaluasi, Kunci & Rubrik',
                [{ label: 'Buat Variasi Soal', action: 'variasi_soal' }]
              )}

              {editingSections['sec-evaluasi'] ? (
                <div className="space-y-4 text-xs">
                  <p className="font-semibold text-slate-800">Edit Butir Soal &amp; Kunci Jawaban</p>
                  {draft.lampiran.soalEvaluasi.map((soal, idx) => (
                    <div key={soal.nomor} className="rounded-lg border border-slate-200 p-3 space-y-2">
                      <p className="font-semibold text-slate-900">Soal #{soal.nomor} ({soal.bentuk})</p>
                      <textarea
                        rows={2}
                        value={soal.pertanyaan}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((p) => {
                            const nextSoal = [...p.lampiran.soalEvaluasi];
                            nextSoal[idx] = { ...nextSoal[idx], pertanyaan: val };
                            return {
                              ...p,
                              lampiran: { ...p.lampiran, soalEvaluasi: nextSoal },
                            };
                          });
                        }}
                        className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                      {draft.lampiran.kunciJawaban[idx] && (
                        <input
                          type="text"
                          value={draft.lampiran.kunciJawaban[idx].jawaban}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((p) => {
                              const nextKunci = [...p.lampiran.kunciJawaban];
                              nextKunci[idx] = { ...nextKunci[idx], jawaban: val };
                              return {
                                ...p,
                                lampiran: { ...p.lampiran, kunciJawaban: nextKunci },
                              };
                            });
                          }}
                          className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                          placeholder="Kunci jawaban..."
                        />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4 text-xs text-slate-700">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Kisi-Kisi Soal</p>
                    <div className="mt-1.5 overflow-x-auto">
                      <table className="w-full border-collapse border border-slate-200">
                        <thead>
                          <tr className="bg-slate-50">
                            <th className="border border-slate-200 px-2 py-1.5 text-center w-10">No</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Indikator Soal</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Level</th>
                            <th className="border border-slate-200 px-2.5 py-1.5 text-left">Bentuk</th>
                          </tr>
                        </thead>
                        <tbody>
                          {draft.lampiran.kisiKisiSoal.map((k) => (
                            <tr key={k.nomor}>
                              <td className="border border-slate-200 px-2 py-1.5 text-center tabular-nums">{k.nomor}</td>
                              <td className="border border-slate-200 px-2.5 py-1.5">{k.indikatorSoal}</td>
                              <td className="border border-slate-200 px-2.5 py-1.5">{k.levelKognitif}</td>
                              <td className="border border-slate-200 px-2.5 py-1.5">{k.bentukSoal}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-900">Soal Evaluasi ({draft.lampiran.soalEvaluasi.length} butir)</p>
                    <ol className="mt-1.5 space-y-2 text-sm">
                      {draft.lampiran.soalEvaluasi.map((s) => (
                        <li key={s.nomor}>
                          <span className="font-semibold tabular-nums">{s.nomor}.</span> [{s.bentuk}]{' '}
                          {s.pertanyaan}
                          {s.pilihan && s.pilihan.length > 0 && (
                            <ul className="mt-0.5 pl-5 text-xs text-slate-600 space-y-0.5">
                              {s.pilihan.map((opt, i) => (
                                <li key={i}>{opt}</li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}
            </section>

            {/* SECTION 8: RINGKASAN, GLOSARIUM, DAFTAR PUSTAKA */}
            <section
              id="sec-pustaka"
              className="rounded-xl border border-[#DCE6DF] bg-white p-6 space-y-4"
            >
              {renderSectionToolbar(
                'ringkasanGlosariumPustaka',
                'sec-pustaka',
                'Bagian III (1, 8, 9). Ringkasan Materi, Glosarium & Daftar Pustaka',
                [{ label: 'Perbaiki Bahasa', action: 'perbaiki_bahasa' }]
              )}

              {editingSections['sec-pustaka'] ? (
                <div className="space-y-3 text-sm">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Ringkasan Materi</label>
                    <textarea
                      rows={4}
                      value={draft.lampiran.ringkasanMateri}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          lampiran: { ...p.lampiran, ringkasanMateri: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Daftar Pustaka (satu baris per referensi)
                    </label>
                    <textarea
                      rows={3}
                      value={draft.lampiran.daftarPustaka.join('\n')}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          lampiran: {
                            ...p.lampiran,
                            daftarPustaka: linesToArray(e.target.value),
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-slate-700">
                  <div>
                    <strong>Ringkasan Materi:</strong>
                    <p className="mt-1 whitespace-pre-line">{draft.lampiran.ringkasanMateri}</p>
                  </div>
                  <div>
                    <strong>Glosarium:</strong>
                    <ul className="mt-1 space-y-1 text-xs">
                      {draft.lampiran.glosarium.map((g, i) => (
                        <li key={i}>
                          <strong>{g.istilah}:</strong> {g.definisi}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <strong>Daftar Pustaka:</strong>
                    <ul className="mt-1 list-disc pl-5 text-xs space-y-0.5">
                      {draft.lampiran.daftarPustaka.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>

            {/* SECTION 9: PENGESAHAN */}
            <section
              id="sec-pengesahan"
              className="rounded-xl border border-[#DCE6DF] bg-white p-6 space-y-4"
            >
              <h2 className="font-display text-base font-bold text-[#0B4631]">
                Kolom Pengesahan (Untuk Ekspor Word &amp; PDF)
              </h2>
              <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600">Tempat &amp; Tanggal</label>
                  <input
                    type="text"
                    value={draft.pengesahan.tempatTanggal}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pengesahan: { ...p.pengesahan, tempatTanggal: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Nama Kepala Madrasah / Sekolah</label>
                  <input
                    type="text"
                    value={draft.pengesahan.kepalaMadrasah}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pengesahan: { ...p.pengesahan, kepalaMadrasah: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">NIP/NIY Kepala Madrasah / Sekolah</label>
                  <input
                    type="text"
                    value={draft.pengesahan.nipKepala}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pengesahan: { ...p.pengesahan, nipKepala: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Nama Guru Mata Pelajaran</label>
                  <input
                    type="text"
                    value={draft.pengesahan.guruMapel}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pengesahan: { ...p.pengesahan, guruMapel: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">NIP/NIY Guru</label>
                  <input
                    type="text"
                    value={draft.pengesahan.nipGuru}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pengesahan: { ...p.pengesahan, nipGuru: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* MODAL: Targeted AI Revision */}
      {revisionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Revisi AI Bagian Tertentu
              </h3>
              <button
                type="button"
                onClick={() => setRevisionModal(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-600">
              Bagian yang akan direvisi: <strong>{revisionModal.sectionTitle}</strong>. Bagian lain
              yang sudah Anda setujui tidak akan berubah.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Jenis Tindakan AI</label>
                <select
                  value={selectedAction}
                  onChange={(e) => setSelectedAction(e.target.value as RevisionActionType)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="regenerate">Susun Ulang (Regenerate Bagian Ini)</option>
                  <option value="perbaiki_bahasa">Perbaiki Tata Bahasa Akademik</option>
                  {revisionModal.sectionKey === 'langkahPembelajaran' && (
                    <>
                      <option value="tambah_aktivitas">Tambahkan Aktivitas Pembelajaran</option>
                      <option value="sederhanakan_kegiatan">Sederhanakan Kegiatan Pembelajaran</option>
                    </>
                  )}
                  {revisionModal.sectionKey === 'lkpd' && (
                    <option value="kembangkan_lkpd">Kembangkan LKPD Lebih Aplikatif</option>
                  )}
                  {revisionModal.sectionKey === 'evaluasiKisiKunciRubrik' && (
                    <option value="variasi_soal">Buat Variasi Soal &amp; Kisi-Kisi Baru</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Catatan / Instruksi Tambahan Guru (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={customInstruction}
                  onChange={(e) => setCustomInstruction(e.target.value)}
                  placeholder="Contoh: Tekankan diskusi kelompok kecil dan sertakan contoh kehidupan santri di asrama..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRevisionModal(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={submitRevisionDialog}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B4631] px-4 py-2 text-xs font-semibold text-white hover:bg-[#073323]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Terapkan Revisi AI
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Ubah Alokasi Waktu */}
      {timeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Ubah Alokasi Waktu Pembelajaran
              </h3>
              <button
                type="button"
                onClick={() => setTimeModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-600">
              AI akan menghitung ulang pembagian durasi menit pada Langkah-Langkah Pembelajaran agar
              sesuai dengan alokasi waktu baru tanpa mengubah bagian modul lainnya.
            </p>
            <div className="mt-4">
              <label className="block text-xs font-medium text-slate-700">Alokasi Waktu Baru</label>
              <input
                type="text"
                value={newAlokasiInput}
                onChange={(e) => setNewAlokasiInput(e.target.value)}
                placeholder="Contoh: 3 x 40 menit (120 menit)"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTimeModalOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!newAlokasiInput.trim()}
                onClick={async () => {
                  const val = newAlokasiInput.trim();
                  setTimeModalOpen(false);
                  await handleQuickAiAction('langkahPembelajaran', 'ubah_alokasi_waktu', undefined, {
                    newAlokasiWaktu: val,
                  });
                }}
                className="rounded-lg bg-[#0B4631] px-4 py-2 text-xs font-semibold text-white hover:bg-[#073323]"
              >
                Sesuaikan Waktu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Ganti Model Pembelajaran */}
      {modelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-display text-base font-bold text-slate-900">
                Ganti Model Pembelajaran &amp; Susun Ulang Inti
              </h3>
              <button
                type="button"
                onClick={() => setModelModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-600">
              AI akan menyusun ulang Kegiatan Pembelajaran sesuai sintaks model baru tanpa menghapus
              CP, TP, materi, maupun lampiran yang sudah Anda setujui.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Model Pembelajaran Baru</label>
                <select
                  value={newModelSelect}
                  onChange={(e) => setNewModelSelect(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {LEARNING_MODELS.filter((m) => m !== 'Model pembelajaran lainnya').map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              {newModelSelect === 'Cooperative Learning' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Sub-Model Cooperative Learning
                  </label>
                  <select
                    value={newSubModelSelect}
                    onChange={(e) => setNewSubModelSelect(e.target.value as CooperativeSubModel)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {COOPERATIVE_SUB_MODELS.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModelModalOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  setModelModalOpen(false);
                  await handleQuickAiAction('langkahPembelajaran', 'ganti_model', undefined, {
                    newModel: newModelSelect,
                    newSubModel:
                      newModelSelect === 'Cooperative Learning' ? newSubModelSelect : undefined,
                  });
                }}
                className="rounded-lg bg-[#0B4631] px-4 py-2 text-xs font-semibold text-white hover:bg-[#073323]"
              >
                Ganti &amp; Susun Ulang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
