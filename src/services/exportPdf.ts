import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ModulAjarContent } from '../types/modul';

function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 60);
}

export async function exportModulToPdf(content: ModulAjarContent): Promise<void> {
  const { informasiUmum, komponenInti, lampiran, catatanVerifikasi, pengesahan } = content;
  const id = informasiUmum.identitasModul;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginLeft = 20;
  const marginRight = 20;
  const marginTop = 20;
  const marginBottom = 20;
  const contentWidth = pageWidth - marginLeft - marginRight;

  let y = marginTop;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - marginBottom) {
      doc.addPage();
      y = marginTop;
    }
  };

  const drawParagraph = (text: string, options?: { bold?: boolean; italic?: boolean; size?: number; indent?: number; spaceAfter?: number }) => {
    const fontSize = options?.size ?? 11;
    const indent = options?.indent ?? 0;
    const style = options?.bold ? 'bold' : options?.italic ? 'italic' : 'normal';
    doc.setFont('times', style);
    doc.setFontSize(fontSize);
    doc.setTextColor(15, 23, 42);

    const lines = doc.splitTextToSize(text || '-', contentWidth - indent) as string[];
    const lineHeight = fontSize * 0.45;
    for (const line of lines) {
      ensureSpace(lineHeight + 1);
      doc.text(line, marginLeft + indent, y);
      y += lineHeight;
    }
    y += options?.spaceAfter ?? 2.5;
  };

  const drawSectionHeader = (title: string) => {
    ensureSpace(12);
    y += 3;
    doc.setFont('times', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(11, 70, 49);
    doc.text(title, marginLeft, y);
    y += 1.8;
    doc.setDrawColor(11, 70, 49);
    doc.setLineWidth(0.5);
    doc.line(marginLeft, y, pageWidth - marginRight, y);
    y += 5;
  };

  const drawSubHeader = (title: string) => {
    ensureSpace(8);
    y += 1.5;
    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    doc.text(title, marginLeft, y);
    y += 5;
  };

  const drawTable = (headers: string[], body: string[][], colWidths?: number[]) => {
    ensureSpace(14);
    const columnStyles: Record<number, { cellWidth: number }> = {};
    if (colWidths) {
      colWidths.forEach((w, idx) => {
        columnStyles[idx] = { cellWidth: w };
      });
    }

    autoTable(doc, {
      startY: y,
      head: [headers],
      body,
      margin: { left: marginLeft, right: marginRight, top: marginTop, bottom: marginBottom },
      theme: 'grid',
      showHead: 'everyPage',
      styles: {
        font: 'times',
        fontSize: 9.5,
        textColor: [15, 23, 42],
        lineColor: [148, 163, 184],
        lineWidth: 0.2,
        cellPadding: 2.2,
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [234, 243, 237],
        textColor: [11, 70, 49],
        fontStyle: 'bold',
      },
      columnStyles,
    });

    const lastAutoTable = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
    y = (lastAutoTable?.finalY ?? y + 10) + 4;
  };

  const isSmk = id.jenjang.toUpperCase().includes('SMK');

  // Title Header
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(11, 70, 49);
  doc.text(id.namaMadrasah.toUpperCase(), pageWidth / 2, y, { align: 'center' });
  y += 6;

  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(
    isSmk ? 'MODUL AJAR KURIKULUM MERDEKA' : 'MODUL AJAR KURIKULUM MADRASAH',
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 5.5;

  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  doc.text(
    `${id.mataPelajaran} · ${id.jenjang} (${id.kelasFase}) · Semester ${id.semester} Tahun Pelajaran ${id.tahunPelajaran}`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 3.5;

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.6);
  doc.line(marginLeft, y, pageWidth - marginRight, y);
  y += 5;

  if (catatanVerifikasi) {
    drawParagraph(`Catatan Verifikasi Guru: ${catatanVerifikasi}`, {
      italic: true,
      size: 9.5,
      spaceAfter: 3,
    });
  }

  // BAGIAN I
  drawSectionHeader('BAGIAN I. INFORMASI UMUM');
  drawSubHeader('1. Identitas Modul Ajar');
  drawTable(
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
    [58, contentWidth - 58]
  );

  drawSubHeader('2. Kompetensi Awal');
  drawParagraph(informasiUmum.kompetensiAwal);

  drawSubHeader('3. Karakteristik Peserta Didik');
  drawParagraph(informasiUmum.karakteristikPesertaDidik);

  drawSubHeader('4. Profil Pelajar dan Karakter yang Dikembangkan');
  informasiUmum.profilPelajarKarakter.forEach((item) => {
    drawParagraph(`• ${item}`, { indent: 3, spaceAfter: 1.5 });
  });

  drawSubHeader('5. Sarana dan Prasarana');
  drawTable(
    ['Media Pembelajaran', 'Alat dan Bahan', 'Sumber Belajar'],
    [
      [
        informasiUmum.saranaPrasarana.media.join('; '),
        informasiUmum.saranaPrasarana.alatBahan.join('; '),
        informasiUmum.saranaPrasarana.sumberBelajar.join('; '),
      ],
    ],
    [contentWidth / 3, contentWidth / 3, contentWidth / 3]
  );

  drawSubHeader('6. Target Peserta Didik');
  drawParagraph(informasiUmum.targetPesertaDidik);

  drawSubHeader('7. Model Pembelajaran');
  drawParagraph(informasiUmum.modelPembelajaran);

  drawSubHeader('8. Pendekatan dan Metode Pembelajaran');
  drawParagraph(`Pendekatan: ${informasiUmum.pendekatanMetode.pendekatan.join(', ')}`);
  drawParagraph(`Metode: ${informasiUmum.pendekatanMetode.metode.join(', ')}`);

  // BAGIAN II
  drawSectionHeader('BAGIAN II. KOMPONEN INTI');

  drawSubHeader('1. Capaian Pembelajaran (CP)');
  drawParagraph(komponenInti.capaianPembelajaran);

  drawSubHeader('2. Tujuan Pembelajaran (TP)');
  komponenInti.tujuanPembelajaran.forEach((tp, idx) => {
    drawParagraph(`${idx + 1}. ${tp}`, { indent: 3, spaceAfter: 1.5 });
  });

  drawSubHeader('3. Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)');
  drawTable(
    ['Kode', 'Kriteria', 'Indikator Ketercapaian'],
    komponenInti.kktp.map((k) => [k.kode, k.kriteria, k.indikator]),
    [22, 58, contentWidth - 80]
  );

  drawSubHeader('4. Pemahaman Bermakna');
  drawParagraph(komponenInti.pemahamanBermakna);

  drawSubHeader('5. Pertanyaan Pemantik');
  komponenInti.pertanyaanPemantik.forEach((q) => {
    drawParagraph(`• ${q}`, { indent: 3, spaceAfter: 1.5 });
  });

  drawSubHeader('6. Materi Pembelajaran');
  drawParagraph(komponenInti.materiPembelajaran.uraianMateri);
  drawParagraph(
    `Integrasi Nilai Kepesantrenan Maskumambang: ${komponenInti.materiPembelajaran.integrasiNilaiPesantren}`
  );
  drawParagraph(
    `Dalil / Referensi Keislaman: ${komponenInti.materiPembelajaran.dalilAtauReferensiKeislaman}`
  );

  drawSubHeader('7. Media dan Sumber Belajar');
  komponenInti.mediaSumberBelajar.forEach((m) => {
    drawParagraph(`• ${m}`, { indent: 3, spaceAfter: 1.5 });
  });

  drawSubHeader('8. Langkah-Langkah Pembelajaran');
  for (const pertemuan of komponenInti.langkahPembelajaran) {
    drawParagraph(
      `Pertemuan ${pertemuan.pertemuanKe}: ${pertemuan.judulPertemuan} (${pertemuan.alokasiWaktuPertemuan})`,
      { bold: true, spaceAfter: 2 }
    );

    drawParagraph('A. Kegiatan Pendahuluan', { bold: true, size: 10.5, spaceAfter: 1.5 });
    drawTable(
      ['Tahapan', 'Aktivitas Guru', 'Aktivitas Peserta Didik', 'Waktu'],
      pertemuan.pendahuluan.map((r) => [
        r.aspek,
        r.aktivitasGuru,
        r.aktivitasPesertaDidik,
        r.waktu,
      ]),
      [30, 62, 60, contentWidth - 152]
    );

    drawParagraph(`B. Kegiatan Inti (${pertemuan.inti.namaModel})`, {
      bold: true,
      size: 10.5,
      spaceAfter: 1.5,
    });
    drawTable(
      ['Tahapan/Sintaks', 'Aktivitas Guru', 'Aktivitas Peserta Didik', 'Alokasi Waktu'],
      pertemuan.inti.sintaks.map((s) => [
        s.tahapanSintaks,
        s.aktivitasGuru,
        s.aktivitasPesertaDidik,
        s.alokasiWaktu,
      ]),
      [34, 59, 59, contentWidth - 152]
    );

    drawParagraph('C. Kegiatan Penutup', { bold: true, size: 10.5, spaceAfter: 1.5 });
    drawTable(
      ['Tahapan', 'Aktivitas Guru', 'Aktivitas Peserta Didik', 'Waktu'],
      pertemuan.penutup.map((r) => [
        r.aspek,
        r.aktivitasGuru,
        r.aktivitasPesertaDidik,
        r.waktu,
      ]),
      [30, 62, 60, contentWidth - 152]
    );
  }

  drawSubHeader('9. Asesmen Pembelajaran');
  drawParagraph(`Asesmen Awal: ${komponenInti.asesmenPembelajaran.asesmenAwal}`);
  drawParagraph(`Asesmen Formatif: ${komponenInti.asesmenPembelajaran.asesmenFormatif}`);
  drawParagraph(`Asesmen Sumatif: ${komponenInti.asesmenPembelajaran.asesmenSumatif}`);
  drawParagraph(`Teknik & Instrumen: ${komponenInti.asesmenPembelajaran.teknikDanInstrumen}`);

  drawSubHeader('10. Pengayaan dan Remedial');
  drawParagraph(`Pengayaan: ${komponenInti.pengayaanRemedial.pengayaan}`);
  drawParagraph(`Remedial: ${komponenInti.pengayaanRemedial.remedial}`);

  drawSubHeader('11. Refleksi Guru');
  komponenInti.refleksiGuru.forEach((r) => drawParagraph(`• ${r}`, { indent: 3, spaceAfter: 1.5 }));

  drawSubHeader('12. Refleksi Peserta Didik');
  komponenInti.refleksiPesertaDidik.forEach((r) =>
    drawParagraph(`• ${r}`, { indent: 3, spaceAfter: 1.5 })
  );

  // BAGIAN III
  drawSectionHeader('BAGIAN III. LAMPIRAN');

  drawSubHeader('1. Ringkasan Materi Pembelajaran');
  drawParagraph(lampiran.ringkasanMateri);

  drawSubHeader('2. Lembar Kerja Peserta Didik (LKPD)');
  drawParagraph(lampiran.lkpd.judul, { bold: true });
  drawParagraph(`Tujuan: ${lampiran.lkpd.tujuan}`);
  drawParagraph('Petunjuk Belajar:', { bold: true, spaceAfter: 1 });
  lampiran.lkpd.petunjukBelajar.forEach((pt, i) =>
    drawParagraph(`${i + 1}. ${pt}`, { indent: 3, spaceAfter: 1.5 })
  );
  drawParagraph(`Alat dan Bahan: ${lampiran.lkpd.alatBahan.join(', ')}`);
  drawTable(
    ['No', 'Instruksi Tugas / Aktivitas', 'Panduan Jawaban / Produk'],
    lampiran.lkpd.tugasAktivitas.map((t) => [
      String(t.nomor),
      t.instruksi,
      t.ruangJawabanPanduan,
    ]),
    [12, 88, contentWidth - 100]
  );

  drawSubHeader('3. Instrumen Asesmen');
  drawParagraph(lampiran.instrumenAsesmen.deskripsi);
  drawTable(
    ['Aspek Penilaian', 'Teknik', 'Bentuk Instrumen', 'Waktu'],
    lampiran.instrumenAsesmen.aspekPenilaian.map((a) => [
      a.aspek,
      a.teknik,
      a.bentuk,
      a.waktu,
    ]),
    [48, 36, 52, contentWidth - 136]
  );

  drawSubHeader('4. Kisi-Kisi Soal');
  drawTable(
    ['No', 'Tujuan Pembelajaran', 'Materi', 'Indikator Soal', 'Level', 'Bentuk'],
    lampiran.kisiKisiSoal.map((k) => [
      String(k.nomor),
      k.tujuanPembelajaran,
      k.materi,
      k.indikatorSoal,
      k.levelKognitif,
      k.bentukSoal,
    ]),
    [10, 38, 28, 52, 20, contentWidth - 148]
  );

  drawSubHeader('5. Soal Evaluasi');
  lampiran.soalEvaluasi.forEach((s) => {
    drawParagraph(`${s.nomor}. [${s.bentuk}] ${s.pertanyaan}`, { spaceAfter: 1.5 });
    if (s.pilihan && s.pilihan.length > 0) {
      s.pilihan.forEach((opt) => drawParagraph(opt, { indent: 6, size: 10.5, spaceAfter: 1 }));
    }
  });

  drawSubHeader('6. Kunci Jawaban dan Pedoman Penskoran');
  drawTable(
    ['No', 'Kunci Jawaban', 'Pedoman Penskoran'],
    lampiran.kunciJawaban.map((k) => [String(k.nomor), k.jawaban, k.pedomanPenskoran]),
    [12, 80, contentWidth - 92]
  );

  drawSubHeader('7. Rubrik Penilaian');
  const rubCol = contentWidth / 5;
  drawTable(
    ['Kriteria', 'Sangat Baik (4)', 'Baik (3)', 'Cukup (2)', 'Perlu Bimbingan (1)'],
    lampiran.rubrikPenilaian.map((r) => [
      r.kriteria,
      r.sangatBaik,
      r.baik,
      r.cukup,
      r.perluBimbingan,
    ]),
    [rubCol, rubCol, rubCol, rubCol, rubCol]
  );

  drawSubHeader('8. Glosarium');
  lampiran.glosarium.forEach((g) => {
    drawParagraph(`${g.istilah}: ${g.definisi}`, { spaceAfter: 1.5 });
  });

  drawSubHeader('9. Daftar Pustaka / Referensi');
  lampiran.daftarPustaka.forEach((ref) => {
    drawParagraph(`• ${ref}`, { indent: 3, spaceAfter: 1.5 });
  });

  // Kolom Pengesahan
  ensureSpace(45);
  y += 6;
  const leftCenter = marginLeft + contentWidth * 0.25;
  const rightCenter = marginLeft + contentWidth * 0.75;

  doc.setFont('times', 'normal');
  doc.setFontSize(11);
  doc.text('Mengetahui,', leftCenter, y, { align: 'center' });
  doc.text(pengesahan.tempatTanggal, rightCenter, y, { align: 'center' });
  y += 5;

  doc.setFont('times', 'bold');
  doc.text(isSmk ? 'Kepala Sekolah' : 'Kepala Madrasah', leftCenter, y, { align: 'center' });
  doc.text('Guru Mata Pelajaran', rightCenter, y, { align: 'center' });
  y += 22;

  doc.text(pengesahan.kepalaMadrasah, leftCenter, y, { align: 'center' });
  doc.text(pengesahan.guruMapel, rightCenter, y, { align: 'center' });
  y += 5;

  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.text(`NIP/NIY. ${pengesahan.nipKepala || '-'}`, leftCenter, y, { align: 'center' });
  doc.text(`NIP/NIY. ${pengesahan.nipGuru || '-'}`, rightCenter, y, { align: 'center' });

  // Add page numbers & running header to every page
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('times', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `${id.namaMadrasah} | Modul Ajar ${id.mataPelajaran}`,
      pageWidth - marginRight,
      12,
      { align: 'right' }
    );
    doc.text(
      `Halaman ${i} dari ${totalPages}`,
      pageWidth - marginRight,
      pageHeight - 10,
      { align: 'right' }
    );
  }

  doc.save(
    `Modul_Ajar_${sanitizeFilename(id.mataPelajaran)}_${sanitizeFilename(id.topikMateri)}.pdf`
  );
}
