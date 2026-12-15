const { generateContent } = require('./gemini');
const { getPromptForModule, getRandomSearchQuery } = require('./promptTemplates');
const { searchAndScrape } = require('../scraper/firecrawl');
const { processArticle } = require('../scraper/articleProcessor');
const questionModel = require('../../database/models/questionModel');
const { SYLLABUS } = require('../../config/constants');
const crypto = require('crypto');
const logger = require('../../utils/logger');

/**
 * Full AI question generation pipeline:
 * 1. Pick random sub-topic for the module
 * 2. Search for a relevant article (if module needs passage)
 * 3. Process and clean the article
 * 4. Send to Gemini for question synthesis
 * 5. Validate and insert into database
 * 
 * @param {string} module - Module code (PU, PPU, PBM, PK, LBI, LBE, PM)
 * @param {string} [subTopic] - Specific sub-topic, or random if omitted
 * @returns {Promise<number>} - Number of questions successfully generated
 */
async function generateQuestions(module, subTopic = null) {
    const syllabusEntry = SYLLABUS[module];
    if (!syllabusEntry) throw new Error(`Invalid module: ${module}`);

    // Pick random sub-topic if not specified
    if (!subTopic) {
        const topics = syllabusEntry.subTopics;
        subTopic = topics[Math.floor(Math.random() * topics.length)];
    }

    logger.info(`[QuestionGen] Generating questions for ${module}/${subTopic}...`);

    let article = null;
    const needsArticle = !['PK', 'PM'].includes(module); // PK and PM are standalone

    // Step 1: Search & scrape article (if needed)
    if (needsArticle) {
        const query = getRandomSearchQuery(module);
        if (query) {
            try {
                const articles = await searchAndScrape(query, 3);
                
                // Process and find a valid article
                for (const raw of articles) {
                    const processed = processArticle(raw);
                    if (processed && processed.wordCount >= 100) {
                        article = processed;
                        break;
                    }
                }

                if (article) {
                    logger.info(`[QuestionGen] Using article: "${article.title}" (${article.wordCount} words)`);
                }
            } catch (error) {
                logger.warn(`[QuestionGen] Scraping failed, falling back to standalone: ${error.message}`);
            }
        }

        // Fallback: if no article found, generate standalone (Gemini will create its own passage)
        if (!article) {
            logger.info(`[QuestionGen] No article available. Using standalone generation for ${module}/${subTopic}.`);
            article = {
                title: 'Standalone Generation',
                url: '',
                content: `Buatlah wacana/teks sendiri yang relevan dengan topik ${subTopic} dalam Bahasa Indonesia, lalu buat soal berdasarkan wacana tersebut.`,
            };
        }
    }

    // Step 2: Generate prompt and call Gemini
    const { system, user } = getPromptForModule(module, article, subTopic);
    
    let aiResponse;
    try {
        aiResponse = await generateContent(system, user, { temperature: 0.8 });
    } catch (error) {
        logger.error(`[QuestionGen] Gemini generation failed: ${error.message}`);
        return 0;
    }

    // Step 3: Validate and insert questions
    const questions = aiResponse?.questions;
    if (!Array.isArray(questions) || questions.length === 0) {
        logger.warn(`[QuestionGen] Gemini returned no valid questions.`);
        return 0;
    }

    let inserted = 0;
    for (const q of questions) {
        try {
            // Validate required fields
            if (!q.question_text || !q.options || !q.correct_answer || !q.rationalization) {
                logger.warn(`[QuestionGen] Skipping invalid question (missing fields)`);
                continue;
            }

            // Validate correct_answer is one of the options
            if (!q.options[q.correct_answer]) {
                logger.warn(`[QuestionGen] Skipping: correct_answer "${q.correct_answer}" not in options`);
                continue;
            }

            // Validate exactly 5 options
            const optionKeys = Object.keys(q.options);
            if (optionKeys.length < 4) {
                logger.warn(`[QuestionGen] Skipping: only ${optionKeys.length} options`);
                continue;
            }

            // Create source hash for deduplication
            const hashContent = q.question_text + q.correct_answer;
            const sourceHash = crypto.createHash('sha256').update(hashContent).digest('hex').substring(0, 16);

            // Build content JSONB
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
                module: module,
                sub_topic: q.sub_topic || subTopic,
                difficulty: Math.min(5, Math.max(1, q.difficulty || 3)),
                cognitive_level: q.cognitive_level || 'C3_Aplikasi',
                content: content,
                source_url: q.source_url || article?.url || null,
                source_hash: sourceHash,
                is_ai_generated: true,
            });

            inserted++;
            logger.info(`[QuestionGen] ✅ Inserted: ${module}/${subTopic} (${q.cognitive_level})`);

        } catch (error) {
            logger.error(`[QuestionGen] Failed to insert question: ${error.message}`);
        }
    }

    logger.info(`[QuestionGen] Completed: ${inserted}/${questions.length} questions inserted for ${module}/${subTopic}`);
    return inserted;
}

/**
 * Generate questions for all modules (batch).
 * @param {number} perModule - Questions to generate per module
 */
async function generateBatch(perModule = 2) {
    const modules = Object.keys(SYLLABUS);
    let totalInserted = 0;

    for (const module of modules) {
        try {
            const count = await generateQuestions(module);
            totalInserted += count;
            
            // Small delay between modules to avoid rate limits
            await new Promise(resolve => setTimeout(resolve, 2000));
        } catch (error) {
            logger.error(`[QuestionGen] Batch error for ${module}: ${error.message}`);
        }
    }

    logger.info(`[QuestionGen] Batch complete: ${totalInserted} total questions generated.`);
    return totalInserted;
}

module.exports = { generateQuestions, generateBatch };
