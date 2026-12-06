import type { ModulAjarContent } from '../types/modul';

interface ModulDocumentPreviewProps {
  content: ModulAjarContent;
}

export function ModulDocumentPreview({ content }: ModulDocumentPreviewProps) {
  const { informasiUmum, komponenInti, lampiran, catatanVerifikasi, pengesahan } = content;
  const id = informasiUmum.identitasModul;

  const isSmk = id.jenjang.toUpperCase().includes('SMK');

  return (
    <div className="mx-auto max-w-[210mm] rounded-xl border border-[#DCE6DF] bg-white p-6 text-slate-900 shadow-sm sm:p-12 print:border-none print:p-0 print:shadow-none">
      {/* Document Header */}
      <div className="border-b-2 border-slate-900 pb-4 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0B4631]">
          {id.namaMadrasah}
        </p>
        <h1 className="mt-1 font-serif text-xl font-bold uppercase tracking-wide text-slate-900 sm:text-2xl">
          {isSmk ? 'MODUL AJAR KURIKULUM MERDEKA' : 'MODUL AJAR KURIKULUM MADRASAH'}
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-700">
          {id.mataPelajaran} · {id.jenjang} ({id.kelasFase}) · Semester {id.semester} Tahun Pelajaran {id.tahunPelajaran}
        </p>
      </div>

      {/* Catatan Verifikasi */}
      {catatanVerifikasi && (
        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50/70 px-4 py-2.5 text-xs leading-relaxed text-amber-950">
          <strong className="font-semibold">Catatan Verifikasi Guru:</strong> {catatanVerifikasi}
        </div>
      )}

      {/* BAGIAN I. INFORMASI UMUM */}
      <section className="mt-7">
        <h2 className="border-b border-slate-300 pb-1.5 font-serif text-base font-bold uppercase text-[#0B4631]">
          BAGIAN I. INFORMASI UMUM
        </h2>

        <h3 className="mt-4 text-sm font-bold text-slate-900">1. Identitas Modul Ajar</h3>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full border-collapse border border-slate-300 text-xs sm:text-sm">
            <tbody>
              {[
                ['Nama Madrasah / Satuan Pendidikan', id.namaMadrasah],
                ['Nama Penyusun / Guru', id.namaGuru],
                ['Mata Pelajaran', id.mataPelajaran],
                ['Jenjang / Kelas / Fase', `${id.jenjang} / ${id.kelasFase}`],
                ['Semester / Tahun Pelajaran', `${id.semester} / ${id.tahunPelajaran}`],
                ['Alokasi Waktu', id.alokasiWaktu],
                ['Jumlah Pertemuan', `${id.jumlahPertemuan} Pertemuan`],
                ['Topik / Materi Pembelajaran', id.topikMateri],
              ].map(([label, val]) => (
                <tr key={label} className="border-b border-slate-300">
                  <td className="w-1/3 bg-slate-50 px-3 py-2 font-semibold text-slate-800 border-r border-slate-300">
                    {label}
                  </td>
                  <td className="px-3 py-2 text-slate-800">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed">
          <div>
            <h3 className="font-bold text-slate-900">2. Kompetensi Awal</h3>
            <p className="mt-1 whitespace-pre-line text-slate-700">{informasiUmum.kompetensiAwal}</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">3. Karakteristik Peserta Didik</h3>
            <p className="mt-1 whitespace-pre-line text-slate-700">{informasiUmum.karakteristikPesertaDidik}</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">4. Profil Pelajar dan Karakter yang Dikembangkan</h3>
            <ul className="mt-1 list-disc pl-5 text-slate-700 space-y-0.5">
              {informasiUmum.profilPelajarKarakter.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">5. Sarana dan Prasarana</h3>
            <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="rounded border border-slate-200 p-2.5">
                <p className="text-xs font-semibold text-slate-800">Media</p>
                <ul className="mt-1 list-disc pl-4 text-xs text-slate-700 space-y-0.5">
                  {informasiUmum.saranaPrasarana.media.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded border border-slate-200 p-2.5">
                <p className="text-xs font-semibold text-slate-800">Alat &amp; Bahan</p>
                <ul className="mt-1 list-disc pl-4 text-xs text-slate-700 space-y-0.5">
                  {informasiUmum.saranaPrasarana.alatBahan.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded border border-slate-200 p-2.5">
                <p className="text-xs font-semibold text-slate-800">Sumber Belajar</p>
                <ul className="mt-1 list-disc pl-4 text-xs text-slate-700 space-y-0.5">
                  {informasiUmum.saranaPrasarana.sumberBelajar.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">6. Target Peserta Didik</h3>
            <p className="mt-1 text-slate-700">{informasiUmum.targetPesertaDidik}</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">7. Model Pembelajaran</h3>
            <p className="mt-1 text-slate-700">{informasiUmum.modelPembelajaran}</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">8. Pendekatan dan Metode Pembelajaran</h3>
            <p className="mt-1 text-slate-700">
              <strong>Pendekatan:</strong> {informasiUmum.pendekatanMetode.pendekatan.join(', ')}
            </p>
            <p className="mt-0.5 text-slate-700">
              <strong>Metode:</strong> {informasiUmum.pendekatanMetode.metode.join(', ')}
            </p>
          </div>
        </div>
      </section>

      {/* BAGIAN II. KOMPONEN INTI */}
      <section className="mt-8">
        <h2 className="border-b border-slate-300 pb-1.5 font-serif text-base font-bold uppercase text-[#0B4631]">
          BAGIAN II. KOMPONEN INTI
        </h2>

        <div className="mt-4 space-y-4 text-sm leading-relaxed">
          <div>
            <h3 className="font-bold text-slate-900">1. Capaian Pembelajaran (CP)</h3>
            <p className="mt-1 whitespace-pre-line text-slate-700">{komponenInti.capaianPembelajaran}</p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">2. Tujuan Pembelajaran (TP)</h3>
            <ol className="mt-1 list-decimal pl-5 text-slate-700 space-y-1">
              {komponenInti.tujuanPembelajaran.map((tp, idx) => (
                <li key={idx}>{tp}</li>
              ))}
            </ol>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">3. Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full border-collapse border border-slate-300 text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#EAF3ED] text-[#0B4631]">
                    <th className="border border-slate-300 px-3 py-2 text-left w-20">Kode</th>
                    <th className="border border-slate-300 px-3 py-2 text-left w-1/3">Kriteria</th>
                    <th className="border border-slate-300 px-3 py-2 text-left">Indikator Ketercapaian</th>
                  </tr>
                </thead>
                <tbody>
                  {komponenInti.kktp.map((row, i) => (
                    <tr key={i}>
                      <td className="border border-slate-300 px-3 py-2 font-medium tabular-nums">{row.kode}</td>
                      <td className="border border-slate-300 px-3 py-2">{row.kriteria}</td>
                      <td className="border border-slate-300 px-3 py-2">{row.indikator}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">4. Pemahaman Bermakna</h3>
            <p className="mt-1 whitespace-pre-line text-slate-700">{komponenInti.pemahamanBermakna}</p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">5. Pertanyaan Pemantik</h3>
            <ul className="mt-1 list-disc pl-5 text-slate-700 space-y-1">
              {komponenInti.pertanyaanPemantik.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">6. Materi Pembelajaran</h3>
            <p className="mt-1 whitespace-pre-line text-slate-700">
              {komponenInti.materiPembelajaran.uraianMateri}
            </p>
            <p className="mt-2 whitespace-pre-line text-slate-700">
              <strong>Integrasi Nilai Kepesantrenan Maskumambang:</strong>{' '}
              {komponenInti.materiPembelajaran.integrasiNilaiPesantren}
            </p>
            <p className="mt-2 whitespace-pre-line text-slate-700">
              <strong>Dalil / Referensi Keislaman:</strong>{' '}
              {komponenInti.materiPembelajaran.dalilAtauReferensiKeislaman}
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">7. Media dan Sumber Belajar</h3>
            <ul className="mt-1 list-disc pl-5 text-slate-700 space-y-0.5">
              {komponenInti.mediaSumberBelajar.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">8. Langkah-Langkah Pembelajaran</h3>
            <div className="mt-3 space-y-6">
              {komponenInti.langkahPembelajaran.map((pertemuan) => (
                <div key={pertemuan.pertemuanKe} className="rounded-lg border border-slate-300 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <h4 className="font-bold text-[#0B4631]">
                      Pertemuan {pertemuan.pertemuanKe}: {pertemuan.judulPertemuan}
                    </h4>
                    <span className="text-xs font-medium text-slate-600 tabular-nums">
                      Alokasi: {pertemuan.alokasiWaktuPertemuan}
                    </span>
                  </div>

                  {/* A. Pendahuluan */}
                  <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-800">
                    A. Kegiatan Pendahuluan
                  </p>
                  <div className="mt-1.5 overflow-x-auto">
                    <table className="w-full border-collapse border border-slate-300 text-xs">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left w-36">Tahapan</th>
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left">Aktivitas Guru</th>
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left">Aktivitas Peserta Didik</th>
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left w-20">Waktu</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pertemuan.pendahuluan.map((row, idx) => (
                          <tr key={idx}>
                            <td className="border border-slate-300 px-2.5 py-1.5 font-medium">{row.aspek}</td>
                            <td className="border border-slate-300 px-2.5 py-1.5">{row.aktivitasGuru}</td>
                            <td className="border border-slate-300 px-2.5 py-1.5">{row.aktivitasPesertaDidik}</td>
                            <td className="border border-slate-300 px-2.5 py-1.5 tabular-nums">{row.waktu}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* B. Inti */}
                  <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-800">
                    B. Kegiatan Inti ({pertemuan.inti.namaModel})
                  </p>
                  <div className="mt-1.5 overflow-x-auto">
                    <table className="w-full border-collapse border border-slate-300 text-xs">
                      <thead>
                        <tr className="bg-[#EAF3ED] text-[#0B4631]">
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left w-40">Tahapan / Sintaks</th>
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left">Aktivitas Guru</th>
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left">Aktivitas Peserta Didik</th>
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left w-24">Alokasi Waktu</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pertemuan.inti.sintaks.map((row, idx) => (
                          <tr key={idx}>
                            <td className="border border-slate-300 px-2.5 py-1.5 font-semibold text-slate-900">
                              {row.tahapanSintaks}
                            </td>
                            <td className="border border-slate-300 px-2.5 py-1.5">{row.aktivitasGuru}</td>
                            <td className="border border-slate-300 px-2.5 py-1.5">{row.aktivitasPesertaDidik}</td>
                            <td className="border border-slate-300 px-2.5 py-1.5 tabular-nums">{row.alokasiWaktu}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* C. Penutup */}
                  <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-800">
                    C. Kegiatan Penutup
                  </p>
                  <div className="mt-1.5 overflow-x-auto">
                    <table className="w-full border-collapse border border-slate-300 text-xs">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left w-36">Tahapan</th>
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left">Aktivitas Guru</th>
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left">Aktivitas Peserta Didik</th>
                          <th className="border border-slate-300 px-2.5 py-1.5 text-left w-20">Waktu</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pertemuan.penutup.map((row, idx) => (
                          <tr key={idx}>
                            <td className="border border-slate-300 px-2.5 py-1.5 font-medium">{row.aspek}</td>
                            <td className="border border-slate-300 px-2.5 py-1.5">{row.aktivitasGuru}</td>
                            <td className="border border-slate-300 px-2.5 py-1.5">{row.aktivitasPesertaDidik}</td>
                            <td className="border border-slate-300 px-2.5 py-1.5 tabular-nums">{row.waktu}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">9. Asesmen Pembelajaran</h3>
            <ul className="mt-1 space-y-1.5 text-slate-700">
              <li><strong>Asesmen Awal (Diagnostik):</strong> {komponenInti.asesmenPembelajaran.asesmenAwal}</li>
              <li><strong>Asesmen Formatif:</strong> {komponenInti.asesmenPembelajaran.asesmenFormatif}</li>
              <li><strong>Asesmen Sumatif:</strong> {komponenInti.asesmenPembelajaran.asesmenSumatif}</li>
              <li><strong>Teknik &amp; Instrumen:</strong> {komponenInti.asesmenPembelajaran.teknikDanInstrumen}</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">10. Pengayaan dan Remedial</h3>
            <p className="mt-1 text-slate-700"><strong>Pengayaan:</strong> {komponenInti.pengayaanRemedial.pengayaan}</p>
            <p className="mt-1 text-slate-700"><strong>Remedial:</strong> {komponenInti.pengayaanRemedial.remedial}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="font-bold text-slate-900">11. Refleksi Guru</h3>
              <ul className="mt-1 list-disc pl-5 text-slate-700 space-y-0.5">
                {komponenInti.refleksiGuru.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-slate-900">12. Refleksi Peserta Didik</h3>
              <ul className="mt-1 list-disc pl-5 text-slate-700 space-y-0.5">
                {komponenInti.refleksiPesertaDidik.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* BAGIAN III. LAMPIRAN */}
      <section className="mt-8">
        <h2 className="border-b border-slate-300 pb-1.5 font-serif text-base font-bold uppercase text-[#0B4631]">
          BAGIAN III. LAMPIRAN
        </h2>

        <div className="mt-4 space-y-5 text-sm leading-relaxed">
          <div>
            <h3 className="font-bold text-slate-900">1. Ringkasan Materi Pembelajaran</h3>
            <p className="mt-1 whitespace-pre-line text-slate-700">{lampiran.ringkasanMateri}</p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">2. Lembar Kerja Peserta Didik (LKPD)</h3>
            <div className="mt-2 rounded-lg border border-slate-300 p-4">
              <p className="font-bold text-slate-900">{lampiran.lkpd.judul}</p>
              <p className="mt-1 text-xs text-slate-700"><strong>Tujuan:</strong> {lampiran.lkpd.tujuan}</p>
              <p className="mt-2 text-xs font-semibold text-slate-800">Petunjuk Belajar:</p>
              <ol className="mt-1 list-decimal pl-5 text-xs text-slate-700 space-y-0.5">
                {lampiran.lkpd.petunjukBelajar.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ol>
              <p className="mt-2 text-xs text-slate-700">
                <strong>Alat &amp; Bahan:</strong> {lampiran.lkpd.alatBahan.join(', ')}
              </p>
              <div className="mt-3 space-y-2">
                {lampiran.lkpd.tugasAktivitas.map((t) => (
                  <div key={t.nomor} className="rounded border border-slate-200 bg-slate-50/70 p-2.5 text-xs">
                    <p className="font-semibold text-slate-900">
                      Aktivitas {t.nomor}: {t.instruksi}
                    </p>
                    <p className="mt-1 text-slate-600">
                      <em>Panduan Jawaban/Produk:</em> {t.ruangJawabanPanduan}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">3. Instrumen Asesmen</h3>
            <p className="mt-1 text-slate-700">{lampiran.instrumenAsesmen.deskripsi}</p>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Aspek Penilaian</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Teknik</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Bentuk Instrumen</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Waktu Pelaksanaan</th>
                  </tr>
                </thead>
                <tbody>
                  {lampiran.instrumenAsesmen.aspekPenilaian.map((row, idx) => (
                    <tr key={idx}>
                      <td className="border border-slate-300 px-2.5 py-1.5 font-medium">{row.aspek}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.teknik}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.bentuk}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.waktu}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">4. Kisi-Kisi Soal</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-center w-10">No</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Tujuan Pembelajaran</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Materi</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Indikator Soal</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Level</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Bentuk</th>
                  </tr>
                </thead>
                <tbody>
                  {lampiran.kisiKisiSoal.map((row) => (
                    <tr key={row.nomor}>
                      <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">{row.nomor}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.tujuanPembelajaran}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.materi}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.indikatorSoal}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.levelKognitif}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.bentukSoal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">5. Soal Evaluasi</h3>
            <ol className="mt-2 space-y-3">
              {lampiran.soalEvaluasi.map((soal) => (
                <li key={soal.nomor} className="text-sm text-slate-800">
                  <p>
                    <span className="font-semibold tabular-nums">{soal.nomor}.</span> [{soal.bentuk}]{' '}
                    {soal.pertanyaan}
                  </p>
                  {soal.pilihan && soal.pilihan.length > 0 && (
                    <ul className="mt-1 space-y-0.5 pl-6 text-xs text-slate-700">
                      {soal.pilihan.map((opt, idx) => (
                        <li key={idx}>{opt}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">6. Kunci Jawaban dan Pedoman Penskoran</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2 py-1.5 text-center w-12">No</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Kunci Jawaban</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Pedoman Penskoran</th>
                  </tr>
                </thead>
                <tbody>
                  {lampiran.kunciJawaban.map((row) => (
                    <tr key={row.nomor}>
                      <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">{row.nomor}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.jawaban}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.pedomanPenskoran}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">7. Rubrik Penilaian</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Kriteria</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Sangat Baik (4)</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Baik (3)</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Cukup (2)</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Perlu Bimbingan (1)</th>
                  </tr>
                </thead>
                <tbody>
                  {lampiran.rubrikPenilaian.map((row, idx) => (
                    <tr key={idx}>
                      <td className="border border-slate-300 px-2.5 py-1.5 font-medium">{row.kriteria}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.sangatBaik}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.baik}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.cukup}</td>
                      <td className="border border-slate-300 px-2.5 py-1.5">{row.perluBimbingan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">8. Glosarium</h3>
            <dl className="mt-1 space-y-1 text-slate-700">
              {lampiran.glosarium.map((g, i) => (
                <div key={i}>
                  <dt className="inline font-semibold text-slate-900">{g.istilah}: </dt>
                  <dd className="inline">{g.definisi}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">9. Daftar Pustaka / Referensi</h3>
            <ul className="mt-1 list-disc pl-5 text-slate-700 space-y-0.5">
              {lampiran.daftarPustaka.map((ref, i) => (
                <li key={i}>{ref}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Kolom Pengesahan */}
      <section className="mt-12 grid grid-cols-1 gap-8 border-t border-slate-300 pt-8 text-sm sm:grid-cols-2">
        <div className="text-center">
          <p>Mengetahui,</p>
          <p className="font-semibold">{isSmk ? 'Kepala Sekolah' : 'Kepala Madrasah'}</p>
          <div className="h-20" />
          <p className="font-bold underline">{pengesahan.kepalaMadrasah}</p>
          <p className="text-xs text-slate-600 tabular-nums">NIP/NIY. {pengesahan.nipKepala || '-'}</p>
        </div>
        <div className="text-center">
          <p>{pengesahan.tempatTanggal}</p>
          <p className="font-semibold">Guru Mata Pelajaran</p>
          <div className="h-20" />
          <p className="font-bold underline">{pengesahan.guruMapel}</p>
          <p className="text-xs text-slate-600 tabular-nums">NIP/NIY. {pengesahan.nipGuru || '-'}</p>
        </div>
      </section>
    </div>
  );
}
