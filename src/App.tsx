/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { TopBar, type AppView } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { CreateModulForm } from './components/CreateModulForm';
import { HistoryView } from './components/HistoryView';
import { GuideView } from './components/GuideView';
import { ModulEditorView } from './components/ModulEditorView';
import {
  applyRevisionPatch,
  generateModulAjar,
  reviseModulAjarSection,
} from './services/modulApi';
import { createNewRecord, modulRepository } from './services/modulStorage';
import { exportModulToWord } from './services/exportWord';
import { exportModulToPdf } from './services/exportPdf';
import type {
  ModulInputData,
  RevisableSectionKey,
  RevisionActionType,
  SavedModulRecord,
} from './types/modul';

export default function App() {
  const [view, setView] = useState<AppView>('dashboard');
  const [savedModuls, setSavedModuls] = useState<SavedModulRecord[]>([]);
  const [activeRecord, setActiveRecord] = useState<SavedModulRecord | null>(null);
  const [editorInitialMode, setEditorInitialMode] = useState<'edit' | 'preview'>('edit');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const refreshHistory = async () => {
    const items = await modulRepository.list();
    setSavedModuls(items);
  };

  useEffect(() => {
    refreshHistory();
  }, []);

  const handleGenerateModul = async (input: ModulInputData) => {
    setIsGenerating(true);
    setGenerateError(null);
    try {
      const content = await generateModulAjar(input);
      const record = createNewRecord(input, content);
      const saved = await modulRepository.save(record);
      await refreshHistory();
      setActiveRecord(saved);
      setEditorInitialMode('edit');
      setView('editor');
    } catch (err) {
      setGenerateError(
        err instanceof Error
          ? err.message
          : 'Gagal menyusun modul ajar. Silakan periksa koneksi atau coba kembali.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenModul = (record: SavedModulRecord, mode: 'edit' | 'preview' = 'edit') => {
    setActiveRecord(record);
    setEditorInitialMode(mode);
    setView('editor');
  };

  const handleSaveRecord = async (updated: SavedModulRecord) => {
    const saved = await modulRepository.save(updated);
    setActiveRecord(saved);
    await refreshHistory();
  };

  const handleReviseSection = async (params: {
    sectionKey: RevisableSectionKey;
    actionType: RevisionActionType;
    instruction?: string;
    newModel?: string;
    newSubModel?: string;
    newAlokasiWaktu?: string;
  }) => {
    if (!activeRecord) return;

    const result = await reviseModulAjarSection({
      currentModul: activeRecord.content,
      input: activeRecord.input,
      sectionKey: params.sectionKey,
      actionType: params.actionType,
      instruction: params.instruction,
      newModel: params.newModel,
      newSubModel: params.newSubModel,
      newAlokasiWaktu: params.newAlokasiWaktu,
    });

    const nextContent = applyRevisionPatch(activeRecord.content, params.sectionKey, result);
    const nextInput = { ...activeRecord.input };
    if (params.actionType === 'ganti_model' && params.newModel) {
      nextInput.modelPembelajaran = params.newModel;
      if (params.newModel === 'Cooperative Learning' && params.newSubModel) {
        nextInput.subModelCooperative = params.newSubModel as ModulInputData['subModelCooperative'];
      }
    }
    if (params.actionType === 'ubah_alokasi_waktu' && params.newAlokasiWaktu) {
      nextInput.alokasiWaktu = params.newAlokasiWaktu;
    }

    const updatedRecord: SavedModulRecord = {
      ...activeRecord,
      input: nextInput,
      content: nextContent,
    };

    const saved = await modulRepository.save(updatedRecord);
    setActiveRecord(saved);
    await refreshHistory();
  };

  const handleDuplicate = async (id: string) => {
    await modulRepository.duplicate(id);
    await refreshHistory();
  };

  const handleDelete = async (id: string) => {
    await modulRepository.remove(id);
    if (activeRecord?.id === id) {
      setActiveRecord(null);
      if (view === 'editor') {
        setView('history');
      }
    }
    await refreshHistory();
  };

  const handleDownloadWord = async (record: SavedModulRecord) => {
    await exportModulToWord(record.content);
  };

  const handleDownloadPdf = async (record: SavedModulRecord) => {
    await exportModulToPdf(record.content);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF8] text-slate-900">
      <TopBar
        activeView={view}
        hasActiveModul={Boolean(activeRecord)}
        onNavigate={(nextView) => {
          setGenerateError(null);
          setView(nextView);
        }}
      />

      <main className="flex-1">
        {view === 'dashboard' && (
          <DashboardView
            savedModuls={savedModuls}
            onNavigate={setView}
            onOpenModul={(r) => handleOpenModul(r, 'edit')}
            onDuplicateModul={handleDuplicate}
            onDeleteModul={handleDelete}
          />
        )}

        {view === 'create' && (
          <CreateModulForm
            isGenerating={isGenerating}
            errorMessage={generateError}
            onSubmit={handleGenerateModul}
            onCancel={() => setView('dashboard')}
          />
        )}

        {view === 'history' && (
          <HistoryView
            records={savedModuls}
            onCreateNew={() => setView('create')}
            onOpenEditor={handleOpenModul}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
            onDownloadWord={handleDownloadWord}
            onDownloadPdf={handleDownloadPdf}
          />
        )}

        {view === 'guide' && <GuideView onStartCreate={() => setView('create')} />}

        {view === 'editor' && activeRecord && (
          <ModulEditorView
            key={activeRecord.id}
            record={activeRecord}
            initialMode={editorInitialMode}
            onSaveRecord={handleSaveRecord}
            onReviseSection={handleReviseSection}
            onDownloadWord={handleDownloadWord}
            onDownloadPdf={handleDownloadPdf}
          />
        )}
      </main>

      <footer className="no-print border-t border-[#DCE6DF] bg-white py-5 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-medium text-slate-600">
            AI GENERATED LESSON PLAN – Pondok Pesantren Maskumambang
          </p>
          <p>
            Merancang Pembelajaran Lebih Mudah, Kreatif, dan Bermakna · Developer: <span className="font-medium text-slate-700">Ali Rosyidi</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
