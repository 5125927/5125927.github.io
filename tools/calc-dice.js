/*
 * 先算再玩 · 第五人格推理之径步数计算器
 *
 * 规则口径（国服，2026 赛季版本；以游戏内当前公告为准）：
 *   - 四面骰：1~4 均匀，期望 2.5 步/个。
 *   - 二十面骰：10 回声/个，每日限购 1 个；常规 10~20 均匀（期望 15 步）；
 *     赛季冲刺期间点数不会低于 15，即 15~20 均匀（期望 17.5 步）。
 *   - 每日签到：1 个四面骰。
 *   - 四面骰爱好者（月卡）：60 回声/30 天，每天 3 个四面骰；按覆盖剩余天数向上取整算费。
 *   - 对局推理积分：匹配 / 排位胜利 500、平局 400、失败 300 基础分（按正常对局结算口径）；
 *     每日前 3 场胜利或平局每场额外 +500（冲刺期间 +1200），额外分不占周上限；
 *     基础分受每周上限约束：常规 42,000，赛季冲刺期间 50,400；
 *     每 1000 推理积分自动换 1 个四面骰。
 *   - 赛季冲刺（通常为赛季最后 7 天）：单场基础推理积分 +20%，周上限 +20%，
 *     每日前 3 场胜利 / 平局额外分提升到 1200，二十面骰不低于 15。
 *   - 周上限按自然周切分（需选择今天是周几）；冲刺天数默认放在剩余天数的末尾。
 *   - 活动赠送 / 角色推演任务骰子由用户填“额外赠送四面骰”，工具不猜数量。
 *   - 未计：印记 / 协会 / 战队加成、人品值惩罚、灯火折扣月卡、活动浮动赠送。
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
  var WEEKLY_BASE_CAP = 42000;
  var SPRINT_WEEKLY_BASE_CAP = 50400;
  var SPRINT_BASE_MULT = 1.2;
  var WIN_POINTS = 500;
  var DRAW_POINTS = 400;
  var LOSS_POINTS = 300;
  var DAILY_BONUS = 500;
  var SPRINT_DAILY_BONUS = 1200;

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
    if (count <= 0 || range <= 0) return dist;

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

  function convolve(a, b) {
    var out = new Array(a.length + b.length - 1).fill(0);
    for (var i = 0; i < a.length; i++) {
      if (a[i] === 0) continue;
      for (var j = 0; j < b.length; j++) {
        if (b[j] === 0) continue;
        out[i + j] += a[i] * b[j];
      }
    }
    return out;
  }

  function project(input) {
    input = input || {};
    var days = clamp(toInt(input.days, 0), 0, 120);
    var currentSteps = clamp(toInt(input.currentSteps, 0), 0, 4968);
    var target = clamp(toInt(input.target, 1528), 0, 4968);
    var currentFour = clamp(toInt(input.currentFour, 0), 0, 500);
    var dailyWins = clamp(toInt(input.dailyWins, 0), 0, 24);
    var dailyDraws = clamp(toInt(input.dailyDraws, 0), 0, 24);
    var dailyLosses = clamp(toInt(input.dailyLosses, 0), 0, 24);
    var signinOn = !!input.signinOn;
    var monthlyOn = !!input.monthlyOn;
    var buyTwentyOn = !!input.buyTwentyOn;
    var sprintOn = !!input.sprintOn;
    var sprintDays = sprintOn ? clamp(toInt(input.sprintDays, 0), 0, days) : 0;
    var extraFour = clamp(toInt(input.extraFour, 0), 0, 1000);
    var startWeekday = clamp(toInt(input.startWeekday, 0), 0, 6);

    // 逐日推进：自然周按“今天周几”切分；冲刺天数落在剩余天数的末尾。
    // 周上限逐日截断：常规 42,000；进入冲刺当天起该周上限提升到 50,400。
    var weekUsed = {};
    var weekHasSprint = {};
    var rawBasePoints = 0;
    var basePoints = 0;
    var bonusPoints = 0;
    var sprintTwentyCount = 0;

    for (var i = 0; i < days; i++) {
      var isSprint = sprintOn && i >= days - sprintDays;
      var weekIdx = Math.floor((startWeekday + i) / 7);
      var matchBasePerDay = (dailyWins * WIN_POINTS + dailyDraws * DRAW_POINTS + dailyLosses * LOSS_POINTS) *
        (isSprint ? SPRINT_BASE_MULT : 1);
      var dayBonus = Math.min(3, dailyWins + dailyDraws) * (isSprint ? SPRINT_DAILY_BONUS : DAILY_BONUS);
      rawBasePoints += matchBasePerDay;
      bonusPoints += dayBonus;
      var capToday = isSprint ? SPRINT_WEEKLY_BASE_CAP : WEEKLY_BASE_CAP;
      var prevUsed = weekUsed[weekIdx] || 0;
      var newUsed = Math.min(prevUsed + matchBasePerDay, capToday);
      weekUsed[weekIdx] = newUsed;
      if (isSprint) weekHasSprint[weekIdx] = true;
      if (isSprint && buyTwentyOn) sprintTwentyCount++;
    }
    Object.keys(weekUsed).forEach(function (w) { basePoints += weekUsed[w]; });

    var totalMatchPoints = Math.floor(basePoints + bonusPoints);
    var matchDice = Math.floor(totalMatchPoints / 1000);
    var matchRemainder = totalMatchPoints - matchDice * 1000;

    var passDice = days * ((signinOn ? 1 : 0) + (monthlyOn ? MONTHLY_CARD_DICE_PER_DAY : 0));
    var fourCount = currentFour + passDice + matchDice + extraFour;
    var dailyFour = days > 0 ? (fourCount - currentFour - extraFour) / days : 0;
    var normalDays = days - sprintDays;
    var normalTwentyCount = buyTwentyOn ? normalDays : 0;
    var twentyCount = normalTwentyCount + sprintTwentyCount;

    var expectedFourSteps = fourCount * 2.5;
    var expectedTwentySteps = normalTwentyCount * 15 + sprintTwentyCount * 17.5;
    var expectedAdded = expectedFourSteps + expectedTwentySteps;
    var expectedFinal = currentSteps + expectedAdded;

    var minAdded = fourCount * 1 + normalTwentyCount * 10 + sprintTwentyCount * 15;
    var maxAdded = fourCount * 4 + twentyCount * 20;

    // 超过性能上限时只保底概率按足够多骰子处理（正常赛季不会触发）。
    var safeFour = Math.min(fourCount, 900);
    var distFour = uniformDiceDistribution(safeFour, 1, 4);
    // 二十面骰分两段：常规 10~20，冲刺 15~20。
    var dist20Normal = uniformDiceDistribution(Math.min(normalTwentyCount, 180), 10, 20);
    var dist20Sprint = uniformDiceDistribution(Math.min(sprintTwentyCount, 180), 15, 20);
    var distTwenty = convolve(dist20Normal, dist20Sprint);
    var combined = convolve(distFour, distTwenty);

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
    var weekCount = days > 0 ? Math.floor((startWeekday + days - 1) / 7) + 1 : 0;

    return {
      days: days,
      currentSteps: currentSteps,
      target: target,
      currentFour: currentFour,
      dailyWins: dailyWins,
      dailyDraws: dailyDraws,
      dailyLosses: dailyLosses,
      signinOn: signinOn,
      monthlyOn: monthlyOn,
      buyTwentyOn: buyTwentyOn,
      sprintOn: sprintOn,
      sprintDays: sprintDays,
      sprintTwentyCount: sprintTwentyCount,
      startWeekday: startWeekday,
      extraFour: extraFour,
      dailyFour: dailyFour,
      weekCount: weekCount,
      weekHasSprint: weekHasSprint,
      rawBasePoints: rawBasePoints,
      basePoints: basePoints,
      bonusPoints: bonusPoints,
      weeklyBasePoints: basePoints,
      totalMatchPoints: totalMatchPoints,
      matchDice: matchDice,
      matchRemainder: matchRemainder,
      fourCount: fourCount,
      twentyCount: twentyCount,
      normalTwentyCount: normalTwentyCount,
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
    WEEKLY_BASE_CAP: WEEKLY_BASE_CAP,
    SPRINT_WEEKLY_BASE_CAP: SPRINT_WEEKLY_BASE_CAP,
    uniformDiceDistribution: uniformDiceDistribution,
    project: project
  };
});