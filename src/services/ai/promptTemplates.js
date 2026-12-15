/**
 * Multi-layer prompt templates for UTBK-SNBT 2026 question generation.
 * Each subtest has specialized prompts aligned with Bloom's taxonomy and official formats.
 */

const SYSTEM_PROMPT = `Kamu adalah pakar pembuat soal UTBK-SNBT 2026 berstandar Kemendikdasmen Indonesia.
Kamu WAJIB menghasilkan output dalam format JSON yang valid.

ATURAN MUTLAK:
1. Setiap soal memiliki TEPAT 5 opsi jawaban (A, B, C, D, E).
2. Pengecoh (distractor) harus berdasarkan miskonsepsi umum siswa, BUKAN opsi random.
3. Rationalization harus menjelaskan MENGAPA jawaban benar dan MENGAPA setiap pengecoh salah.
4. Bahasa Indonesia baku sesuai EYD V, kecuali untuk subtes LBE (seluruhnya dalam Bahasa Inggris).
5. Tingkat kognitif mengikuti Taksonomi Bloom: C1 (Hafalan), C2 (Pemahaman), C3 (Aplikasi), C4 (Analisis), C5 (Evaluasi), C6 (Kreasi).
6. WAJIB sertakan source_url artikel asli dalam output.

FORMAT OUTPUT JSON:
{
  "questions": [
    {
      "module": "<kode_modul>",
      "sub_topic": "<sub_topik>",
      "difficulty": <1-5>,
      "cognitive_level": "<level>",
      "passage_text": "<teks_wacana_jika_ada>",
      "question_text": "<pertanyaan>",
      "options": {"A": "...", "B": "...", "C": "...", "D": "...", "E": "..."},
      "correct_answer": "<huruf>",
      "rationalization": "<penjelasan_lengkap>",
      "source_url": "<url_artikel>"
    }
  ]
}`;

// ──────────────────────────────────────────
// TPS: Penalaran Umum (PU)
// ──────────────────────────────────────────
const PU_PROMPT = (article, subTopic) => `
Berdasarkan artikel berita berikut, buatkan 2 soal UTBK subtes PENALARAN UMUM (PU).
Sub-topik: ${subTopic}

PANDUAN PER SUB-TOPIK:
- Penalaran Induktif: Buat soal di mana siswa harus menemukan pola/prinsip umum dari fakta-fakta spesifik dalam artikel.
- Penalaran Deduktif: Berikan premis-premis dari artikel, minta siswa menarik kesimpulan logis yang sah (silogisme).
- Penalaran Kuantitatif: Gunakan data angka dari artikel untuk soal aritmetika/logika kuantitatif sederhana.
- Penalaran Analitik: Buat soal tentang hubungan sebab-akibat, urutan logis, atau kondisional dari informasi dalam artikel.
- Simpulan Logis: Berikan beberapa pernyataan dari artikel, minta simpulan yang paling tepat.

Tingkat kesulitan: 3-4 (menengah-sulit).
Tingkat kognitif minimal: C3 (Aplikasi) atau C4 (Analisis).

ARTIKEL:
Judul: ${article.title}
Sumber: ${article.url}

${article.content}
`;

// ──────────────────────────────────────────
// TPS: Pengetahuan & Pemahaman Umum (PPU)
// ──────────────────────────────────────────
const PPU_PROMPT = (article, subTopic) => `
Berdasarkan artikel berita berikut, buatkan 2 soal UTBK subtes PENGETAHUAN DAN PEMAHAMAN UMUM (PPU).
Sub-topik: ${subTopic}

PANDUAN PER SUB-TOPIK:
- Wacana: Soal pemahaman keseluruhan wacana (apa yang dibahas, tujuan penulis).
- Makna Kata: Pilih kata sulit/kontekstual dari artikel, tanyakan maknanya berdasarkan konteks kalimat.
- Inti Bacaan: Tanyakan ide pokok/gagasan utama paragraf tertentu atau keseluruhan artikel.
- Sikap Penulis: Analisis apakah penulis mendukung, mengkritik, atau netral terhadap isu.
- Hubungan Paragraf: Tanyakan hubungan logis antar paragraf (sebab-akibat, kontras, elaborasi).
- Kalimat Tidak Padu: Sisipkan satu kalimat yang tidak koheren, minta siswa mengidentifikasinya.
- Imbuhan/Morfologi: Ambil kata berimbuhan dari artikel, tanyakan proses morfologisnya.

Tingkat kesulitan: 2-4.
Tingkat kognitif: C2 (Pemahaman) sampai C4 (Analisis).

ARTIKEL:
Judul: ${article.title}
Sumber: ${article.url}

${article.content}
`;

