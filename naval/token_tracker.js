#!/usr/bin/env node

/**
 * Token Tracker for RevShare.dev Latest Tokens
 * Tracks and monitors the latest tokens from https://revshare.dev/
 */

const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs').promises;
const path = require('path');
const { program } = require('commander');
const moment = require('moment');

class RevShareTokenTracker {
    constructor(outputFile = 'latest_tokens.json') {
        this.baseUrl = 'https://revshare.dev';
        this.outputFile = outputFile;
        this.logFile = 'token_tracker.log';
        
        // Configure axios with browser-like headers
        this.httpClient = axios.create({
            timeout: 30000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Accept-Encoding': 'gzip, deflate',
                'DNT': '1',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1',
            }
        });
    }

    /**
     * Log message with timestamp
     */
    async log(level, message) {
        const timestamp = moment().format('YYYY-MM-DD HH:mm:ss');
        const logMessage = `${timestamp} - ${level.toUpperCase()} - ${message}`;
        
        console.log(logMessage);
        
        try {
            await fs.appendFile(this.logFile, logMessage + '\n');
        } catch (error) {
            console.error('Error writing to log file:', error.message);
        }
    }

    /**
     * Fetch the main page and return cheerio object
     */
    async fetchPage() {
        try {
            await this.log('info', `Fetching data from ${this.baseUrl}`);
            const response = await this.httpClient.get(this.baseUrl);
            return cheerio.load(response.data);
        } catch (error) {
            await this.log('error', `Error fetching page: ${error.message}`);
            return null;
        }
    }

    /**
     * Extract latest tokens information from the page
     */
    async extractLatestTokens($) {
        const tokens = [];
        
        try {
            // Look for the Latest Tokens section
            let latestTokensSection = null;
            
            // Try to find by heading text
            $('h1, h2, h3, h4, h5, h6').each((i, element) => {
                const text = $(element).text().trim();
                if (text.includes('Latest Tokens')) {
                    latestTokensSection = $(element).parent();
                    return false; // break the loop
                }
            });

            // Alternative: look for section with specific class or id
            if (!latestTokensSection) {
                latestTokensSection = $('section').filter((i, element) => {
                    return $(element).text().includes('Latest Tokens');
                }).first();
            }

            if (latestTokensSection && latestTokensSection.length > 0) {
                // Look for token cards or list items
                const tokenElements = latestTokensSection.find('div, li').filter((i, element) => {
                    const className = $(element).attr('class') || '';
                    return className.toLowerCase().includes('token') || 
                           className.toLowerCase().includes('card') || 
                           className.toLowerCase().includes('item');
                });

                for (let i = 0; i < tokenElements.length; i++) {
                    const element = tokenElements.eq(i);
                    const tokenData = this.extractTokenData($, element);
                    if (tokenData) {
                        tokens.push(tokenData);
                    }
                }
            } else {
                await this.log('warning', 'Could not find Latest Tokens section');
                
                // Fallback: try to find any token-related elements
                const tokenElements = $('div').filter((i, element) => {
                    const className = $(element).attr('class') || '';
                    return className.toLowerCase().includes('token');
                }).slice(0, 10); // Limit to first 10

                for (let i = 0; i < tokenElements.length; i++) {
                    const element = tokenElements.eq(i);
                    const tokenData = this.extractTokenData($, element);
                    if (tokenData) {
                        tokens.push(tokenData);
                    }
                }
            }
        } catch (error) {
            await this.log('error', `Error extracting tokens: ${error.message}`);
        }

        return tokens;
    }

    /**
     * Extract individual token data from an element
     */
    extractTokenData($, element) {
        try {
            const tokenData = {
                timestamp: moment().toISOString(),
                name: '',
                symbol: '',
                address: '',
                description: '',
                image_url: '',
                creation_time: '',
                market_cap: '',
                price: '',
                volume_24h: '',
                url: ''
            };

            // Extract name
            const nameSelectors = ['h3', 'h4', 'h5', 'span'];
            for (const selector of nameSelectors) {
                const nameElem = element.find(selector).filter((i, el) => {
                    const className = $(el).attr('class') || '';
                    return className.toLowerCase().includes('name');
                }).first();
                
                if (nameElem.length > 0) {
                    tokenData.name = nameElem.text().trim();
                    break;
                }
            }

            // Extract symbol
            const symbolSelectors = ['span', 'div'];
            for (const selector of symbolSelectors) {
                const symbolElem = element.find(selector).filter((i, el) => {
                    const className = $(el).attr('class') || '';
                    return className.toLowerCase().includes('symbol');
                }).first();
                
                if (symbolElem.length > 0) {
                    tokenData.symbol = symbolElem.text().trim();
                    break;
                }
            }

            // Extract address
            const addressSelectors = ['span', 'div'];
            for (const selector of addressSelectors) {
                const addressElem = element.find(selector).filter((i, el) => {
                    const className = $(el).attr('class') || '';
                    return className.toLowerCase().includes('address');
                }).first();
                
                if (addressElem.length > 0) {
                    tokenData.address = addressElem.text().trim();
                    break;
                }
            }

            // Extract image
            const imgElem = element.find('img').first();
            if (imgElem.length > 0) {
                let imgSrc = imgElem.attr('src');
                if (imgSrc) {
                    if (imgSrc.startsWith('/')) {
                        imgSrc = this.baseUrl + imgSrc;
                    }
                    tokenData.image_url = imgSrc;
                }
            }

            // Extract description
            const descSelectors = ['p', 'div'];
            for (const selector of descSelectors) {
                const descElem = element.find(selector).filter((i, el) => {
                    const className = $(el).attr('class') || '';
                    return className.toLowerCase().includes('desc');
                }).first();
                
                if (descElem.length > 0) {
                    tokenData.description = descElem.text().trim();
                    break;
                }
            }

            // Extract links
            const linkElem = element.find('a').first();
            if (linkElem.length > 0) {
                let href = linkElem.attr('href');
                if (href) {
                    if (href.startsWith('/')) {
                        href = this.baseUrl + href;
                    }
                    tokenData.url = href;
                }
            }

            // Extract any text content if name is still empty
            if (!tokenData.name && !tokenData.symbol) {
                const textContent = element.text().trim();
                if (textContent.length > 0 && textContent.length < 100) {
                    tokenData.name = textContent.split('\n')[0].trim();
                }
            }

            // Only return if we have at least a name or symbol
            if (tokenData.name || tokenData.symbol) {
                return tokenData;
            }

        } catch (error) {
            console.error('Error extracting token data:', error.message);
        }

        return null;
    }

    /**
     * Save tokens to JSON file
     */
    async saveTokens(tokens) {
        try {
            let existingData = [];
            
            // Load existing data if file exists
            try {
                const fileContent = await fs.readFile(this.outputFile, 'utf8');
                existingData = JSON.parse(fileContent);
            } catch (error) {
                // File doesn't exist or is invalid, start with empty array
                existingData = [];
            }

            // Add new tokens with timestamp
            const newEntry = {
                timestamp: moment().toISOString(),
                tokens_count: tokens.length,
                tokens: tokens
            };

            existingData.push(newEntry);

            // Keep only last 100 entries to prevent file from growing too large
            if (existingData.length > 100) {
                existingData = existingData.slice(-100);
            }

            // Save to file
            await fs.writeFile(this.outputFile, JSON.stringify(existingData, null, 2), 'utf8');
            await this.log('info', `Saved ${tokens.length} tokens to ${this.outputFile}`);

        } catch (error) {
            await this.log('error', `Error saving tokens: ${error.message}`);
        }
    }

    /**
     * Run a single tracking iteration
     */
    async trackOnce() {
        await this.log('info', 'Starting token tracking...');

        const $ = await this.fetchPage();
        if (!$) {
            return false;
        }

        const tokens = await this.extractLatestTokens($);

        if (tokens.length > 0) {
            await this.log('info', `Found ${tokens.length} tokens`);
            await this.saveTokens(tokens);
            return true;
        } else {
            await this.log('warning', 'No tokens found');
            return false;
        }
    }

    /**
     * Track tokens continuously with specified interval
     */
    async trackContinuously(interval = 300) {
        await this.log('info', `Starting continuous tracking with ${interval} second intervals`);

        while (true) {
            try {
                const success = await this.trackOnce();
                
                if (success) {
                    await this.log('info', `Next check in ${interval} seconds...`);
                } else {
                    await this.log('warning', `Failed to track tokens, retrying in ${interval} seconds...`);
                }

                // Wait for the specified interval
                await new Promise(resolve => setTimeout(resolve, interval * 1000));

            } catch (error) {
                if (error.message === 'SIGINT') {
                    await this.log('info', 'Tracking stopped by user');
                    break;
                }
                await this.log('error', `Unexpected error in continuous tracking: ${error.message}`);
                await new Promise(resolve => setTimeout(resolve, interval * 1000));
            }
        }
    }

    /**
     * Print the latest tracked tokens
     */
    async printLatestTokens() {
        try {
            let data;
            try {
                const fileContent = await fs.readFile(this.outputFile, 'utf8');
                data = JSON.parse(fileContent);
            } catch (error) {
                console.log('No data file found. Run tracker first.');
                return;
            }

            if (!data || data.length === 0) {
                console.log('No data found.');
                return;
            }

            const latestEntry = data[data.length - 1];
            console.log(`\n=== Latest Tokens (tracked at ${latestEntry.timestamp}) ===`);
            console.log(`Found ${latestEntry.tokens_count} tokens:\n`);

            latestEntry.tokens.forEach((token, index) => {
                console.log(`${index + 1}. ${token.name || 'N/A'} (${token.symbol || 'N/A'})`);
                if (token.address) {
                    console.log(`   Address: ${token.address}`);
                }
                if (token.description) {
                    console.log(`   Description: ${token.description}`);
                }
                if (token.url) {
                    console.log(`   URL: ${token.url}`);
                }
                console.log();
            });

        } catch (error) {
            await this.log('error', `Error printing tokens: ${error.message}`);
        }
    }
}

