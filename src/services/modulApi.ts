import type {
  InformasiUmum,
  KomponenInti,
  LampiranModul,
  ModulAjarContent,
  ModulInputData,
  PertemuanPembelajaran,
  RevisableSectionKey,
  RevisionActionType,
} from '../types/modul';

export async function generateModulAjar(input: ModulInputData): Promise<ModulAjarContent> {
  const response = await fetch('/api/modul/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      payload && typeof payload.error === 'string'
        ? payload.error
        : 'Gagal menyusun Modul Ajar. Periksa kembali isian Anda dan coba lagi.'
    );
  }

  const content = payload?.content as ModulAjarContent | undefined;
  if (
    !content ||
    !content.informasiUmum ||
    !content.informasiUmum.identitasModul ||
    !content.komponenInti ||
    !content.lampiran
  ) {
    throw new Error(
      'Respons AI tidak memuat struktur Modul Ajar yang lengkap. Silakan coba generate kembali.'
    );
  }

  return content;
}

export interface ReviseSectionRequest {
  currentModul: ModulAjarContent;
  input: ModulInputData;
  sectionKey: RevisableSectionKey;
  actionType: RevisionActionType;
  instruction?: string;
  newModel?: string;
  newSubModel?: string;
  newAlokasiWaktu?: string;
}

interface ReviseSectionResponse {
  updatedPatch: Record<string, unknown>;
  updatedModelLabel?: string;
  updatedAlokasiWaktu?: string;
}

export async function reviseModulAjarSection(
  req: ReviseSectionRequest
): Promise<ReviseSectionResponse> {
  const response = await fetch('/api/modul/revise-section', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      payload && typeof payload.error === 'string'
        ? payload.error
        : 'Gagal merevisi bagian modul. Silakan coba kembali.'
    );
  }
  if (!payload || !payload.updatedPatch || typeof payload.updatedPatch !== 'object') {
    throw new Error('Respons revisi AI tidak valid. Silakan coba kembali.');
  }
  return payload as ReviseSectionResponse;
}

/**
 * Merges ONLY the targeted section patch into currentModul so other
 * teacher-approved sections remain untouched.
 */
export function applyRevisionPatch(
  current: ModulAjarContent,
  sectionKey: RevisableSectionKey,
  result: ReviseSectionResponse
): ModulAjarContent {
  const patch = result.updatedPatch;
  const next: ModulAjarContent = {
    ...current,
    informasiUmum: { ...current.informasiUmum },
    komponenInti: { ...current.komponenInti },
    lampiran: { ...current.lampiran },
  };

  if (result.updatedModelLabel) {
    next.informasiUmum.modelPembelajaran = result.updatedModelLabel;
  }
  if (result.updatedAlokasiWaktu) {
    next.informasiUmum.identitasModul = {
      ...next.informasiUmum.identitasModul,
      alokasiWaktu: result.updatedAlokasiWaktu,
    };
  }

  switch (sectionKey) {
    case 'informasiUmum': {
      const candidate = (
        'informasiUmum' in patch && patch.informasiUmum && typeof patch.informasiUmum === 'object'
          ? patch.informasiUmum
          : patch
      ) as Partial<InformasiUmum>;
      next.informasiUmum = {
        ...next.informasiUmum,
        ...candidate,
        identitasModul: {
          ...next.informasiUmum.identitasModul,
          ...(candidate.identitasModul ?? {}),
        },
        saranaPrasarana: {
          ...next.informasiUmum.saranaPrasarana,
          ...(candidate.saranaPrasarana ?? {}),
        },
        pendekatanMetode: {
          ...next.informasiUmum.pendekatanMetode,
          ...(candidate.pendekatanMetode ?? {}),
        },
      };
      break;
    }
    case 'tujuanKktpPemahaman': {
      const p = patch as Partial<KomponenInti>;
      next.komponenInti = {
        ...next.komponenInti,
        tujuanPembelajaran: p.tujuanPembelajaran ?? next.komponenInti.tujuanPembelajaran,
        kktp: p.kktp ?? next.komponenInti.kktp,
        pemahamanBermakna: p.pemahamanBermakna ?? next.komponenInti.pemahamanBermakna,
        pertanyaanPemantik: p.pertanyaanPemantik ?? next.komponenInti.pertanyaanPemantik,
      };
      break;
    }
    case 'materiPembelajaran': {
      const p = patch as Partial<KomponenInti>;
      next.komponenInti = {
        ...next.komponenInti,
        materiPembelajaran: p.materiPembelajaran ?? next.komponenInti.materiPembelajaran,
        mediaSumberBelajar: p.mediaSumberBelajar ?? next.komponenInti.mediaSumberBelajar,
      };
      break;
    }
    case 'langkahPembelajaran': {
      const p = patch as { langkahPembelajaran?: PertemuanPembelajaran[] };
      if (Array.isArray(p.langkahPembelajaran)) {
        next.komponenInti = {
          ...next.komponenInti,
          langkahPembelajaran: p.langkahPembelajaran,
        };
      }
      break;
    }
    case 'asesmenPengayaanRefleksi': {
      const p = patch as Partial<KomponenInti>;
      next.komponenInti = {
        ...next.komponenInti,
        asesmenPembelajaran: p.asesmenPembelajaran ?? next.komponenInti.asesmenPembelajaran,
        pengayaanRemedial: p.pengayaanRemedial ?? next.komponenInti.pengayaanRemedial,
        refleksiGuru: p.refleksiGuru ?? next.komponenInti.refleksiGuru,
        refleksiPesertaDidik: p.refleksiPesertaDidik ?? next.komponenInti.refleksiPesertaDidik,
      };
      break;
    }
    case 'lkpd': {
      const candidate = (
        'lkpd' in patch && patch.lkpd && typeof patch.lkpd === 'object' ? patch.lkpd : patch
      ) as Partial<LampiranModul['lkpd']>;
      next.lampiran = {
        ...next.lampiran,
        lkpd: {
          ...next.lampiran.lkpd,
          ...candidate,
        },
      };
      break;
    }
    case 'evaluasiKisiKunciRubrik': {
      const p = patch as Partial<LampiranModul>;
      next.lampiran = {
        ...next.lampiran,
        instrumenAsesmen: p.instrumenAsesmen ?? next.lampiran.instrumenAsesmen,
        kisiKisiSoal: p.kisiKisiSoal ?? next.lampiran.kisiKisiSoal,
        soalEvaluasi: p.soalEvaluasi ?? next.lampiran.soalEvaluasi,
        kunciJawaban: p.kunciJawaban ?? next.lampiran.kunciJawaban,
        rubrikPenilaian: p.rubrikPenilaian ?? next.lampiran.rubrikPenilaian,
      };
      break;
    }
    case 'ringkasanGlosariumPustaka': {
      const p = patch as Partial<LampiranModul>;
      next.lampiran = {
        ...next.lampiran,
        ringkasanMateri: p.ringkasanMateri ?? next.lampiran.ringkasanMateri,
        glosarium: p.glosarium ?? next.lampiran.glosarium,
        daftarPustaka: p.daftarPustaka ?? next.lampiran.daftarPustaka,
      };
      break;
    }
  }

  return next;
}