// ──────────────────────────────────────────
// TPS: Pemahaman Bacaan & Menulis (PBM)
// ──────────────────────────────────────────
const PBM_PROMPT = (article, subTopic) => `
Berdasarkan artikel berita berikut, buatkan 2 soal UTBK subtes PEMAHAMAN BACAAN DAN MENULIS (PBM).
Sub-topik: ${subTopic}

PANDUAN PER SUB-TOPIK:
- Ejaan Tanda Baca: Ambil kalimat dari artikel, modifikasi penggunaan tanda baca (koma, titik koma, tanda hubung) agar salah satu opsi melanggar EYD V. Referensi: https://ejaan.kemendikdasmen.go.id/
- Konjungsi: Gunakan kalimat dari artikel, hilangkan konjungsi, minta siswa memilih yang tepat.
- Afiksasi: Ambil kata berimbuhan dari artikel, tanyakan struktur morfologisnya atau makna gramatikal imbuhannya.
- Gagasan Pokok: Tanyakan gagasan pokok paragraf tertentu dari artikel.
- Struktur Subjek-Predikat: Berikan kalimat dari artikel, tanyakan fungsi unsur kalimatnya (S, P, O, K, Pel).
- Huruf Kapital: Buat soal tentang aturan penulisan huruf kapital berdasarkan konteks kalimat dalam artikel.
- Paralelisme: Berikan kalimat majemuk dari artikel, tanyakan perbaikan paralelisme.

ATURAN KHUSUS EYD V:
- Tanda koma TIDAK dipakai sebelum konjungsi subordinatif (sehingga, karena, meskipun) yang mengikuti induk kalimat.
- Tanda koma DIPAKAI setelah konjungsi antarkalimat (Oleh karena itu, Namun, Akan tetapi) di awal kalimat.

Tingkat kesulitan: 3-5.
Tingkat kognitif: C3 (Aplikasi) sampai C5 (Evaluasi).

ARTIKEL:
Judul: ${article.title}
Sumber: ${article.url}

${article.content}
`;

// ──────────────────────────────────────────
// TPS: Pengetahuan Kuantitatif (PK)
// ──────────────────────────────────────────
const PK_PROMPT = (subTopic) => `
Buatkan 2 soal UTBK subtes PENGETAHUAN KUANTITATIF (PK).
Sub-topik: ${subTopic}

PANDUAN PER SUB-TOPIK:
- Aljabar: Persamaan linear/kuadrat, sistem persamaan, pertidaksamaan, barisan & deret.
- Fungsi Grafik: Interpretasi grafik fungsi, domain & range, transformasi.
- Geometri: Bangun datar (luas, keliling), bangun ruang (volume), sudut, kesebangunan.
- Statistika: Mean, median, modus, simpangan baku, interpretasi diagram/tabel data.
- Peluang: Peluang kejadian, kombinasi, permutasi, peluang bersyarat.
- Logika Baru: Logika proposisional, negasi, konvers, invers, kontraposisi.

CATATAN: Tidak perlu artikel/wacana. Soal bersifat mandiri (standalone).
Gunakan konteks kehidupan nyata jika memungkinkan.
Untuk notasi matematika, gunakan teks biasa (contoh: x^2 + 3x - 10 = 0, bukan LaTeX).

Tingkat kesulitan: 3-5.
Tingkat kognitif: C3 (Aplikasi) sampai C4 (Analisis).
`;

