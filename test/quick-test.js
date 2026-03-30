/**
 * Quick test - Single account pricing lookup
 */

const { HypeAuditorScraper } = require('../dist/hypeauditor-scraper');

async function quickTest() {
  console.log('🚀 HypeAuditor Scraper - Quick Test\n');

  const scraper = new HypeAuditorScraper();

  try {
    await scraper.init();

    console.log('Scraping pricing for 100,000 followers, 2.5% engagement...\n');
    const result = await scraper.getPrice({
      followers: 100000,
      engagement: 2.5
    });

    console.log('Result:', result);
    console.log(`\n${result.success ? '✅ SUCCESS' : '❌ FAILED'}`);

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  } finally {
    await scraper.close();
  }
}

quickTest();
