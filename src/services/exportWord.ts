import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type { ModulAjarContent } from '../types/modul';

const FONT_NAME = 'Times New Roman';
const BODY_SIZE = 24; // 12pt in half-points
const TABLE_SIZE = 22; // 11pt in half-points

const TABLE_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 4, color: '64748B' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: '64748B' },
  left: { style: BorderStyle.SINGLE, size: 4, color: '64748B' },
  right: { style: BorderStyle.SINGLE, size: 4, color: '64748B' },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: '94A3B8' },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: '94A3B8' },
};

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

function p(text: string, options?: { bold?: boolean; italic?: boolean; spaceAfter?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType] }): Paragraph {
  return new Paragraph({
    alignment: options?.align,
    spacing: { after: options?.spaceAfter ?? 100, line: 276 },
    children: [
      new TextRun({
        text,
        font: FONT_NAME,
        size: BODY_SIZE,
        bold: options?.bold,
        italics: options?.italic,
      }),
    ],
  });
}

function sectionHeader(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 280, after: 140 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 8, color: '0B4631' },
    },
    children: [
      new TextRun({
        text,
        font: FONT_NAME,
        size: 26, // 13pt
        bold: true,
        color: '0B4631',
      }),
    ],
  });
}

function subHeader(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 180, after: 80 },
    children: [
      new TextRun({
        text,
        font: FONT_NAME,
        size: BODY_SIZE,
        bold: true,
        color: '0F172A',
      }),
    ],
  });
}

function bulletList(items: string[]): Paragraph[] {
  return items.map(
    (item) =>
      new Paragraph({
        bullet: { level: 0 },
        spacing: { after: 60, line: 276 },
        children: [
          new TextRun({
            text: item,
            font: FONT_NAME,
            size: BODY_SIZE,
          }),
        ],
      })
  );
}

function numberedList(items: string[]): Paragraph[] {
  return items.map(
    (item, idx) =>
      new Paragraph({
        spacing: { after: 60, line: 276 },
        indent: { left: 360 },
        children: [
          new TextRun({
            text: `${idx + 1}. ${item}`,
            font: FONT_NAME,
            size: BODY_SIZE,
          }),
        ],
      })
  );
}

function cellParagraph(text: string, bold = false, align?: (typeof AlignmentType)[keyof typeof AlignmentType]): Paragraph {
  return new Paragraph({
    alignment: align,
    spacing: { before: 40, after: 40, line: 240 },
    children: [
      new TextRun({
        text: text || '-',
        font: FONT_NAME,
        size: TABLE_SIZE,
        bold,
      }),
    ],
  });
}

function makeTable(headers: string[], rows: string[][], columnWidthsPercent?: number[]): Table {
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) => {
      const width = columnWidthsPercent?.[i];
      return new TableCell({
        shading: { type: ShadingType.CLEAR, fill: 'EAF3ED' },
        width: width ? { size: width, type: WidthType.PERCENTAGE } : undefined,
        margins: { top: 80, bottom: 80, left: 100, right: 100 },
        children: [cellParagraph(h, true)],
      });
    }),
  });

  const dataRows = rows.map(
    (row) =>
      new TableRow({
        children: row.map((cell, i) => {
          const width = columnWidthsPercent?.[i];
          return new TableCell({
            width: width ? { size: width, type: WidthType.PERCENTAGE } : undefined,
            margins: { top: 70, bottom: 70, left: 100, right: 100 },
            children: [cellParagraph(cell)],
          });
        }),
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: TABLE_BORDERS,
    rows: [headerRow, ...dataRows],
  });
}

function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 60);
}

