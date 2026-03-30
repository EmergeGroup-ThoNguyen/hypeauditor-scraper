/**
 * HypeAuditor Instagram Pricing Calculator Scraper
 * Production-ready scraper using Puppeteer
 * 
 * Usage:
 * const scraper = new HypeAuditorScraper();
 * await scraper.init();
 * const pricing = await scraper.getPrice({ followers: 100000, engagement: 2.5 });
 */

import puppeteer, { Browser, Page } from 'puppeteer';

interface PricingRequest {
  followers: number;
  engagement: number;
  contentType?: 'post' | 'reel' | 'story' | 'live';
}

interface PricingResult {
  followers: number;
  engagement: number;
  pricingEstimate: string | null;
  success: boolean;
  error?: string;
  timestamp: Date;
}

export class HypeAuditorScraper {
  private browser: Browser | null = null;
  private readonly url = 'https://hypeauditor.com/free-tools/instagram-pricing-calculator/';
  
  /**
   * Initialize browser (call once at startup)
   */
  async init(): Promise<void> {
    try {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
      });
      console.log('✅ HypeAuditor Scraper initialized');
    } catch (error) {
      console.error('❌ Failed to initialize browser:', error);
      throw error;
    }
  }

  /**
   * Scrape pricing for a single influencer
   */
  async getPrice(request: PricingRequest): Promise<PricingResult> {
    if (!this.browser) {
      throw new Error('Browser not initialized. Call init() first');
    }

    const page = await this.browser.newPage();
    
    try {
      console.log(`⏳ Fetching pricing for ${request.followers} followers, ${request.engagement}% engagement`);

      // Navigate to page
      await page.goto(this.url, {
        waitUntil: 'networkidle2',
        timeout: 30000
      });

      // Find and fill inputs (type="text", not type="number")
      const inputs = await page.$$('input[type="text"]');
      if (inputs.length < 4) {
        throw new Error(`Expected at least 4 text inputs, found ${inputs.length}`);
      }

      // Inputs 0-1 are search fields, 2-3 are followers/engagement
      // Fill followers (input index 2) - use evaluate to set value directly
      await page.evaluate((val) => {
        const inputs = document.querySelectorAll('input[type="text"]');
        (inputs[2] as HTMLInputElement).value = val;
        (inputs[2] as HTMLInputElement).dispatchEvent(new Event('input', { bubbles: true }));
        (inputs[2] as HTMLInputElement).dispatchEvent(new Event('change', { bubbles: true }));
      }, request.followers.toString());

      // Fill engagement (input index 3)
      await page.evaluate((val) => {
        const inputs = document.querySelectorAll('input[type="text"]');
        (inputs[3] as HTMLInputElement).value = val;
        (inputs[3] as HTMLInputElement).dispatchEvent(new Event('input', { bubbles: true }));
        (inputs[3] as HTMLInputElement).dispatchEvent(new Event('change', { bubbles: true }));
      }, request.engagement.toString());

      // Wait for calculation
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Extract pricing
      const pricing = await page.evaluate(() => {
        const text = document.body.innerText;
        const match = text.match(/\$[\d,.-]+[MKB]?(?:–\$[\d,.-]+[MKB]?)?/);
        return match ? match[0] : null;
      });

      return {
        followers: request.followers,
        engagement: request.engagement,
        pricingEstimate: pricing,
        success: !!pricing,
        timestamp: new Date()
      };

    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error(`❌ Error scraping pricing:`, errorMsg);
      return {
        followers: request.followers,
        engagement: request.engagement,
        pricingEstimate: null,
        success: false,
        error: errorMsg,
        timestamp: new Date()
      };
    } finally {
      await page.close();
    }
  }

  /**
   * Batch scrape multiple influencers
   * Reuses browser for efficiency
   */
  async getPrices(requests: PricingRequest[]): Promise<PricingResult[]> {
    if (!this.browser) {
      throw new Error('Browser not initialized. Call init() first');
    }

    console.log(`⏳ Batch scraping ${requests.length} accounts...`);
    const results: PricingResult[] = [];

    for (let i = 0; i < requests.length; i++) {
      const request = requests[i];
      console.log(`  [${i + 1}/${requests.length}] ${request.followers} followers, ${request.engagement}% engagement`);
      
      const result = await this.getPrice(request);
      results.push(result);

      // Add small delay between requests
      if (i < requests.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    return results;
  }

  /**
   * Close browser (call on shutdown)
   */
  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      console.log('✅ Browser closed');
    }
  }
}

/**
 * Standalone function for single request
 */
export async function getInfluencerPricing(followers: number, engagement: number): Promise<PricingResult> {
  const scraper = new HypeAuditorScraper();
  
  try {
    await scraper.init();
    const result = await scraper.getPrice({ followers, engagement });
    return result;
  } finally {
    await scraper.close();
  }
}

/**
 * Standalone function for batch pricing lookup
 */
export async function batchGetInfluencerPricing(
  influencers: Array<{ followers: number; engagement: number }>
): Promise<PricingResult[]> {
  const scraper = new HypeAuditorScraper();
  
  try {
    await scraper.init();
    const results = await scraper.getPrices(influencers);
    return results;
  } finally {
    await scraper.close();
  }
}
