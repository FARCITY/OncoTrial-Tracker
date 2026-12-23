# OncoTrial-Tracker · 肿瘤免疫试验追踪

按登记状态与标题筛选试验，关注感兴趣的 NCT 编号，回到登记页核查研究详情。

Search and bookmark oncology trial registrations.

**v0.2**　按 NCT 登记号对照两次检索，区分状态变化、其他登记更新、新增命中和未命中。 [查看更新记录](CHANGELOG.md)

Compare two snapshots by NCT ID and download changes as CSV.

![界面预览](preview.png)

## 开始使用

1. 下载本目录，保留文件相对位置，双击 index.html。
2. 使用内置样例或按 example.csv 表头导入 UTF-8 CSV。调整筛选后点击「应用」。
3. 导出结果并检查。请勿提交敏感信息或原始研究文件。

## v0.2 操作示例

1. 打开内置快照，点击「设当前全表为基线」。基线仅保存在当前页面，刷新后清除。
2. 直接点击「恢复样例数据」，相同列表应显示 0 条差异。随后用同样的检索词在线获取新结果，或导入按模板保存的下一次记录。
3. 对照表列出前后状态及更新日期。「导出变化 CSV」包含登记号、标题、前后状态、日期和变化类型。单击登记号可以回到来源核对。

**解读范围**　对比覆盖完整输入表，标题和关注筛选只作用于下方列表。基线和在线结果条数上限不同，样例用于演示。跟踪同一主题时应在相同参数下保存两份列表。新增命中不等于新登记，未命中不代表试验终止。若多个字段同时改变，优先标为状态变化。

## 数据与方法

ClinicalTrials.gov · CAR-T × cancer · 20 条检索快照 · 2026-12-23。

数据源 [ClinicalTrials.gov API v2](https://clinicaltrials.gov/data-api/api)。条件 cancer，检索词默认 CAR-T，按 LastUpdatePostDate 降序。结果是关键词命中，可能仅在入排标准中提及该治疗。内置 20 条，在线最多 50 条。关注列表仅存本浏览器的 NCT 编号，筛选范围限当前结果。请以登记页最新状态为准。

浏览器联网可能受跨域或网络限制，可使用随附快照或按模板导入。仅在点击联网检索时向公开接口发送查询条件，不上传 CSV。

## 验证

安装 Node.js 20 或更新版本后运行 `node test.cjs`。无需安装 npm 依赖。

## Quick start

Open index.html in a modern browser. Try the bundled example or import a UTF-8 CSV with the same columns. Use the export button to save results. No install is needed for the offline demo. Research and education only. Do not use identifiable records or make clinical decisions from these outputs.
