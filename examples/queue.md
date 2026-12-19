# When a green test hides the wrong rule

[English](#one-job-two-decisions)　·　[中文](#一个任务两个判断)　·　[Back to Sidelight](../README.md)

## One job, two decisions

A queue and a dashboard both report whether a job is ready. The business rule says “every prerequisite has finished”. A new version of the dashboard checks “the job has no prerequisites”. Both return true for a job with an empty list. That passing test hides the mistake.

**First pair.** Hold the queued job, its single prerequisite A and an available worker fixed. Change only whether A has finished.

| A finished? | Queue | New dashboard |
| --- | --- | --- |
| No | Waiting | Waiting |
| Yes | Ready | Waiting |

The shortcut ignores completion. Have the dashboard reuse the queue’s decision. Now a second question appears. What should happen when no worker is free?

**Second pair.** Keep A finished and change only the number of free workers. A job can be ready before anyone is free to take it.

| Workers free | Ready? | Dispatch now? |
| --- | --- | --- |
| 0 | Yes | No |
| 1 | Yes | Yes |

Here the important observation is what stays the same. Both rows must still say ready. A test that checks only dispatch could miss a broken dashboard.

## 一个任务，两个判断

一个有依赖的任务，即使依赖做完了，依赖列表也不会消失。用没有依赖的任务做测试，错误写法也会通过。

第一组只改变依赖 A 的完成状态。完成前，两边都显示等待。完成后，队列显示就绪，面板却还在等待。让面板复用队列的判断，可以消除这处分歧。

第二组让 A 保持完成，只改变空闲工位的数量。从零个变成一个，派发结果应该改变，任务的就绪状态却必须保持不变。只测“派发了吗”，就可能漏掉面板的问题。

[Reproduce the synthetic example in Keeper · 查看可复现样例](https://github.com/PhunsukhWangdu/keeper/blob/main/fixtures/k01.py)
