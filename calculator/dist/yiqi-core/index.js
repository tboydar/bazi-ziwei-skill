"use strict";
// 统一排盘接口
Object.defineProperty(exports, "__esModule", { value: true });
exports.EXAMPLE_BIRTH_INFO = void 0;
exports.createChart = createChart;
exports.validateBirthInfo = validateBirthInfo;
exports.runAllTests = runAllTests;
exports.formatChartResult = formatChartResult;
const bazi_1 = require("./bazi");
const ziwei_standard_1 = require("./ziwei-standard");
const birth_input_1 = require("../shared/birth-input");
const western_zodiac_1 = require("../astrology/western-zodiac");
const calculate_1 = require("../human-design/calculate");
const systems_1 = require("../shared/systems");
/**
 * 创建完整的排盘（八字 + 紫微斗数）
 * @param birthInfo 生辰信息
 * @returns 完整排盘结果
 */
function createChart(birthInfo, options = {}) {
    try {
        const bazi = (0, bazi_1.createBaziChart)(birthInfo);
        const ziwei = (0, ziwei_standard_1.createZiweiChart)(birthInfo);
        const result = {
            bazi,
            ziwei
        };
        const systems = options.systems || Array.from(systems_1.DEFAULT_SYSTEMS);
        if (systems.includes('astrology')) {
            result.astrology = (0, western_zodiac_1.calculateWesternZodiac)(birthInfo);
        }
        if (systems.includes('human-design')) {
            result.humanDesign = (0, calculate_1.calculateHumanDesign)(birthInfo);
        }
        if (systems.includes('astrology') || systems.includes('human-design')) {
            result.schemaVersion = '2.0';
        }
        return result;
    }
    catch (error) {
        throw new Error(`排盘计算失败: ${error instanceof Error ? error.message : String(error)}`);
    }
}
/**
 * 验证生辰信息的有效性
 * @param birthInfo 生辰信息
 * @returns 验证结果
 */
function validateBirthInfo(birthInfo) {
    return (0, birth_input_1.validateBirthInfo)(birthInfo);
}
/**
 * 运行所有算法测试
 * @returns 综合测试结果
 */
function runAllTests() {
    const baziResults = (0, bazi_1.runBaziTests)();
    const ziweiResults = (0, ziwei_standard_1.runZiweiTests)();
    const totalPassed = baziResults.passed + ziweiResults.passed;
    const totalFailed = baziResults.failed + ziweiResults.failed;
    return {
        bazi: baziResults,
        ziwei: ziweiResults,
        summary: {
            totalPassed,
            totalFailed,
            success: totalFailed === 0
        }
    };
}
/**
 * 格式化排盘结果为可读字符串（用于调试）
 * @param chart 排盘结果
 * @returns 格式化的字符串
 */
function formatChartResult(chart) {
    let result = '=== 排盘结果 ===\n\n';
    // 八字部分
    result += '【八字排盘】\n';
    result += `年柱: ${chart.bazi.siZhu.year.gan}${chart.bazi.siZhu.year.zhi}\n`;
    result += `月柱: ${chart.bazi.siZhu.month.gan}${chart.bazi.siZhu.month.zhi}\n`;
    result += `日柱: ${chart.bazi.siZhu.day.gan}${chart.bazi.siZhu.day.zhi}\n`;
    result += `时柱: ${chart.bazi.siZhu.hour.gan}${chart.bazi.siZhu.hour.zhi}\n`;
    result += `日主: ${chart.bazi.dayMaster}\n`;
    result += `大运起运: ${chart.bazi.dayunStart}岁\n`;
    result += `前三步大运: ${chart.bazi.dayun.slice(0, 3).map(dy => `${dy.ganZhi.gan}${dy.ganZhi.zhi}`).join(' ')}\n\n`;
    // 紫微斗数部分
    result += '【紫微斗数】\n';
    result += `命宫: ${chart.ziwei.gongs[0].dizhi}宫\n`;
    const shenGongDizhi = chart.ziwei.gongs[chart.ziwei.shenGongIndex]?.dizhi || '未知';
    result += `身宫: ${shenGongDizhi}宫\n`;
    // 显示有主星的宫位
    chart.ziwei.gongs.forEach(gong => {
        if (gong.mainStars.length > 0) {
            result += `${gong.gong}(${gong.dizhi}): ${gong.mainStars.join('、')}`;
            if (gong.auxStars.length > 0) {
                result += ` [${gong.auxStars.join('、')}]`;
            }
            if (gong.sihua.length > 0) {
                result += ` {${gong.sihua.map(s => `${s.star}${s.hua}`).join('、')}}`;
            }
            result += '\n';
        }
    });
    return result;
}
// 导出示例用法
exports.EXAMPLE_BIRTH_INFO = {
    year: 1990,
    month: 5,
    day: 15,
    hour: 14,
    minute: 30,
    isLunar: false,
    gender: 'male',
    timeZone: 8
};
