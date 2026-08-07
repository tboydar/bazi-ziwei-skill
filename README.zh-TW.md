# bazi-ziwei-skill 正體中文版

這是 dzcmemory-web/bazi-ziwei-skill 的正體中文工作版本，提供：

- 八字與紫微斗數排盤
- 西洋熱帶星座的太陽星座、元素與模式
- 人類圖原始計算：類型、策略、內在權威、人生角色、中心、閘門與通道
- 正體中文提示詞、文字輸出與顯示標籤

西洋星座與人類圖為選用系統，舊版 bazi,ziwei 輸出預設保持相容。使用完整系統時，請在 calculator 目錄執行：

    npm install
    npm run build
    node dist/run-chart.js --year=1990 --month=6 --day=15 --hour=14 --minute=30 --gender=male --timeZone=-5 --systems=bazi,ziwei,astrology,human-design

人類圖需要精確出生時間與時區。若輸入農曆日期，程式會先轉換成公曆，再計算西洋星座與人類圖。完整西洋星盤的月亮、上升、宮位與相位尚未列入 MVP。

人類圖模組只輸出可重現的原始資料，不內建長篇閘門解讀，也不做醫療、投資或人生決策判斷。結果僅供文化研究與娛樂參考。

上游來源、vendored Yiqi core 與授權注意事項請參閱 UPSTREAM.md、NOTICE 與 docs/decisions/0001-extended-chart-modules.md。
