// Test script to verify dynamic stats are working
// Run this in browser console to debug the stats

async function testDynamicStats() {
  try {
    const { fetchDynamicStats } = await import('/src/lib/dynamic-stats.js');
    const stats = await fetchDynamicStats();
    console.log('Current Dynamic Stats:', stats);
    return stats;
  } catch (error) {
    console.error('Error testing dynamic stats:', error);
  }
}

// Usage: testDynamicStats().then(console.log);
console.log('Run testDynamicStats() to test the dynamic statistics');
