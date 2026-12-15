const logger = require('../../utils/logger');

/**
 * Process raw markdown article into a cleaner passage suitable for question generation.
 * Filters out navigation, ads, and non-content sections.
 */
function processArticle(article) {
    let { markdown, url, title } = article;

    if (!markdown || markdown.length < 300) {
        logger.warn(`[ArticleProcessor] Article too short (${markdown?.length || 0} chars): ${url}`);
        return null;
    }

    // Remove common boilerplate patterns
    const boilerplatePatterns = [
        /\[.*?\]\(.*?\)/g,           // markdown links (keep text, remove link syntax)
        /!\[.*?\]\(.*?\)/g,          // markdown images
        /^#{1,6}\s*(?:Menu|Nav|Footer|Sidebar|Advertisement|Iklan|Baca Juga|Baca juga|BACA JUGA|Artikel Terkait|Trending|Populer|Tags?:).*$/gmi,
        /^\*{3,}$/gm,               // horizontal rules
        /^---+$/gm,
        /^___+$/gm,
        /<!--.*?-->/gs,              // HTML comments
        /\|.*\|.*\|/g,              // markdown tables (usually nav/metadata)
    ];

    for (const pattern of boilerplatePatterns) {
        markdown = markdown.replace(pattern, '');
    }

    // Clean up excessive whitespace
    markdown = markdown
        .replace(/\n{3,}/g, '\n\n')
        .replace(/^\s+$/gm, '')
        .trim();

    // Extract the meatiest section (skip first 2 lines which are usually titles)
    const lines = markdown.split('\n').filter(l => l.trim().length > 0);
    
    // Find paragraphs (lines > 80 chars likely content, not headers)
    const contentLines = lines.filter(l => l.length > 80);
    
    if (contentLines.length < 2) {
        logger.warn(`[ArticleProcessor] Not enough content paragraphs: ${url}`);
        return null;
    }

    // Rejoin content, limit to ~2000 chars for LLM context efficiency
    let cleanedContent = contentLines.join('\n\n');
    if (cleanedContent.length > 2000) {
        cleanedContent = cleanedContent.substring(0, 2000);
        // Cut at last sentence boundary
        const lastDot = cleanedContent.lastIndexOf('.');
        if (lastDot > 1000) {
            cleanedContent = cleanedContent.substring(0, lastDot + 1);
        }
    }

    return {
        url,
        title,
        content: cleanedContent,
        wordCount: cleanedContent.split(/\s+/).length,
    };
}

module.exports = { processArticle };
