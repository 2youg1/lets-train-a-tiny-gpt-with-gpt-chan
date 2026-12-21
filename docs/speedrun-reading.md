# 蓝皮夹里的书签

在游戏中打开「自由研究 → 蓝皮夹」，可以读到 21 份主赛道纪录和 2 次复测。时间图横向按所选页次等距排列。选择甲或乙，点图、拖动或按方向键翻页。也可以用页眉下拉框直接选页。两页之间的差额只比较公开表中的计时。返回相关实验后，合上实验仍能看到刚才选中的两页。

从「同一份程序」开始试试。第 21 号一月为 2.933 分钟，到五月复测需 3.014 分钟。再选「同一天的两页」，对照五月二十四日的复测与第 22 号的 2.990 分钟。用旧的一月成绩去比，和用同日复测去比，会得到相反的排序。

游戏内的节选和相应实验、板书共用 [纪录数据](../src/content/recordBook.ts)。参考链接通向维护者原表，游戏离线时也可翻看节选。

这是《原来我也能 nanoGPT Speedrun！》的配套阅读与资料索引。游戏内的夜班研究站、人物、电话、时刻表和实验数据均为虚构。玩家在浏览器里做的是小规模计算和调度练习。主榜论文、提交日志与下列历史数字可从原始资料复核。

## 先分清三只秒表

