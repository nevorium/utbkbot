const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');
const logger = require('../utils/logger');
const questionModel = require('../database/models/questionModel');
const { SYLLABUS } = require('../config/constants');

const app = express();

// Middleware
app.use(cors());
// Tingkatkan limit body parser karena LLM JSON output bisa cukup besar (terutama LBE/LBI)
app.use(express.json({ limit: '5mb' })); 

// Serve static static files dari folder "public"
app.use(express.static(path.join(__dirname, '../../public')));

// API Endpoint untuk Import JSON
app.post('/api/import', async (req, res) => {
    try {
        const { moduleCode, subTopic, questions } = req.body;

        if (!moduleCode || !SYLLABUS[moduleCode]) {
            return res.status(400).json({ success: false, error: 'Module code tidak valid' });
        }

        if (!Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({ success: false, error: 'Payload questions kosong atau format salah' });
        }

        let inserted = 0;
        const errors = [];

        for (const q of questions) {
            try {
                if (!q.question_text || !q.options || !q.correct_answer || !q.rationalization) {
                    errors.push('Ada soal yang tidak lengkap (kurang pertanyaan/opsi/jawaban/pembahasan).');
                    continue;
                }

                if (!q.options[q.correct_answer]) {
                    errors.push('Kunci jawaban tidak terdapat dalam opsi.');
                    continue;
                }
                
                const optionKeys = Object.keys(q.options);
                if (optionKeys.length < 4) {
                    errors.push('Opsi jawaban kurang dari 4.');
                    continue;
                }

                const hashContent = q.question_text + q.correct_answer;
                const sourceHash = crypto.createHash('sha256').update(hashContent).digest('hex').substring(0, 16);

                const content = {
                    question_text: q.question_text,
                    options: q.options,
                    correct_answer: q.correct_answer,
                    rationalization: q.rationalization,
                };

                if (q.passage_text) {
                    content.passage_text = q.passage_text;
                }

                await questionModel.insertQuestion({
                    module: moduleCode,
                    sub_topic: q.sub_topic || subTopic || SYLLABUS[moduleCode].subTopics[0],
                    difficulty: Math.min(5, Math.max(1, q.difficulty || 3)),
                    cognitive_level: q.cognitive_level || 'C3_Aplikasi',
                    content: content,
                    source_url: q.source_url || 'Web Import',
                    source_hash: sourceHash,
                    is_ai_generated: true,
                });

                inserted++;
            } catch (err) {
                errors.push(err.message);
            }
        }

        if (inserted === 0) {
            return res.status(400).json({ success: false, error: 'Gagal import satupun soal', details: errors });
        }

        res.json({ success: true, message: `Berhasil mengimpor ${inserted} soal.`, inserted });

    } catch (error) {
        logger.error(`[WebAPI] Import Error: ${error.message}`);
        res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
});

// Start fungsi untuk index.js
function startServer(port = 3000) {
    app.listen(port, () => {
        logger.info(`Web server running vividly on http://localhost:${port}`);
    });
}

module.exports = { startServer };
