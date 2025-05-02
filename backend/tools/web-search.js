import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { tavily } from '@tavily/core';
import dotenv from 'dotenv';
dotenv.config();
const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });
// List of industry news sources
const REAL_ESTATE_SOURCES = [
    "https://www.connectcre.com/atlanta-southeast/",
    "https://www.credaily.com/briefs/",
    "https://www.icsc.com/news-and-views/industry-insights",
    "https://www.bizjournals.com/atlanta",
    "https://www.greenstreet.com/",
    "https://www.qsrmagazine.com/",
    "https://www.institutionalpropertyadvisors.com/research",
    "https://www.buildout.com/blog",
    "https://www.cbre.com/",
    "https://www.connectmoney.com/",
    "https://www.federalreserve.gov/monetarypolicy/publications/mpr_default.htm",
    "https://www.wsj.com/",
    "https://www.spglobal.com/en/research-insights/market-insights/economy/americas",
    "https://www.spglobal.com/en/research-insights/market-insights/capital-markets/real-estate"
];
/**
 * Tool to extract and analyze commercial real estate industry news and insights
 */
export const realEstateNewsTool = tool(async (input) => {
    try {
        // Choose which sources to use based on categories or use all
        let sourcesToUse = REAL_ESTATE_SOURCES;
        if (input.category) {
            // Filter sources based on category
            // This is a simple implementation - you could enhance with better categorization
            sourcesToUse = REAL_ESTATE_SOURCES.filter(url => {
                const lowerUrl = url.toLowerCase();
                const lowerCategory = input.category?.toLowerCase() || "";
                return lowerUrl.includes(lowerCategory);
            });
        }
        if (sourcesToUse.length === 0) {
            sourcesToUse = REAL_ESTATE_SOURCES;
        }
        // Limit number of sources to query at once
        const limitedSources = sourcesToUse.slice(0, input.limit || 5);
        // Extract content from selected sources
        const response = await tvly.extract(limitedSources, {});
        if (!response.results || response.results.length === 0) {
            return "No information found from the selected news sources.";
        }
        // Process and summarize the results
        const insights = response.results.map(result => {
            return {
                source: result.url,
                title: extractTitle(result.url),
                content: summarizeContent(result.rawContent, input.keywords)
            };
        });
        return JSON.stringify(insights, null, 2);
    }
    catch (error) {
        console.error("Error extracting real estate news:", error);
        return "Error retrieving industry news. Please try again later.";
    }
}, {
    name: "get_real_estate_news",
    description: "Extract and analyze the latest news from commercial real estate industry sources",
    schema: z.object({
        keywords: z.string().describe("Specific keywords or topics to focus on in the news"),
        category: z.string().optional().describe("Category of news (e.g., 'market', 'retail', 'investment', 'federal')"),
        limit: z.number().optional().describe("Maximum number of sources to query (default: 5)"),
    }),
});
// Helper function to extract a title from URL
function extractTitle(url) {
    try {
        const urlObj = new URL(url);
        const domain = urlObj.hostname.replace('www.', '');
        const pathParts = urlObj.pathname.split('/').filter(Boolean);
        return `${domain.split('.')[0].toUpperCase()} - ${pathParts.join(' ')}`;
    }
    catch (e) {
        return url;
    }
}
// Helper function to summarize content and highlight keywords
function summarizeContent(content, keywords) {
    if (!content)
        return "No content available";
    // Truncate long content
    let summary = content.substring(0, 1000) + (content.length > 1000 ? "..." : "");
    // If keywords provided, extract relevant sections
    if (keywords) {
        const keywordList = keywords.toLowerCase().split(',').map(k => k.trim());
        // Find paragraphs containing keywords
        const paragraphs = content.split('\n').filter(p => p.trim().length > 0);
        const relevantParagraphs = paragraphs.filter(p => keywordList.some(k => p.toLowerCase().includes(k)));
        if (relevantParagraphs.length > 0) {
            summary = relevantParagraphs.slice(0, 3).join('\n\n');
        }
    }
    return summary;
}