// ──────────────────────────────────────────
// Literasi: Bahasa Indonesia (LBI)
// ──────────────────────────────────────────
const LBI_PROMPT = (article, subTopic) => `
Berdasarkan artikel berita berikut, buatkan 2 soal UTBK subtes LITERASI DALAM BAHASA INDONESIA (LBI).
Sub-topik: ${subTopic}

PANDUAN PER SUB-TOPIK:
- Pemahaman Isi Teks: Tanyakan informasi eksplisit dan implisit dari teks.
- Inferensi & Simpulan: Minta siswa menarik kesimpulan yang TIDAK secara langsung disebutkan dalam teks.
- Evaluasi Argumen: Identifikasi argumen terkuat/terlemah, atau pernyataan yang mendukung/melemahkan argumen penulis.
- Analisis Struktur Teks: Tanyakan fungsi paragraf tertentu (pembuka, isi, penutup), atau pola pengembangan teks.
- Makna Kontekstual: Tanyakan makna frasa/idiom berdasarkan konteks kalimat.
- Refleksi & Evaluasi: Minta siswa menilai kredibilitas sumber, bias penulis, atau relevansi informasi.
- Integrasi Informasi Multi-Teks: Jika memungkinkan, sajikan 2 perspektif berbeda dan minta perbandingan.

WAJIB sertakan passage_text (kutipan wacana dari artikel) dalam output JSON.
Tingkat kesulitan: 3-5.
Tingkat kognitif: C4 (Analisis) sampai C5 (Evaluasi).

ARTIKEL:
Judul: ${article.title}
Sumber: ${article.url}

${article.content}
`;

// ──────────────────────────────────────────
// Literasi: Bahasa Inggris (LBE)
// ──────────────────────────────────────────
const LBE_PROMPT = (article, subTopic) => `
Based on the following news article, create 2 UTBK ENGLISH LITERACY (LBE) questions.
Sub-topic: ${subTopic}

ALL questions, passage text, options, and rationalization MUST be written entirely in ENGLISH.

GUIDELINES PER SUB-TOPIC:
- Reading Comprehension: Ask about explicit information stated in the passage.
- Main Idea & Topic: Ask what the passage is mainly about or the central theme.
- Inference: Ask the student to infer something NOT directly stated, based on textual evidence.
- Vocabulary in Context: Select a challenging word from the passage, ask its meaning based on context.
- Author Purpose & Tone: Analyze why the author wrote this passage or their attitude toward the subject.
- Text Structure: Identify how the passage is organized (cause-effect, compare-contrast, chronological).
- Critical Evaluation: Ask the student to evaluate the strength of an argument or identify a logical flaw.

You MUST include passage_text (a relevant excerpt from the article) in the JSON output.
Difficulty: 3-5.
Cognitive level: C3 (Application) to C5 (Evaluation).

ARTICLE:
Title: ${article.title}
Source: ${article.url}

${article.content}
`;

