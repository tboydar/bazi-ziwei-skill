# Upstream Provenance

本專案是 `dzcmemory-web/bazi-ziwei-skill` 的本地正體中文工作副本，不是目前已發佈的 GitHub fork。

## 基線

- Upstream repository: https://github.com/dzcmemory-web/bazi-ziwei-skill
- Base commit: `8fd7dfa45f50f21b8e5a5047bfe48cdeda16ab66`
- Local branch: `zh-tw`
- Local remote: `upstream`
- Local origin: 尚未設定；建立個人 GitHub fork 後再加入 `origin`

## Vendored core

`calculator/yiqi-core/` 的主要算法來自：

- https://github.com/fdxuyq/Yiqi-BaZi-ZiWei
- 目前比對到的上游基線約為 `cf0a1a4726a275c0f5b306e3b6eddd73d6eeca6c`

發布前必須補齊上游 Yiqi 的授權確認與完整 attribution。目標 repo 的 `NOTICE` 目前僅依上游 README 描述為 MIT，而上游 checkout 未附可直接核對的 `LICENSE` 檔案。

## Downstream policy

1. 不在 `zh-TW/` 子目錄複製第二套 calculator。
2. 保持 BaZi/Ziwei 的 canonical JSON key 穩定。
3. 正體中文放在 `locales/`、prompt、dump 與 HTML presentation layer。
4. 每次同步 upstream 後記錄日期、base SHA、變更摘要與測試結果。
5. 未確認第三方授權前，不進行公開發布或商業散佈。
