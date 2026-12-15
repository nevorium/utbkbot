// === TES POTENSI SKOLASTIK (TPS) ===
const SYLLABUS = {
    PU: {
        name: 'Penalaran Umum',
        group: 'TPS',
        soal: 30,
        waktuMenit: 30,
        subTopics: [
            'Penalaran Induktif', 'Penalaran Deduktif', 'Penalaran Kuantitatif',
            'Penalaran Analitik', 'Simpulan Logis', 'Sebab-Akibat',
            'Kesesuaian Pernyataan', 'Pola Bilangan & Barisan'
        ]
    },
    PPU: {
        name: 'Pengetahuan dan Pemahaman Umum',
        group: 'TPS',
        soal: 20,
        waktuMenit: 15,
        subTopics: [
            'Wacana', 'Makna Kata', 'Kesesuaian Pernyataan', 'Morfologi',
            'Inti Bacaan', 'Imbuhan', 'Sikap Penulis', 'Hubungan Paragraf',
            'Perluasan Kalimat', 'Retorika', 'Komposisi Kata', 'Kalimat Tidak Padu'
        ]
    },
    PBM: {
        name: 'Pemahaman Bacaan dan Menulis',
        group: 'TPS',
        soal: 20,
        waktuMenit: 25,
        subTopics: [
            'Transformasi Kalimat', 'Konjungsi', 'Afiksasi', 'Gagasan Pokok',
            'Rumpang Teks', 'Struktur Subjek-Predikat', 'Huruf Kapital',
            'Ejaan Tanda Baca', 'Paralelisme', 'Ambiguitas Makna'
        ]
    },
    PK: {
        name: 'Pengetahuan Kuantitatif',
        group: 'TPS',
        soal: 15,
        waktuMenit: 20,
        subTopics: [
            'Aljabar', 'Fungsi Grafik', 'Geometri', 'Statistika',
            'Peluang', 'Logika Baru'
        ]
    },

    // === TES LITERASI ===
    LBI: {
        name: 'Literasi dalam Bahasa Indonesia',
        group: 'Literasi',
        soal: 25,
        waktuMenit: 37.5,
        subTopics: [
            'Pemahaman Isi Teks', 'Inferensi & Simpulan', 'Evaluasi Argumen',
            'Analisis Struktur Teks', 'Makna Kontekstual', 'Teks Informasi',
            'Teks Sastra', 'Hubungan Antar Gagasan', 'Refleksi & Evaluasi',
            'Integrasi Informasi Multi-Teks'
        ]
    },
    LBE: {
        name: 'Literasi dalam Bahasa Inggris',
        group: 'Literasi',
        soal: 20,
        waktuMenit: 30,
        subTopics: [
            'Reading Comprehension', 'Main Idea & Topic', 'Inference',
            'Vocabulary in Context', 'Reference & Pronoun', 'Text Structure',
            'Author Purpose & Tone', 'Detailed Information',
            'Paraphrasing & Summarizing', 'Critical Evaluation'
        ]
    },
    PM: {
        name: 'Penalaran Matematika',
        group: 'Literasi',
        soal: 20,
        waktuMenit: 37.5,
        subTopics: [
            'Bilangan & Operasi', 'Aljabar Kontekstual', 'Fungsi & Model Matematika',
            'Geometri & Pengukuran', 'Statistika & Analisis Data',
            'Peluang & Kombinatorika', 'Logika & Penalaran Proporsional'
        ]
    }
};

// Base time allocation per question (seconds) derived from SNBT time limits
const TIME_PER_QUESTION = {
    PU: 60,   // 30 min / 30 soal = 60s
    PPU: 45,   // 15 min / 20 soal = 45s
    PBM: 75,   // 25 min / 20 soal = 75s
    PK: 80,   // 20 min / 15 soal = 80s
    LBI: 90,   // 37.5 min / 25 soal = 90s
    LBE: 90,   // 30 min / 20 soal = 90s
    PM: 112,  // 37.5 min / 20 soal = 112.5s
};

// Color scheme per subtest
const MODULE_COLORS = {
    PU: '#F59E0B', // 🟡 Amber
    PPU: '#3B82F6', // 🔵 Blue
    PBM: '#10B981', // 🟢 Emerald
    PK: '#8B5CF6',  // 🟣 Violet
    LBI: '#EC4899', // 🩷 Pink
    LBE: '#06B6D4', // 🩵 Cyan
    PM: '#EF4444',  // 🔴 Red
};

// Module emoji icons
const MODULE_EMOJI = {
    PU: '🧠', PPU: '📖', PBM: '✍️', PK: '🔢',
    LBI: '🇮🇩', LBE: '🇬🇧', PM: '📐',
};

const SCORING = {
    P_BASE: 10,
    P_BONUS_MAX: 15,
    LAMBDA: {
        1: 0.08,   // Easy: decays fast
        2: 0.06,
        3: 0.04,   // Medium
        4: 0.025,
        5: 0.015   // Hard: decays slow
    }
};

module.exports = {
    SYLLABUS,
    TIME_PER_QUESTION,
    MODULE_COLORS,
    MODULE_EMOJI,
    SCORING
};
