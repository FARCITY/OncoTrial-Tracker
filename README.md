# OncoTrial-Tracker · 肿瘤免疫试验追踪

按登记状态与标题筛选试验，关注感兴趣的 NCT 编号，回到登记页核查研究详情。

Search and bookmark oncology trial registrations.

![界面预览](preview.png)

## 开始使用

1. 下载本目录，保留文件相对位置，双击 index.html。
2. 使用内置样例或按 example.csv 表头导入 UTF-8 CSV。调整筛选后点击「应用」。
3. 导出结果并检查。请勿提交敏感信息或原始研究文件。

## 数据与方法

ClinicalTrials.gov · CAR-T × cancer · 20 条检索快照 · 2026-12-23。

数据源 [ClinicalTrials.gov API v2](https://clinicaltrials.gov/data-api/api)。条件 cancer，检索词默认 CAR-T，按 LastUpdatePostDate 降序。结果是关键词命中，可能仅在入排标准中提及该治疗。内置 20 条，在线最多 50 条。关注列表仅存本浏览器的 NCT 编号，筛选范围限当前结果。请以登记页最新状态为准。

浏览器联网可能受跨域或网络限制，可使用随附快照或按模板导入。仅在点击联网检索时向公开接口发送查询条件，不上传 CSV。

## 验证

安装 Node.js 20 或更新版本后运行 `node test.cjs`。无需安装 npm 依赖。

## Quick start

Open index.html in a modern browser. Try the bundled example or import a UTF-8 CSV with the same columns. Use the export button to save results. No install is needed for the offline demo. Research and education only. Do not use identifiable records or make clinical decisions from these outputs.
