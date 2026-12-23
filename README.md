# OncoTrial-Tracker · 肿瘤免疫试验追踪

按登记状态与标题筛选试验，关注感兴趣的 NCT 编号，回到登记页核查研究详情。

Search and bookmark oncology trial registrations.

## v0.3 · 试验与论文对照

沿 5 个登记号回看论文，区分长期随访与独立试验。 仅查询所选主题涉及的登记号。记录未返回时保留已有数据。UNKNOWN 表示状态不明，不能推断试验已经结束。

打开 index.html，在顶部选择主题，点击「载入登记快照」即可离线体验。使用「刷新指定登记」访问公开服务。离线样例采集于 2026-12-23。

| 阅读主题 | 研究设计 | PubMed | 摘要列出的登记号 |
| --- | --- | --- | --- |
| 双靶点 CAR-T 初期报告 | 单臂 I/IIa 期 | [32556247](https://pubmed.ncbi.nlm.nih.gov/32556247/) | [NCT03097770](https://clinicaltrials.gov/study/NCT03097770) |
| 双靶点 CAR-T 五年随访 | 单中心单臂长期随访 | [41804087](https://pubmed.ncbi.nlm.nih.gov/41804087/) | [NCT03097770](https://clinicaltrials.gov/study/NCT03097770) |
| 复发难治 B 细胞淋巴瘤的新队列 | 开放标签、非随机 I/II 期 | [41986386](https://pubmed.ncbi.nlm.nih.gov/41986386/) | [NCT04697940](https://clinicaltrials.gov/study/NCT04697940) |
| 既往未用 PD-1 抑制剂的患者 | 随机 II 期延长随访 | [33820822](https://pubmed.ncbi.nlm.nih.gov/33820822/) | [NCT02961101](https://clinicaltrials.gov/study/NCT02961101) · [NCT03250962](https://clinicaltrials.gov/study/NCT03250962) |
| PD-1 单药后进展或复发 | 既往治疗后队列 | [33674274](https://pubmed.ncbi.nlm.nih.gov/33674274/) | [NCT02961101](https://clinicaltrials.gov/study/NCT02961101) · [NCT03250962](https://clinicaltrials.gov/study/NCT03250962) |
| 胆道肿瘤中的 EGFR CAR-T | I 期临床研究 | [29138340](https://pubmed.ncbi.nlm.nih.gov/29138340/) | [NCT01869166](https://clinicaltrials.gov/study/NCT01869166) |
| 转移性胰腺癌中的 EGFR CAR-T | I 期临床研究 | [32527643](https://pubmed.ncbi.nlm.nih.gov/32527643/) | [NCT01869166](https://clinicaltrials.gov/study/NCT01869166) |
| 胆道肿瘤免疫治疗与基线血钠 | 回顾性队列 | [40679256](https://pubmed.ncbi.nlm.nih.gov/40679256/) | 摘要未列出 |

专题表的每行对应一篇论文。导出的对照表按论文与登记号逐对展开，未列登记号者保留空值。多篇报告可能存在参与者重叠，不能直接相加。独立文献整理，依据作者 Weidong Han 与解放军总医院单位信息筛选。仅供学习，未获作者或机构背书。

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