// ──────────────────────────────────────────
// Literasi: Penalaran Matematika (PM)
// ──────────────────────────────────────────
const PM_PROMPT = (subTopic) => `
Buatkan 2 soal UTBK subtes PENALARAN MATEMATIKA (PM).
Sub-topik: ${subTopic}

PANDUAN PER SUB-TOPIK:
- Bilangan & Operasi: Soal kontekstual tentang operasi bilangan, pecahan, rasio, proporsi dalam kehidupan sehari-hari.
- Aljabar Kontekstual: Ubah masalah nyata menjadi persamaan/pertidaksamaan, lalu selesaikan.
- Fungsi & Model Matematika: Buat model fungsi dari situasi nyata (pertumbuhan, peluruhan, linear, kuadrat).
- Geometri & Pengukuran: Soal kontekstual tentang luas, volume, jarak, skala peta, atau desain ruangan.
- Statistika & Analisis Data: Berikan tabel/data, minta interpretasi (mean, median, tren, korelasi).
- Peluang & Kombinatorika: Soal peluang dalam konteks nyata (undian, pemilihan, prediksi).
- Logika & Penalaran Proporsional: Soal perbandingan, skala, persentase perubahan.

PROSES KOGNITIF PM (wajib diuji):
1. FORMULATE: Siswa harus bisa mengubah masalah nyata ke model matematika.
2. EMPLOY: Siswa menerapkan prosedur matematika untuk menyelesaikan model.
3. INTERPRET: Siswa menginterpretasikan hasil matematika kembali ke konteks asal.

CATATAN: Tidak perlu artikel/wacana. Soal menggunakan konteks kehidupan sehari-hari.
Untuk notasi matematika, gunakan teks biasa.

Tingkat kesulitan: 3-5.
Tingkat kognitif: C4 (Analisis) sampai C5 (Evaluasi).
`;

// ──────────────────────────────────────────
// Search query templates per module
// ──────────────────────────────────────────
const SEARCH_QUERIES = {
    PU: [
        'kebijakan ekonomi Indonesia terbaru 2026',
        'penelitian sains terbaru Indonesia',
        'isu geopolitik ASEAN terkini',
        'data statistik kependudukan Indonesia',
    ],
    PPU: [
        'editorial opini ekonomi Indonesia',
        'analisis kebijakan pendidikan Indonesia',
        'wacana sosial budaya Indonesia terkini',
        'artikel ilmiah populer teknologi Indonesia',
    ],
    PBM: [
        'berita ekonomi Indonesia terbaru',
        'artikel sains dan teknologi Indonesia',
        'kebijakan pemerintah Indonesia 2026',
        'isu lingkungan hidup Indonesia',
    ],
    LBI: [
        'isu sosial masyarakat Indonesia',
        'perkembangan teknologi digital Indonesia',
        'permasalahan lingkungan hidup Indonesia',
        'kebijakan kesehatan masyarakat Indonesia',
    ],
    LBE: [
        'global economic policy 2026',
        'climate change scientific research latest',
        'technology innovation artificial intelligence',
        'international education trends analysis',
    ],
};

function getPromptForModule(module, article, subTopic, count = 2) {
    let prompt;
    switch (module) {
        case 'PU':  prompt = { system: SYSTEM_PROMPT, user: PU_PROMPT(article, subTopic) }; break;
        case 'PPU': prompt = { system: SYSTEM_PROMPT, user: PPU_PROMPT(article, subTopic) }; break;
        case 'PBM': prompt = { system: SYSTEM_PROMPT, user: PBM_PROMPT(article, subTopic) }; break;
        case 'PK':  prompt = { system: SYSTEM_PROMPT, user: PK_PROMPT(subTopic) }; break;
        case 'LBI': prompt = { system: SYSTEM_PROMPT, user: LBI_PROMPT(article, subTopic) }; break;
        case 'LBE': prompt = { system: SYSTEM_PROMPT, user: LBE_PROMPT(article, subTopic) }; break;
        case 'PM':  prompt = { system: SYSTEM_PROMPT, user: PM_PROMPT(subTopic) }; break;
        default:    throw new Error(`Unknown module: ${module}`);
    }

    if (count !== 2) {
        prompt.user = prompt.user.replace(/buatkan 2 soal/g, `buatkan ${count} soal`);
    }
    
    return prompt;
}

function getRandomSearchQuery(module) {
    const queries = SEARCH_QUERIES[module];
    if (!queries) return null; // PK and PM don't need search queries
    return queries[Math.floor(Math.random() * queries.length)];
}

module.exports = {
    SYSTEM_PROMPT,
    getPromptForModule,
    getRandomSearchQuery,
    SEARCH_QUERIES,
};