- **公开主赛道**。在固定的 [FineWeb](https://huggingface.co/datasets/HuggingFaceFW/fineweb) 数据流、八张 NVIDIA H100 的条件下，缩短训练到平均验证交叉熵不高于 3.28 的时间。规则包含同硬件复测、编译设置限制、对算法改动的多次运行及统计证据要求，纯系统改动的相应例外见 [主赛道规则](https://github.com/KellerJordan/modded-nanogpt#rules) 和 [额外说明](https://github.com/KellerJordan/modded-nanogpt/discussions/23?sort=new#discussioncomment-12109560)。3.28 延续自 [llm.c 的 GPT-2 复现实验](https://github.com/karpathy/llm.c/discussions/481)。项目另有不同目标的赛道。
- **天文台模拟赛**。水壶的 90 秒线是故事里的约定。训练时间从 132 秒起，系统改动扣掉单步的毫秒数，优化器与学习率调度可以改变达到目标所需的步数。规则被简化为用时、损失和四项改动预算。所有系数见 [secondRace.tsx](../src/labs/secondRace.tsx)。这些系数不能用来预测真实硬件表现。玩家不会提交榜单成绩。
- **玩家的阅读时间**。读剧情、查看提示、试错和在手账里翻代码都不计入挑战。推理和评测课还会用到首词元延迟、响应间隔、吞吐量、查准率等指标，各自有自己的分母和适用场景。

## 按日期翻阅纪录

时间线选自维护者的 [主赛道历史表](https://github.com/KellerJordan/modded-nanogpt#world-record-history)，文中以第 92 号为本作叙述终点。表内日期和时间均为当条公布的记录，每行描述只摘与剧情有关的改动。要判断某一项的净效果，应回到同一环境，单独改变它，记录结果和不确定性。先后两条总时间的差值通常不能当成一个技巧的收益。

| 日期 | 编号 | 记录与本章线索 |
| --- | --- | --- |
| 2024-05-28 | 1 | 从 45 分钟的复现基线出发。 |
| 2024-06-06 | 2 | 31.4 分钟，学习率和旋转位置编码一起变动。 |
| 2024-10-04 | 3 | 24.9 分钟，引入 Muon。 |
| 2024-10-18 | 6 | 13.1 分钟，分摊 Muon 开销。 |
| 2024-11-03 | 8 | 输入嵌入与输出头分开。 |
| 2024-11-08 | 10 | 7.8 分钟，BF16 激活值。 |
| 2024-11-24 | 13 | 逐渐放宽注意力窗口。 |
| 2025-01-13 | 19 | 输出端用 FP8，改变打分与学习率尾端。 |
| 2025-01-26 至 05-24 | 21 | 同一编号先后记为 2.933、2.997、3.014 分钟。后两条记录了计时规则或软件环境改变后的复测。 |
| 2025-05-24 至 05-30 | 22–24 | 更快的梯度归约、通信与计算重叠、分片归约。第 23 号用时 2.979 分钟。 |
| 2025-07-13 | 26 | 冷却占比改为 45%，批次与文档边界对齐。 |
| 2025-09-03 | 29 | 2.731 分钟，FlashAttention-3 与文档及窗口设置一起改变。 |
| 2025-11-29 | 46 | 批量随训练进度改变。 |
| 2025-12-19 至 12-22 | 51、53 | 重新绑定词表两端的权重，随后又在训练约三分之二处拆开。53 还引入了多词元预测。 |
| 2026-01-19 | 62 | 用哈希二元组嵌入提供额外信息。 |
| 2026-02-10 | 72 | 1.496 分钟，换算成 89.76 秒。调整学习率下限和最大序列长度计划。 |
| 2026-05 | 84 | 将 FP8 用在前馈网络的升维前向计算。 |
| 2026-08-30 | 92 | 0.665 分钟，约 39.9 秒。采样 softmax、哈希表、ANVIL、低精度和 GPU 执行等多处一起改动。 |

最后一张课堂材料直接取自 [第 360 号合入提案](https://github.com/KellerJordan/modded-nanogpt/pull/360)。其中 [ANVIL](https://github.com/KellerJordan/modded-nanogpt#world-record-history) 同时维护两份对新梯度反应快慢不同的动量。想单独估计这项改动的效果，需要固定其余条件，不能把这一页与上一页的全部差额都算给它。作者在相同机器上穿插运行第 89 号参考版本 9 次和新版本 18 次，训练段均值分别为 73.889 秒与 39.914 秒。提案说明有一次日志遗失、相应数值仍计入统计，也说明多数消融只复跑两次，并将某些损失差按估算换成了秒数。解读结果时应保留这些限制。历史表在演进，以真实参赛为目的应重新检查当前规则、版本、计时和复现文档。

## 从概念查到原始资料

### 读代码、存数字与画执行图

- Python 的 [容器与数据结构](https://docs.python.org/3/tutorial/datastructures.html) 和 [graphlib](https://docs.python.org/3/library/graphlib.html) 对应地址去重、任务依赖和拓扑顺序。可以用 `TopologicalSorter` 复现烤饼干的例子，给「装盒」安排「烤好」「写说明」两个前置任务。
- [PyTorch Profiler 教程](https://docs.pytorch.org/tutorials/recipes/recipes/profiler_recipe.html) 与 [CUDA 执行语义](https://docs.pytorch.org/docs/2.9/notes/cuda.html) 解释异步执行、同步边界、时间图和 [CUDA Graph](https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/cuda-graphs.html)。把 GPU 任务录制后重放，和反向传播记录运算依赖是不同的用法。
- [Mixed Precision Training](https://arxiv.org/abs/1710.03740)、[PyTorch AMP](https://docs.pytorch.org/docs/2.9/amp.html) 和 [FP8 Formats for Deep Learning](https://arxiv.org/abs/2209.05433) 可用于核对浮点范围、主权重和损失缩放。实验把细节简化为两个测试值。还需考虑硬件、累加精度和具体算子。
- [FlashAttention](https://arxiv.org/abs/2205.14135) 解释分块与在线归一化，[FlashAttention-3](https://arxiv.org/abs/2407.08608) 讨论在新硬件上重叠工作和低精度实现。分块算法在实数运算下保留完整注意力，窗口裁剪则会改变允许参与的键值集合。

### 优化器、并行和预测目标

- [Adam](https://arxiv.org/abs/1412.6980)、[AdamW](https://arxiv.org/abs/1711.05101) 和 [Muon 作者说明](https://kellerjordan.github.io/posts/muon/) 分别对应两本账簿、独立的权重衰减和对更新矩阵的近似正交化。实验沿用早期分工。不同版本对参数分组和迭代过程可能有调整。
- 栗子旁边的小纸片用一个二维例子演示 [Muon 的五轮迭代](https://kellerjordan.github.io/posts/muon/)。沿一根轴缩到原长的 0.08 倍，再转 24°，按矩阵所有元素的平方和开方归一化。两根轴的长度比从 12.50 ∶ 1 到第三轮约 1.26 ∶ 1，第五轮又回到约 1.37 ∶ 1。纸上另画了理想的正交变换供对照。游戏用 JavaScript 双精度数值计算这一个例子，不模拟低精度硬件误差。
- [分布式数据并行](https://docs.pytorch.org/docs/2.9/notes/ddp.html) 与 [NCCL 的集合通信](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/usage/collectives.html) 可用于复核梯度桶、全员归约、分片归约和全员收集。练习假设各卡样本等权、使用同一模型及同步更新。
- 更多并行维度见 [Megatron-LM](https://arxiv.org/abs/1909.08053) 与 [GPipe](https://arxiv.org/abs/1811.06965)。[RoFormer](https://arxiv.org/abs/2104.09864) 和 [多词元预测](https://arxiv.org/abs/2404.19737) 对应两支铅笔和额外训练目标。

### 模型开始回复之后

- [缓存的工作方式](https://huggingface.co/docs/transformers/en/cache_explanation)、[GQA](https://arxiv.org/abs/2305.13245) 与 [PagedAttention](https://arxiv.org/abs/2309.06180) 对应多层 KV、键值头共享与缓存分页。练习只计张量元素，没有计入分配器、页表及临时空间。
- [NVIDIA 的推理指标](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html) 介绍首词元延迟、后续生成时间和吞吐量。读真实报告要复核请求分布、并发、网络与排队范围。
- [推测解码](https://arxiv.org/abs/2211.17192) 研究如何让目标模型验证草稿。逐个对照贪心结果的课堂例子只讲确定性情形。带随机性的采样还要做相应的接受与修正。
- [GPTQ](https://arxiv.org/abs/2210.17323) 与 [AWQ](https://arxiv.org/abs/2306.00978) 提供权重量化的真实案例。给每个权重留四位可以编码十六档，实际存储还要算分组等附加信息。
- 监督微调、偏好与检索见[番外实验的配套阅读](modern.md)。

### 重做那张一百分的考卷

- [按来源分组](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html)、[按时间留出](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html) 与 [查准率和召回率](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_curve.html) 是三项基础练习。按任务先决定留出边界，调阈值用验证集，盲测留到最后。
- [SciPy 配对检验](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ttest_rel.html) 和 [NIST 的均值区间说明](https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm) 对应配对用时差与双侧 95% 区间。课堂假定差值相互独立且近似正态。主赛道的统计问题另有方向和阈值。[美国统计学会的 p 值说明](https://www.amstat.org/asa/files/pdfs/p-valuestatement.pdf) 有助于分清证据大小、效果大小和结论概率。
- [HELM](https://arxiv.org/abs/2211.09110) 强调多场景、标准条件和多个指标。另参阅[提示格式的敏感性](https://arxiv.org/abs/2310.11324)与[大模型裁判中的位置、篇幅等偏差](https://arxiv.org/abs/2306.05685)。文中 10 道长问与 90 道短问、最低 30 题门槛、误报和漏报的代价均为虚构的教学约定。

### 桌上有两个 3.28

先在同一个条件下比较两趟。旧版 A 花 132 秒，新版 B 花 130 秒，差值 A − B 就是节省的 2 秒。换一组条件，再记一个差值。要算五对的平均，手里只有五个差值。计时程序跑了十次，独立的比较仍然只有五次。

| 计时实验 | 配对差值，单位为秒 | 平均省时 | 双侧 95% 区间 |
| --- | --- | --- | --- |
| 试跑 | 2、3、−1、2、1 | 1.40 秒 | [−0.48, 3.28] 秒 |
| 另约好的十对 | 3、2、1、−1、2、1、2、3、1、2 | 1.60 秒 | [0.76, 2.44] 秒 |

第一行末尾的 **3.28 秒** 是这个例子的一个区间端点，四舍五入到两位小数。各对差值应当独立，来自同一分布。小样本尤其要核实差值近似正态的假设。这里把样本标准差除以配对数量的平方根，得到均值的标准误。按 [t 分布表](https://www.itl.nist.gov/div898/handbook/eda/section3/eda3672.htm) 的 0.975 列，自由度为 4 和 9 时用 2.776 和 2.262。把标准误乘上它，从均值分别向两侧量出区间。

主榜的 **3.28** 衡量验证损失。照[主榜规则](https://github.com/KellerJordan/modded-nanogpt#rules)和[维护者给出的单侧检验示例](https://github.com/KellerJordan/modded-nanogpt/tree/master/records/track_1_short/2025-01-04_SoftCap)，教学页用三组虚构的损失演示同一个均值如何给出不同强度的证据。这里固定五次，目的是让你看清波动的影响。实际提交中要按所用方案保存全部实验记录。

| 组别 | 五次训练的验证损失 | 平均损失 | 单侧 p 值 |
| --- | --- | --- | --- |
| 较散 | 3.277、3.283、3.279、3.281、3.275 | 3.279 | 0.2593 |
| 收紧 | 3.2785、3.2800、3.2790、3.2795、3.2780 | 3.279 | 0.0237 |
| 更集中 | 3.27875、3.27950、3.27900、3.27925、3.27850 | 3.279 | 0.0024 |

可以用下面的小程序独立复算。它需要装有 SciPy 的 Python 环境。游戏在浏览器内用[五次时的解析公式](../src/content/paired.ts)计算，点选即可。

```python
from scipy.stats import ttest_1samp

for step in (0.002, 0.0005, 0.00025):
    losses = [3.279 + k * step for k in (-1, 2, 0, 1, -2)]
    result = ttest_1samp(losses, 3.28, alternative="less")
    print(round(result.pvalue, 4))
```