export async function exportModulToWord(content: ModulAjarContent): Promise<void> {
  const { informasiUmum, komponenInti, lampiran, catatanVerifikasi, pengesahan } = content;
  const id = informasiUmum.identitasModul;

  const isSmk = id.jenjang.toUpperCase().includes('SMK');

  const children: Array<Paragraph | Table> = [
    // Title Header
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: id.namaMadrasah.toUpperCase(),
          font: FONT_NAME,
          size: 26,
          bold: true,
          color: '0B4631',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: isSmk ? 'MODUL AJAR KURIKULUM MERDEKA' : 'MODUL AJAR KURIKULUM MADRASAH',
          font: FONT_NAME,
          size: 30,
          bold: true,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      border: {
        bottom: { style: BorderStyle.DOUBLE, size: 12, color: '0F172A' },
      },
      children: [
        new TextRun({
          text: `${id.mataPelajaran} · ${id.jenjang} (${id.kelasFase}) · Semester ${id.semester} Tahun Pelajaran ${id.tahunPelajaran}`,
          font: FONT_NAME,
          size: BODY_SIZE,
        }),
      ],
    }),
  ];

  if (catatanVerifikasi) {
    children.push(
      new Paragraph({
        spacing: { before: 120, after: 160 },
        shading: { type: ShadingType.CLEAR, fill: 'FBF8F1' },
        children: [
          new TextRun({
            text: `Catatan Verifikasi Guru: ${catatanVerifikasi}`,
            font: FONT_NAME,
            size: 20,
            italics: true,
          }),
        ],
      })
    );
  }

  // BAGIAN I
  children.push(sectionHeader('BAGIAN I. INFORMASI UMUM'));
  children.push(subHeader('1. Identitas Modul Ajar'));
  children.push(
    makeTable(
      ['Komponen', 'Keterangan'],
      [
        ['Nama Madrasah / Satuan Pendidikan', id.namaMadrasah],
        ['Nama Penyusun / Guru', id.namaGuru],
        ['Mata Pelajaran', id.mataPelajaran],
        ['Jenjang / Kelas / Fase', `${id.jenjang} / ${id.kelasFase}`],
        ['Semester / Tahun Pelajaran', `${id.semester} / ${id.tahunPelajaran}`],
        ['Alokasi Waktu', id.alokasiWaktu],
        ['Jumlah Pertemuan', `${id.jumlahPertemuan} Pertemuan`],
        ['Topik / Materi Pembelajaran', id.topikMateri],
      ],
      [35, 65]
    )
  );

  children.push(subHeader('2. Kompetensi Awal'));
  children.push(p(informasiUmum.kompetensiAwal));

  children.push(subHeader('3. Karakteristik Peserta Didik'));
  children.push(p(informasiUmum.karakteristikPesertaDidik));

  children.push(subHeader('4. Profil Pelajar dan Karakter yang Dikembangkan'));
  children.push(...bulletList(informasiUmum.profilPelajarKarakter));

  children.push(subHeader('5. Sarana dan Prasarana'));
  children.push(
    makeTable(
      ['Media Pembelajaran', 'Alat dan Bahan', 'Sumber Belajar'],
      [
        [
          informasiUmum.saranaPrasarana.media.join('; '),
          informasiUmum.saranaPrasarana.alatBahan.join('; '),
          informasiUmum.saranaPrasarana.sumberBelajar.join('; '),
        ],
      ],
      [33, 33, 34]
    )
  );

  children.push(subHeader('6. Target Peserta Didik'));
  children.push(p(informasiUmum.targetPesertaDidik));

  children.push(subHeader('7. Model Pembelajaran'));
  children.push(p(informasiUmum.modelPembelajaran));

  children.push(subHeader('8. Pendekatan dan Metode Pembelajaran'));
  children.push(p(`Pendekatan: ${informasiUmum.pendekatanMetode.pendekatan.join(', ')}`));
  children.push(p(`Metode: ${informasiUmum.pendekatanMetode.metode.join(', ')}`));

  // BAGIAN II
  children.push(sectionHeader('BAGIAN II. KOMPONEN INTI'));

  children.push(subHeader('1. Capaian Pembelajaran (CP)'));
  children.push(p(komponenInti.capaianPembelajaran));

  children.push(subHeader('2. Tujuan Pembelajaran (TP)'));
  children.push(...numberedList(komponenInti.tujuanPembelajaran));

  children.push(subHeader('3. Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)'));
  children.push(
    makeTable(
      ['Kode', 'Kriteria', 'Indikator Ketercapaian'],
      komponenInti.kktp.map((k) => [k.kode, k.kriteria, k.indikator]),
      [15, 35, 50]
    )
  );

  children.push(subHeader('4. Pemahaman Bermakna'));
  children.push(p(komponenInti.pemahamanBermakna));

  children.push(subHeader('5. Pertanyaan Pemantik'));
  children.push(...bulletList(komponenInti.pertanyaanPemantik));

  children.push(subHeader('6. Materi Pembelajaran'));
  children.push(p(komponenInti.materiPembelajaran.uraianMateri));
  children.push(
    p(
      `Integrasi Nilai Kepesantrenan Maskumambang: ${komponenInti.materiPembelajaran.integrasiNilaiPesantren}`
    )
  );
  children.push(
    p(`Dalil / Referensi Keislaman: ${komponenInti.materiPembelajaran.dalilAtauReferensiKeislaman}`)
  );

  children.push(subHeader('7. Media dan Sumber Belajar'));
  children.push(...bulletList(komponenInti.mediaSumberBelajar));

  children.push(subHeader('8. Langkah-Langkah Pembelajaran'));
  for (const pertemuan of komponenInti.langkahPembelajaran) {
    children.push(
      p(
        `Pertemuan ${pertemuan.pertemuanKe}: ${pertemuan.judulPertemuan} (${pertemuan.alokasiWaktuPertemuan})`,
        { bold: true, spaceAfter: 80 }
      )
    );

    children.push(p('A. Kegiatan Pendahuluan', { bold: true, spaceAfter: 60 }));
    children.push(
      makeTable(
        ['Tahapan', 'Aktivitas Guru', 'Aktivitas Peserta Didik', 'Waktu'],
        pertemuan.pendahuluan.map((r) => [
          r.aspek,
          r.aktivitasGuru,
          r.aktivitasPesertaDidik,
          r.waktu,
        ]),
        [18, 36, 36, 10]
      )
    );

    children.push(
      p(`B. Kegiatan Inti (${pertemuan.inti.namaModel})`, {
        bold: true,
        spaceAfter: 60,
      })
    );
    children.push(
      makeTable(
        ['Tahapan/Sintaks', 'Aktivitas Guru', 'Aktivitas Peserta Didik', 'Alokasi Waktu'],
        pertemuan.inti.sintaks.map((s) => [
          s.tahapanSintaks,
          s.aktivitasGuru,
          s.aktivitasPesertaDidik,
          s.alokasiWaktu,
        ]),
        [20, 35, 35, 10]
      )
    );

    children.push(p('C. Kegiatan Penutup', { bold: true, spaceAfter: 60 }));
    children.push(
      makeTable(
        ['Tahapan', 'Aktivitas Guru', 'Aktivitas Peserta Didik', 'Waktu'],
        pertemuan.penutup.map((r) => [
          r.aspek,
          r.aktivitasGuru,
          r.aktivitasPesertaDidik,
          r.waktu,
        ]),
        [18, 36, 36, 10]
      )
    );
  }

  children.push(subHeader('9. Asesmen Pembelajaran'));
  children.push(p(`Asesmen Awal: ${komponenInti.asesmenPembelajaran.asesmenAwal}`));
  children.push(p(`Asesmen Formatif: ${komponenInti.asesmenPembelajaran.asesmenFormatif}`));
  children.push(p(`Asesmen Sumatif: ${komponenInti.asesmenPembelajaran.asesmenSumatif}`));
  children.push(
    p(`Teknik dan Instrumen: ${komponenInti.asesmenPembelajaran.teknikDanInstrumen}`)
  );

  children.push(subHeader('10. Pengayaan dan Remedial'));
  children.push(p(`Pengayaan: ${komponenInti.pengayaanRemedial.pengayaan}`));
  children.push(p(`Remedial: ${komponenInti.pengayaanRemedial.remedial}`));

  children.push(subHeader('11. Refleksi Guru'));
  children.push(...bulletList(komponenInti.refleksiGuru));

  children.push(subHeader('12. Refleksi Peserta Didik'));
  children.push(...bulletList(komponenInti.refleksiPesertaDidik));

  // BAGIAN III
  children.push(sectionHeader('BAGIAN III. LAMPIRAN'));

  children.push(subHeader('1. Ringkasan Materi Pembelajaran'));
  children.push(p(lampiran.ringkasanMateri));

  children.push(subHeader('2. Lembar Kerja Peserta Didik (LKPD)'));
  children.push(p(lampiran.lkpd.judul, { bold: true }));
  children.push(p(`Tujuan: ${lampiran.lkpd.tujuan}`));
  children.push(p('Petunjuk Belajar:', { bold: true, spaceAfter: 40 }));
  children.push(...numberedList(lampiran.lkpd.petunjukBelajar));
  children.push(p(`Alat dan Bahan: ${lampiran.lkpd.alatBahan.join(', ')}`));
  children.push(
    makeTable(
      ['No', 'Instruksi Tugas / Aktivitas', 'Panduan Jawaban / Produk'],
      lampiran.lkpd.tugasAktivitas.map((t) => [
        String(t.nomor),
        t.instruksi,
        t.ruangJawabanPanduan,
      ]),
      [8, 52, 40]
    )
  );

  children.push(subHeader('3. Instrumen Asesmen'));
  children.push(p(lampiran.instrumenAsesmen.deskripsi));
  children.push(
    makeTable(
      ['Aspek Penilaian', 'Teknik', 'Bentuk Instrumen', 'Waktu'],
      lampiran.instrumenAsesmen.aspekPenilaian.map((a) => [
        a.aspek,
        a.teknik,
        a.bentuk,
        a.waktu,
      ]),
      [30, 22, 28, 20]
    )
  );

  children.push(subHeader('4. Kisi-Kisi Soal'));
  children.push(
    makeTable(
      ['No', 'Tujuan Pembelajaran', 'Materi', 'Indikator Soal', 'Level', 'Bentuk'],
      lampiran.kisiKisiSoal.map((k) => [
        String(k.nomor),
        k.tujuanPembelajaran,
        k.materi,
        k.indikatorSoal,
        k.levelKognitif,
        k.bentukSoal,
      ]),
      [6, 22, 16, 30, 13, 13]
    )
  );

  children.push(subHeader('5. Soal Evaluasi'));
  for (const s of lampiran.soalEvaluasi) {
    children.push(p(`${s.nomor}. [${s.bentuk}] ${s.pertanyaan}`, { spaceAfter: 40 }));
    if (s.pilihan && s.pilihan.length > 0) {
      for (const opt of s.pilihan) {
        children.push(
          new Paragraph({
            indent: { left: 420 },
            spacing: { after: 30 },
            children: [new TextRun({ text: opt, font: FONT_NAME, size: BODY_SIZE })],
          })
        );
      }
    }
  }

  children.push(subHeader('6. Kunci Jawaban dan Pedoman Penskoran'));
  children.push(
    makeTable(
      ['No', 'Kunci Jawaban', 'Pedoman Penskoran'],
      lampiran.kunciJawaban.map((k) => [String(k.nomor), k.jawaban, k.pedomanPenskoran]),
      [8, 47, 45]
    )
  );

  children.push(subHeader('7. Rubrik Penilaian'));
  children.push(
    makeTable(
      ['Kriteria', 'Sangat Baik (4)', 'Baik (3)', 'Cukup (2)', 'Perlu Bimbingan (1)'],
      lampiran.rubrikPenilaian.map((r) => [
        r.kriteria,
        r.sangatBaik,
        r.baik,
        r.cukup,
        r.perluBimbingan,
      ]),
      [20, 20, 20, 20, 20]
    )
  );

  children.push(subHeader('8. Glosarium'));
  children.push(
    ...lampiran.glosarium.map(
      (g) =>
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({ text: `${g.istilah}: `, font: FONT_NAME, size: BODY_SIZE, bold: true }),
            new TextRun({ text: g.definisi, font: FONT_NAME, size: BODY_SIZE }),
          ],
        })
    )
  );

  children.push(subHeader('9. Daftar Pustaka / Referensi'));
  children.push(...bulletList(lampiran.daftarPustaka));

  // Signature block
  children.push(new Paragraph({ spacing: { before: 320, after: 100 } }));
  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: NO_BORDERS,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                cellParagraph('Mengetahui,', false, AlignmentType.CENTER),
                cellParagraph(isSmk ? 'Kepala Sekolah' : 'Kepala Madrasah', true, AlignmentType.CENTER),
                new Paragraph({ spacing: { before: 600, after: 100 } }),
                cellParagraph(pengesahan.kepalaMadrasah, true, AlignmentType.CENTER),
                cellParagraph(`NIP/NIY. ${pengesahan.nipKepala || '-'}`, false, AlignmentType.CENTER),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                cellParagraph(pengesahan.tempatTanggal, false, AlignmentType.CENTER),
                cellParagraph('Guru Mata Pelajaran', true, AlignmentType.CENTER),
                new Paragraph({ spacing: { before: 600, after: 100 } }),
                cellParagraph(pengesahan.guruMapel, true, AlignmentType.CENTER),
                cellParagraph(`NIP/NIY. ${pengesahan.nipGuru || '-'}`, false, AlignmentType.CENTER),
              ],
            }),
          ],
        }),
      ],
    })
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width in twips
              height: 16838, // A4 height in twips
            },
            margin: {
              top: 1417, // 2.5 cm
              bottom: 1417,
              left: 1417,
              right: 1134, // 2.0 cm
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `${id.namaMadrasah} | Modul Ajar ${id.mataPelajaran}`,
                    font: FONT_NAME,
                    size: 18,
                    color: '64748B',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({ text: 'Halaman ', font: FONT_NAME, size: 18, color: '64748B' }),
                  new TextRun({ children: [PageNumber.CURRENT], font: FONT_NAME, size: 18, color: '64748B' }),
                  new TextRun({ text: ' dari ', font: FONT_NAME, size: 18, color: '64748B' }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT_NAME, size: 18, color: '64748B' }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `Modul_Ajar_${sanitizeFilename(id.mataPelajaran)}_${sanitizeFilename(id.topikMateri)}.docx`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