// CLI Configuration
program
    .name('token-tracker')
    .description('Track latest tokens from RevShare.dev')
    .version('1.0.0');

program
    .option('-m, --mode <mode>', 'Tracking mode: once, continuous, or show', 'once')
    .option('-i, --interval <seconds>', 'Interval in seconds for continuous tracking', '300')
    .option('-o, --output <file>', 'Output file for token data', 'latest_tokens.json');

program.parse();

// Main execution
async function main() {
    const options = program.opts();
    const tracker = new RevShareTokenTracker(options.output);

    // Handle SIGINT (Ctrl+C) gracefully
    process.on('SIGINT', async () => {
        await tracker.log('info', 'Received SIGINT, shutting down gracefully...');
        process.exit(0);
    });

    try {
        switch (options.mode) {
            case 'once':
                await tracker.trackOnce();
                break;
            case 'continuous':
                await tracker.trackContinuously(parseInt(options.interval));
                break;
            case 'show':
                await tracker.printLatestTokens();
                break;
            default:
                console.error('Invalid mode. Use: once, continuous, or show');
                process.exit(1);
        }
    } catch (error) {
        await tracker.log('error', `Fatal error: ${error.message}`);
        process.exit(1);
    }
}

// Run the application
if (require.main === module) {
    main();
} 