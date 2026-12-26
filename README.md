# 《霜冠秘苑》资料导航

本目录同时保存关卡设计方案、机制靶场记录、建筑白盒和历史版本。阅读时先区分**设计目标**、**可交互原型**、**建筑体量白盒**与**参考资料**；它们的完成状态不同。

目录按用途分为 `design/`（当前策划与 v14 轴测）、`prototype/`（UE5 机制与建筑白盒）、`references/`（外部参考）、`archive/`（旧版模型）及 `reviews/`（本次复核记录）。路径统一使用小写英文和连字符，版本号保留在历史目录名中。[重命名前后路径对照](./reviews/rename-map.csv) 可用于查找旧文件。

## 推荐阅读顺序

1. [核心支柱与玩法机制](./design/01-concept/core-pillars-and-mechanics.md)：项目定位、核心循环和机制边界。
2. [宏观拓扑与 50 分钟节拍](./design/02-flow/topology-and-50min-flow.md)：五区路线、节拍与资源投放目标；同目录附拓扑和曲线图。
3. [庄园建筑与五区空间方案](./design/03-architecture/five-zone-architecture-plan.md)：当前建筑方案说明。当前轴测形体见 [存档 v14 模型](./design/03-architecture/axono-v14/model.html)；03 目录中的 [旧轴测](./design/03-architecture/early-estate-web-model.html) 是早期概念稿。
4. [五阶段房间、谜题与遭遇](./design/04-stages/)：从开场外环到终局的逐阶段设计。
5. [UE5 度量衡与分层平面](./design/05-metrics-and-plans/ue5-scale-and-layered-plans.md)：尺度约束及三张分层平面图。
6. [M1 机制靶场与测试记录](./prototype/06-mechanics/m1-pie-test-record.md)：已记录的靶场测试、测试范围和证据边界；[设计说明](./prototype/06-mechanics/m1-blueprint-architecture.md)与[回归任务书](./prototype/06-mechanics/m1-gym-build-and-regression.md)提供实现和复测口径。
7. [v14 建筑白盒尺度记录](./prototype/07-ue5-whitebox/v14-scale-and-captures/v14-scale-record.md)：建筑体量与角色尺度证据；同目录另有 [人树建筑尺度推演](./prototype/07-ue5-whitebox/human-tree-building-scale.html)。

## 其他资料

- [参考资料拆解](./references/)：外部作品与理论参考，不代表本项目已实现内容。其中 `re9-care-center-level-analysis.mp4` 是解析文本所依据的下载视频，保留在本机但已从 Git 排除；文本由 Gemini 观看后生成，属于参考拆解。
- [建筑参考图鉴](./design/03-architecture/game-and-architecture-reference-atlas.md)：设计参考和图片来源索引。
- [存档](./archive/)：v4 至 v13 的建筑轴测迭代及三个更早的模型包。现版 v14 轴测已放入建筑方案目录。查阅当前空间方案请以 03 说明和 07 v14 记录为准，不直接沿用旧版描述。

## 复核记录

本次核查先看 [复核总览](./reviews/overview.md)，再按需查看其中链接的三份分项记录。这些记录用于追踪修订依据，不属于建议对外展示的作品集正文。
