/*
 * 先算再玩 · 第五人格抽珍宝概率（估算）
 *
 * 官方公开的是“累计概率锚点”，不是逐抽概率表：
 *   0 抽 0%；50 抽 6.3%；100 抽 25%；200 抽（常规赛季精华）或 250 抽（记忆珍宝）必出。
 * 本文件用平滑递增的累计风险曲线 S(k)=exp(-a*k^r) 拟合 50 / 100 两个官方锚点：
 *   令 H(k)=-ln(S(k))=a*k^r，由 H(100)/H(50) 解出 r，再由 H(50) 解出 a。
 * 代入 200 抽保底时，模型隐含的平均单次出金率约 0.70%，与官方“平均单次掉率 0.7%”一致。
 * 单抽 96 回声，十连 960 回声。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.XiansuanTreasure = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PRICE_PER_PULL = 96; // 回声
  var ECHO_PER_YUAN = 10;  // 游戏内充值基准，仅作约算

  // 由官方公示锚点解出的平滑累计风险曲线参数：S(50)=0.937，S(100)=0.75。
  var H50 = -Math.log(0.937);
  var H100 = -Math.log(0.75);
  var RISK_POWER = Math.log(H100 / H50) / Math.log(2);
  var RISK_COEF = H50 / Math.pow(50, RISK_POWER);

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

  // 一次算齐页面要用的所有数字。
  function summary(poolId, already, pulls) {
    var pool = getPool(poolId);
    var start = clamp(toInt(already, 0), 0, pool.pity - 1);
    var add = Math.max(0, Math.min(1000, toInt(pulls, 0)));
    var toPity = pool.pity - start;
    var prob = probAtLeastOne(poolId, start, add);
    var cappedPulls = Math.min(add, toPity);
    var costNow = add * PRICE_PER_PULL;
    var costToPity = toPity * PRICE_PER_PULL;

    return {
      pool: pool,
      already: start,
      pulls: add,
      toPity: toPity,
      prob: prob,
      expectedRemaining: expectedRemaining(poolId, start),
      costNow: costNow,
      costNowYuan: costNow / ECHO_PER_YUAN,
      costToPity: costToPity,
      costToPityYuan: costToPity / ECHO_PER_YUAN,
      reachPity: add >= toPity,
      effectivePulls: cappedPulls
    };
  }

  return {
    PRICE_PER_PULL: PRICE_PER_PULL,
    ECHO_PER_YUAN: ECHO_PER_YUAN,
    POOLS: POOLS,
    survival: survival,
    probAtLeastOne: probAtLeastOne,
    expectedRemaining: expectedRemaining,
    summary: summary
  };
});