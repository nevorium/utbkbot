const FirecrawlApp = require('@mendable/firecrawl-js').default;
const { FIRECRAWL_API_KEY } = require('../../config');
const logger = require('../../utils/logger');

let firecrawl = null;
if (FIRECRAWL_API_KEY) {
    firecrawl = new FirecrawlApp({ apiKey: FIRECRAWL_API_KEY });
} else {
    logger.warn('FIRECRAWL_API_KEY is not set. Web scraping will not work.');
}

/**
 * Search the web for articles matching a query and return full markdown content.
 * @param {string} query - Search query (e.g., "kebijakan ekonomi Indonesia 2026")
 * @param {number} limit - Max number of results
 * @returns {Promise<Array<{url: string, title: string, markdown: string}>>}
 */
async function searchAndScrape(query, limit = 3) {
    if (!firecrawl) throw new Error('Firecrawl is not configured.');

    logger.info(`[Firecrawl] Searching: "${query}" (limit: ${limit})`);

    try {
        // Use Firecrawl's search endpoint which searches + scrapes in one call
        const result = await firecrawl.search(query, {
            limit,
            lang: 'id',
            scrapeOptions: {
                formats: ['markdown'],
            }
        });

        if (!result.success || !result.data) {
            logger.warn('[Firecrawl] Search returned no results.');
            return [];
        }

        return result.data
            .filter(item => item.markdown && item.markdown.length > 300)
            .map(item => ({
                url: item.url || '',
                title: item.title || 'Untitled',
                markdown: item.markdown,
            }));
    } catch (error) {
        logger.error(`[Firecrawl] Search failed: ${error.message}`);
        throw error;
    }
}

/**
 * Scrape a single URL and return its markdown content.
 * @param {string} url - URL to scrape
 * @returns {Promise<{url: string, title: string, markdown: string}>}
 */
async function scrapeUrl(url) {
    if (!firecrawl) throw new Error('Firecrawl is not configured.');

    logger.info(`[Firecrawl] Scraping: ${url}`);

    const result = await firecrawl.scrapeUrl(url, {
        formats: ['markdown'],
    });

    if (!result.success) {
        throw new Error(`Failed to scrape ${url}`);
    }

    return {
        url,
        title: result.metadata?.title || 'Untitled',
        markdown: result.markdown || '',
    };
}

module.exports = { searchAndScrape, scrapeUrl };
