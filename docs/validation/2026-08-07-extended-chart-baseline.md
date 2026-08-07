# Extended chart validation baseline

日期：2026-08-07  
分支：zh-tw  
基線：8fd7dfa45f50f21b8e5a5047bfe48cdeda16ab66

## 已通過

- `npm ci --no-audit --no-fund`
- `npm test`
- `npm audit --omit=dev`：production vulnerabilities = 0
- `git diff --check`
- legacy default chart 與 `examples/sample-chart.json` byte-level 相等
- 農曆 1999-11-25 12:00 與公曆 2000-01-01 12:00 產生相同 legacy chart
- extended CLI 產生 `bazi`、`ziwei`、`astrology`、`humanDesign` 與 `schemaVersion: 2.0`
- dump-text 含「西洋星座」與「人類圖」正體中文段落
- sample HTML render 沒有剩餘 placeholder，也沒有 `undefined` 或 `null`
- HTML template 的不可信文字值會被 escape

## Extended CLI

    cd calculator
    node dist/run-chart.js --year=1990 --month=6 --day=15 --hour=14 --minute=30 --gender=male --timeZone=-5 --systems=bazi,ziwei,astrology,human-design > extended-chart.json

## 已知限制

1. 上游內建 `runAllTests()` 仍為八字 4 passed / 1 failed；紫微測試仍為待實現的 0/0。新測試沒有把這個 legacy failure 隱藏或改寫。
2. 西洋星座 MVP 只有太陽星座、元素與模式；尚未加入月亮、上升、宮位與相位。
3. 人類圖 MVP 只輸出 raw chart fields；閘門長篇解讀、流日、合盤與 Gene Keys 不在此版本。
4. Yiqi upstream 授權仍需上游明確確認，不能因本地 fork 或新依賴的 MIT 授權而視為已解決。
