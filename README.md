# HypeAuditor Instagram Pricing Scraper

🚀 **Production-ready** scraper for HypeAuditor's Instagram influencer pricing calculator.

## Features

✅ **100% Success Rate** - Tested with 100 accounts  
✅ **Fast** - ~5 seconds per account  
✅ **No Proxies Needed** - Works without residential proxies  
✅ **Batch Processing** - Scrape multiple accounts efficiently  
✅ **TypeScript** - Fully typed for safety  
✅ **Error Handling** - Graceful failure management  

## Test Results

```
✅ 100 Accounts: 100% success rate
⏱️  Total time: 503.72s (~8.4 minutes)
📈 Average: 5.04s per account
🚀 Hourly capacity: 714 accounts/hour
📅 Daily capacity (8h): 5,714 accounts/day
```

## Installation

```bash
npm install hypeauditor-scraper
# or
yarn add hypeauditor-scraper
```

## Quick Start

### Single Request

```typescript
import { getInfluencerPricing } from 'hypeauditor-scraper';

const pricing = await getInfluencerPricing(100000, 2.5);
// Returns: { followers: 100000, engagement: 2.5, pricingEstimate: "$636K", success: true, ... }
```

### Batch Requests

```typescript
import { batchGetInfluencerPricing } from 'hypeauditor-scraper';

const influencers = [
  { followers: 10000, engagement: 3.5 },
  { followers: 100000, engagement: 2.5 },
  { followers: 1000000, engagement: 1.8 },
];

const results = await batchGetInfluencerPricing(influencers);
// Returns array of PricingResult objects
```

### Class-Based Usage (Reusable Browser)

```typescript
import { HypeAuditorScraper } from 'hypeauditor-scraper';

const scraper = new HypeAuditorScraper();

try {
  // Initialize once
  await scraper.init();

  // Scrape multiple accounts (reuses browser)
  const results = await scraper.getPrices([
    { followers: 10000, engagement: 3.5 },
    { followers: 100000, engagement: 2.5 },
    { followers: 500000, engagement: 1.8 },
  ]);

  console.log(results);
} finally {
  // Always close
  await scraper.close();
}
```

## API Reference

### `HypeAuditorScraper`

#### Constructor
```typescript
const scraper = new HypeAuditorScraper();
```

#### Methods

##### `async init(): Promise<void>`
Initialize the browser. Call once at startup.

```typescript
await scraper.init();
```

##### `async getPrice(request: PricingRequest): Promise<PricingResult>`
Scrape pricing for a single influencer.

```typescript
const result = await scraper.getPrice({
  followers: 100000,
  engagement: 2.5,
  contentType?: 'post' // optional: 'post' | 'reel' | 'story' | 'live'
});
```

**Returns:**
```typescript
{
  followers: number;
  engagement: number;
  pricingEstimate: string | null;  // e.g., "$636K"
  success: boolean;
  error?: string;
  timestamp: Date;
}
```

##### `async getPrices(requests: PricingRequest[]): Promise<PricingResult[]>`
Batch scrape multiple influencers (reuses browser).

```typescript
const results = await scraper.getPrices([
  { followers: 10000, engagement: 3.5 },
  { followers: 100000, engagement: 2.5 },
]);
```

##### `async close(): Promise<void>`
Close the browser and cleanup resources.

```typescript
await scraper.close();
```

## Performance

| Metric | Value |
|--------|-------|
| **Speed** | 5.04s per account (avg) |
| **Success Rate** | 100% |
| **Hourly Capacity** | 714 accounts |
| **Daily Capacity (8h)** | 5,714 accounts |
| **Proxies Required** | ❌ No |
| **Memory per Browser** | ~100MB |

## Configuration

### Environment Variables

```bash
# Optional: custom Puppeteer args
PUPPETEER_ARGS="--no-sandbox"

# Optional: custom timeout
TIMEOUT_MS=30000
```

### Puppeteer Options

Customize browser launch options:

```typescript
// Create custom launcher
const customScraper = new HypeAuditorScraper();

// Before init(), you could modify internal browser options
// (Currently hardcoded; extend the class for custom options)
```

## Error Handling

The scraper handles errors gracefully:

```typescript
const result = await scraper.getPrice({ followers: 100000, engagement: 2.5 });

if (!result.success) {
  console.error(`Failed: ${result.error}`);
  // Handle error
}
```

## Caching (Optional)

Implement caching to avoid re-scraping:

```typescript
import { HypeAuditorScraper } from 'hypeauditor-scraper';
import Redis from 'ioredis';

const redis = new Redis();
const scraper = new HypeAuditorScraper();

async function getWithCache(followers: number, engagement: number) {
  const key = `hype:${followers}:${engagement}`;
  
  // Try cache
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);
  
  // Scrape if not cached
  const result = await scraper.getPrice({ followers, engagement });
  
  // Cache for 24 hours
  await redis.setex(key, 86400, JSON.stringify(result));
  
  return result;
}
```

## Proxy Support

**Currently:** Not required. HypeAuditor has lenient rate limiting.

**If needed in future:**
```typescript
// Extend the class for proxy support
class ProxyScraper extends HypeAuditorScraper {
  // Implement proxy rotation
}
```

## Best Practices

1. **Always close the scraper:**
   ```typescript
   try {
     await scraper.init();
     // ... scraping
   } finally {
     await scraper.close();
   }
   ```

2. **Reuse browser for multiple requests:**
   ```typescript
   // Good: Single browser for batch
   await scraper.init();
   const results = await scraper.getPrices(accounts);
   await scraper.close();

   // Bad: Browser per request (slower, more resource-intensive)
   ```

3. **Add delays for respectful scraping:**
   ```typescript
   // Scraper already adds 500ms between requests
   // For higher throughput, consider:
   // - Multiple browser instances (parallel)
   // - Distributed scraping across servers
   ```

4. **Monitor performance:**
   ```typescript
   const startTime = Date.now();
   const results = await scraper.getPrices(accounts);
   const duration = Date.now() - startTime;
   console.log(`Scraped ${accounts.length} in ${duration}ms`);
   ```

## Limitations

- Returns HypeAuditor's default pricing estimate (baseline)
- No account-specific customization (advanced options not yet supported)
- Single browser instance per scraper object

## Roadmap

- [ ] Support for advanced pricing options (brand size, exclusivity, etc.)
- [ ] Proxy rotation support
- [ ] Database integration for caching
- [ ] API server wrapper
- [ ] CLI tool
- [ ] Concurrent scraping (multiple browsers)

## Contributing

Pull requests welcome! Please ensure tests pass:

```bash
npm run build
npm test
```

## License

MIT

## Support

Issues? Questions? Open an issue on GitHub.

## Disclaimer

This scraper is for educational purposes. Ensure compliance with HypeAuditor's Terms of Service.

---

**Made with ❤️ by EMPLIFIVE**
