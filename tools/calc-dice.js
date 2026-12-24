/*
 * 先算再玩 · 第五人格推理之径步数计算器
 *
 * 规则口径：
 *   - 四面骰：1~4 均匀，期望 2.5 步/个。
 *   - 二十面骰：10~20 均匀，期望 15 步/个；10 回声/个，每日限购 1 个（周末/冲刺等特殊规则另计）。
 *   - 每日签到：1 个四面骰。
 *   - 对局推理积分：每场胜利 500 基础分，每日前 3 场胜利每场再 +500 额外分；基础分受每周 42,000 上限约束，
 *     每日前三胜的额外分不计入周上限（本工具按胜场计，不含平局）；每 1000 分换 1 个四面骰。
 *   - 四面骰爱好者（月卡）：60 回声/30 天，每天 3 个四面骰；本工具按覆盖剩余天数向上取整算。
 *   - 未计：赛季冲刺加成、周上限跨周（按剩余天数折算周数）、角色推演任务、活动赠送。
 *   - 每周上限按 42,000 分算；若剩余天数跨 11 个自然周，实际会略多一点。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.XiansuanDice = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ECHO_PER_YUAN = 10;
  var MONTHLY_CARD_ECHO = 60;
  var MONTHLY_CARD_DAYS = 30;
  var MONTHLY_CARD_DICE_PER_DAY = 3;
  var TWENTY_DIE_ECHO = 10;

  function toInt(value, fallback) {
    var n = Number(value);
    if (!isFinite(n)) return fallback || 0;
    return Math.floor(n);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  // 计算 n 个均匀骰子（点数 min..max）之和的精确分布。
  // 返回数组 dist，dist[s] = 走 s 步的概率；用滑动窗口做卷积，O(n * 总步数)。
  function uniformDiceDistribution(count, min, max) {
    var dist = [1];
    var range = max - min + 1;
    if (range <= 0) return dist;

    for (var i = 0; i < count; i++) {
      var nextLen = dist.length + max;
      var next = new Array(nextLen).fill(0);
      var window = 0;
      for (var j = 0; j < nextLen; j++) {
        var addIdx = j - min;
        if (addIdx >= 0 && addIdx < dist.length) window += dist[addIdx];
        var removeIdx = j - max - 1;
        if (removeIdx >= 0 && removeIdx < dist.length) window -= dist[removeIdx];
        next[j] = window > 0 ? window / range : 0;
      }
      dist = next;
    }
    return dist;
  }

  function project(input) {
    input = input || {};
    var days = clamp(toInt(input.days, 0), 0, 120);
    var currentSteps = clamp(toInt(input.currentSteps, 0), 0, 4968);
    var target = clamp(toInt(input.target, 1528), 0, 4968);
    var currentFour = clamp(toInt(input.currentFour, 0), 0, 500);
    var dailyWins = clamp(toInt(input.dailyWins, 0), 0, 24);
    var signinOn = !!input.signinOn;
    var monthlyOn = !!input.monthlyOn;
    var buyTwentyOn = !!input.buyTwentyOn;

    // 基础分：每场胜利 500，每周最多 42,000 分；额外分：每日前 3 胜每场 +500，不占周上限。
    var weeklyBasePoints = Math.min(42000, dailyWins * 500 * 7);
    var totalBasePoints = weeklyBasePoints * (days / 7);
    var totalBonusPoints = Math.min(dailyWins, 3) * 500 * days;
    var totalMatchPoints = Math.floor(totalBasePoints + totalBonusPoints);
    var matchDice = Math.floor(totalMatchPoints / 1000);
    var matchRemainder = totalMatchPoints - matchDice * 1000;

    var passDice = days * ((signinOn ? 1 : 0) + (monthlyOn ? MONTHLY_CARD_DICE_PER_DAY : 0));
    var fourCount = currentFour + passDice + matchDice;
    var dailyFour = days > 0 ? (fourCount - currentFour) / days : 0;
    var twentyCount = buyTwentyOn ? days : 0;

    var expectedFourSteps = fourCount * 2.5;
    var expectedTwentySteps = twentyCount * 15; // 10~20 均匀
    var expectedAdded = expectedFourSteps + expectedTwentySteps;
    var expectedFinal = currentSteps + expectedAdded;

    var minAdded = fourCount * 1 + twentyCount * 10;
    var maxAdded = fourCount * 4 + twentyCount * 20;

    // 超过性能上限时只保底概率按足够多骰子处理（正常赛季不会触发）。
    var safeFour = Math.min(fourCount, 900);
    var safeTwenty = Math.min(twentyCount, 180);
    var dist = uniformDiceDistribution(safeFour, 1, 4);
    var dist20 = uniformDiceDistribution(safeTwenty, 10, 20);
    var combined = new Array(dist.length + dist20.length - 1).fill(0);
    for (var i = 0; i < dist.length; i++) {
      if (dist[i] === 0) continue;
      for (var j = 0; j < dist20.length; j++) {
        if (dist20[j] === 0) continue;
        combined[i + j] += dist[i] * dist20[j];
      }
    }

    var need = Math.max(0, target - currentSteps);
    var prob = 0;
    if (need === 0) {
      prob = 1;
    } else if (need < combined.length) {
      for (var s = need; s < combined.length; s++) prob += combined[s];
    }

    var monthlyCards = monthlyOn && days > 0 ? Math.ceil(days / MONTHLY_CARD_DAYS) : 0;
    var monthlyCost = monthlyCards * MONTHLY_CARD_ECHO;
    var twentyCost = twentyCount * TWENTY_DIE_ECHO;
    var totalCost = monthlyCost + twentyCost;

    return {
      days: days,
      currentSteps: currentSteps,
      target: target,
      currentFour: currentFour,
      dailyWins: dailyWins,
      signinOn: signinOn,
      monthlyOn: monthlyOn,
      buyTwentyOn: buyTwentyOn,
      dailyFour: dailyFour,
      weeklyBasePoints: weeklyBasePoints,
      totalMatchPoints: totalMatchPoints,
      matchDice: matchDice,
      matchRemainder: matchRemainder,
      fourCount: fourCount,
      twentyCount: twentyCount,
      monthlyCards: monthlyCards,
      monthlyCost: monthlyCost,
      twentyCost: twentyCost,
      totalCost: totalCost,
      totalCostYuan: totalCost / ECHO_PER_YUAN,
      expectedAdded: expectedAdded,
      expectedFinal: expectedFinal,
      minAdded: minAdded,
      maxAdded: maxAdded,
      prob: clamp(prob, 0, 1)
    };
  }

  return {
    ECHO_PER_YUAN: ECHO_PER_YUAN,
    MONTHLY_CARD_ECHO: MONTHLY_CARD_ECHO,
    MONTHLY_CARD_DAYS: MONTHLY_CARD_DAYS,
    TWENTY_DIE_ECHO: TWENTY_DIE_ECHO,
    uniformDiceDistribution: uniformDiceDistribution,
    project: project
  };
});