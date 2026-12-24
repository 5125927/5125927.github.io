/*
 * 先算再玩 · 第五人格抽珍宝概率（估算）
 *
 * 官方公开的是“累计概率锚点”，不是逐抽概率表：
 *   稀世（金）：0 抽 0%；50 抽 6.3%；100 抽 25%；200 抽（常规赛季精华）或 250 抽（记忆珍宝）必出。
 *   奇珍（紫）：0 抽 0%；15 抽 10%；30 抽 38%；60 抽必出；官方平均单次 2.5%。
 *
 * 拟合方式：
 *   稀世用平滑递增的累计风险曲线 S(k)=exp(-a*k^r) 拟合 50 / 100 两个锚点，
 *   到硬保底那一抽强制 100%。代入 200 抽保底时，隐含平均单次出金率约 0.70%，与官方一致。
 *   奇珍用同类曲线拟合 15 / 30 两个锚点，到 60 抽硬保底强制 100%。
 *
 * 价格：单抽 96 回声，十连 960 回声；1 元 = 10 回声。
 * 免费 / 活动赠送抽数只影响回声花费，不影响出货概率。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.XiansuanTreasure = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PRICE_PER_PULL = 96; // 回声
  var ECHO_PER_YUAN = 10;  // 游戏内充值基准，仅作约算
  var PURPLE_PITY = 60;    // 奇珍（紫）60 抽必出

  // 稀世：由官方 50 / 100 锚点解出的平滑累计风险曲线参数。
  var H50 = -Math.log(0.937);
  var H100 = -Math.log(0.75);
  var RISK_POWER = Math.log(H100 / H50) / Math.log(2);
  var RISK_COEF = H50 / Math.pow(50, RISK_POWER);

  // 奇珍：由官方 15 / 30 锚点解出的同型曲线参数。
  var PH15 = -Math.log(0.90);
  var PH30 = -Math.log(0.62);
  var PURPLE_RISK_POWER = Math.log(PH30 / PH15) / Math.log(2);
  var PURPLE_RISK_COEF = PH15 / Math.pow(15, PURPLE_RISK_POWER);

  var POOLS = {
    '200': {
      id: '200',
      name: '常规赛季精华',
      shortName: '赛季精华',
      pity: 200,
      avgRate: 0.007
    },
    '250': {
      id: '250',
      name: '记忆珍宝 / 旧赛季精华',
      shortName: '记忆珍宝',
      pity: 250,
      avgRate: 0.005
    }
  };

  function toInt(value, fallback) {
    var n = Number(value);
    if (!isFinite(n)) return fallback || 0;
    return Math.floor(n);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function getPool(poolId) {
    return POOLS[String(poolId)] || POOLS['200'];
  }

  // 没出稀世的概率 S(k)：从 0 抽开始，连续 k 抽都没有稀世。
  // 50 抽 = 93.7%，100 抽 = 75%，到硬保底的那一抽强制归零。
  function survival(poolId, k) {
    var pool = getPool(poolId);
    var n = Number(k);
    if (!isFinite(n) || n <= 0) return 1;
    if (n >= pool.pity) return 0;
    return Math.exp(-RISK_COEF * Math.pow(n, RISK_POWER));
  }

  // 没出奇珍（紫）的概率 S紫(k)：15 抽 = 90%，30 抽 = 62%，第 60 抽强制归零。
  // 30~59 抽沿用同一条拟合曲线，只在 60 抽触发硬保底（不额外压低前 59 抽概率）。
  function purpleSurvival(k) {
    var n = Number(k);
    if (!isFinite(n) || n <= 0) return 1;
    if (n >= PURPLE_PITY) return 0;
    return Math.exp(-PURPLE_RISK_COEF * Math.pow(n, PURPLE_RISK_POWER));
  }

  // 已经垫了 already 抽，再抽 pulls 抽，至少出 1 个稀世的概率。
  function probAtLeastOne(poolId, already, pulls) {
    var pool = getPool(poolId);
    var start = clamp(toInt(already, 0), 0, pool.pity - 1);
    var add = Math.max(0, toInt(pulls, 0));
    if (add === 0) return 0;
    var end = start + add;
    if (end >= pool.pity) return 1;
    return 1 - survival(poolId, end) / survival(poolId, start);
  }

  // 从“距上次奇珍已抽 already 抽”开始，再抽 pulls 抽，至少出 1 个奇珍或以上的概率。
  function probPurpleAtLeastOne(alreadyPurple, pulls) {
    var start = clamp(toInt(alreadyPurple, 0), 0, PURPLE_PITY - 1);
    var add = Math.max(0, toInt(pulls, 0));
    if (add === 0) return 0;
    var end = start + add;
    if (end >= PURPLE_PITY) return 1;
    return 1 - purpleSurvival(end) / purpleSurvival(start);
  }

  // 在已经垫了 already 抽且还没出的条件下，到出金为止平均还需多少抽（模型估算）。
  function expectedRemaining(poolId, already) {
    var pool = getPool(poolId);
    var start = clamp(toInt(already, 0), 0, pool.pity - 1);
    var base = survival(poolId, start);
    if (base <= 0) return 0;
    var sum = 0;
    for (var k = start; k < pool.pity; k++) {
      sum += survival(poolId, k) / base;
    }
    return sum;
  }

  // 在已经垫了 alreadyPurple 抽且还没出紫的条件下，到出紫为止平均还需多少抽。
  function expectedRemainingPurple(alreadyPurple) {
    var start = clamp(toInt(alreadyPurple, 0), 0, PURPLE_PITY - 1);
    var base = purpleSurvival(start);
    if (base <= 0) return 0;
    var sum = 0;
    for (var k = start; k < PURPLE_PITY; k++) {
      sum += purpleSurvival(k) / base;
    }
    return sum;
  }

  // 一次算齐页面要用的所有数字。
  function summary(poolId, already, pulls, opts) {
    opts = opts || {};
    var pool = getPool(poolId);
    var start = clamp(toInt(already, 0), 0, pool.pity - 1);
    var add = Math.max(0, Math.min(1000, toInt(pulls, 0)));
    var purpleStart = clamp(toInt(opts.alreadyPurple, 0), 0, PURPLE_PITY - 1);
    var freePulls = clamp(toInt(opts.freePulls, 0), 0, add);
    var toPity = pool.pity - start;
    var purpleToPity = PURPLE_PITY - purpleStart;
    var prob = probAtLeastOne(poolId, start, add);
    var purpleProb = probPurpleAtLeastOne(purpleStart, add);
    var cappedPulls = Math.min(add, toPity);
    var paidPulls = add - freePulls;
    var paidToPity = Math.max(0, toPity - freePulls);
    var costNow = paidPulls * PRICE_PER_PULL;
    var costToPity = paidToPity * PRICE_PER_PULL;

    return {
      pool: pool,
      already: start,
      pulls: add,
      freePulls: freePulls,
      paidPulls: paidPulls,
      toPity: toPity,
      prob: prob,
      expectedRemaining: expectedRemaining(poolId, start),
      costNow: costNow,
      costNowYuan: costNow / ECHO_PER_YUAN,
      costToPity: costToPity,
      costToPityYuan: costToPity / ECHO_PER_YUAN,
      reachPity: add >= toPity,
      effectivePulls: cappedPulls,
      alreadyPurple: purpleStart,
      purplePity: PURPLE_PITY,
      purpleToPity: purpleToPity,
      purpleProb: purpleProb,
      purpleExpectedRemaining: expectedRemainingPurple(purpleStart),
      reachPurplePity: add >= purpleToPity
    };
  }

  return {
    PRICE_PER_PULL: PRICE_PER_PULL,
    ECHO_PER_YUAN: ECHO_PER_YUAN,
    PURPLE_PITY: PURPLE_PITY,
    POOLS: POOLS,
    survival: survival,
    purpleSurvival: purpleSurvival,
    probAtLeastOne: probAtLeastOne,
    probPurpleAtLeastOne: probPurpleAtLeastOne,
    expectedRemaining: expectedRemaining,
    expectedRemainingPurple: expectedRemainingPurple,
    summary: summary
  };
});