const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizePriorities, runRecommendationEngine } = require('../src/engine/xaiEngine');
const { defaultCommodities, defaultMaterials, defaultRules } = require('../src/data/seedData');

test('invalid priority values are rejected', () => {
  for (const input of [null, [], {cost: -1}, {cost: '20'}, {cost: Infinity}]) assert.throws(() => normalizePriorities(input));
});
test('all-zero priorities use balanced defaults', () => assert.deepEqual(normalizePriorities({shelfLife:0,sustainability:0,cost:0,physicalProtection:0}),normalizePriorities()));
test('seed catalog yields finite ranked scores and excludes disqualified items from recommendations', () => {
  for(const commodity of defaultCommodities) {
    const result = runRecommendationEngine(commodity, defaultMaterials, defaultRules);
    assert.ok(result.allEvaluations.every(x => Number.isFinite(x.overallScore) && x.overallScore >= 0 && x.overallScore <= 100));
    assert.ok(result.topRecommendations.every(x => !x.isDisqualified));
  }
});
