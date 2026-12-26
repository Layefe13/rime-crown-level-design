# 机制实机复核｜《霜冠秘苑》M1

**结论**　06 可确认机制靶场已搭建，留有 10 项历史 PIE 测试记录。现有资料不足以判定当前版本的 50 组预期断言全部通过，也不能将靶场结果扩展到 v14 建筑白盒或 50 分钟完整关卡。本次为静态复核，未运行 UE 编译、PIE 或整关测试。

**任务所需信息**　现有材料足以完成本次核查整理。无阻碍，无需用户补充输入或作出决策。下列“待验证”均为对作品集证据范围的说明。

## 逐文件复核

| 06 文件 | 发现与证据 | 处理 | 待验证范围 |
| --- | --- | --- | --- |
| [Codex_M1_机制靶场施工与测试任务书.md](../prototype/06-mechanics/m1-gym-build-and-regression.md) | 将编辑器在线、接口版本和构建效率写成常量，混用背包库存与全关总投放。与 01、02 及 04 阶段二、三对照。 | 改为复测前检查。区分靶场 14 发/5 格与正式开局 4 发/0 格，注明扩容、焊装、输入和配平的简化。 | 当前输入绑定、实际射线、速度阈值、门窗碰撞及分路点火。 |
| [UE5_M1_蓝图架构与机制设计说明书.md](../prototype/06-mechanics/m1-blueprint-architecture.md) | 原称纯离线方案，称三组均用三层甲，写作 `IMC_Gym`、地下联锁及 N14 落闸。JSON 的 `Enemy_UnderBulkhead` 为一层甲，02、04 将总阀置于 N04。 | 分开逻辑草稿与工程资产，统一 `IMC_RimeCrown`。区分 N14 消杀、N17 与 N21 隔舱闸、N23 沉箱与 N04 联锁 III。 | 伪代码与实际蓝图映射、跨区域流程、AI 与完整收支。 |
| [Gym_6Bays_Layout_and_Assertions.json](../prototype/06-mechanics/m1-six-bay-layout-and-assertions.json) | 6 个工位、30 个放样对象、10 个用例、50 组预期属性。独立开局和若干步骤与旧报告不同。 | 只细化 10 个用例名称，保留 ID、坐标、调用顺序、参数和断言原值。 | 与实际驱动的字段绑定及逐步运行结果。 |
| [UE5_RIMECROWN_机制实机测试报告.md](../prototype/06-mechanics/m1-pie-test-record.md) | 原表将 10 项均标为通过，并列编译和会话零报错。06 未随附逐步日志，截图也无断言面板。 | 保留各项原读数与历史结论，新增同编号用例差异、资产存在范围及截图说明。 | 当前编译、独立会话回归、操作路径、恢复时序和实际碰撞。 |
| [01_Gym_6Bays_Overview_PIE.png](../prototype/06-mechanics/screenshots/01_Gym_6Bays_Overview_PIE.png) | 图中能读到 Bay 01–05 标题，右端被裁切。 | 保留原图，在报告注明与图 03 对读。 | 不据此确认逐个对象坐标或运行状态。 |
| [02_Bay2_PromethiumArmorStrip_ExposedCore_PIE.png](../prototype/06-mechanics/screenshots/02_Bay2_PromethiumArmorStrip_ExposedCore_PIE.png) | Bay 02 左侧有发光核心，右侧有外壳，未显示数值。 | 保留原图，图注仅描述外观。 | 甲层变化、燃料消耗及击杀倍率均需运行读数。 |
| [03_Bay5_Bay6_BoilerSteam_Bulkhead_MasterGate_PIE.png](../prototype/06-mechanics/screenshots/03_Bay5_Bay6_BoilerSteam_Bulkhead_MasterGate_PIE.png) | 可辨 Bay 05、06 标题，画面有门板和假人。 | 保留原图，去掉由单帧推定完整触发过程的图注。 | 压力、落闸、气闸、联锁与通行顺序。 |
| [04_Estate_MinimalWhitebox_Aerial.png](../prototype/06-mechanics/screenshots/04_Estate_MinimalWhitebox_Aerial.png) | 岛体、主塔与桥的简化模型，和 07 v14 鸟瞰的细节不同。 | 保留原图，列为独立体量参考。 | 无图内版本标识，不据此量取 v14 尺度。 |
| [05_Estate_MinimalWhitebox_SE_BoilerAndCaisson.png](../prototype/06-mechanics/screenshots/05_Estate_MinimalWhitebox_SE_BoilerAndCaisson.png) | 近景有圆筒体与斜向构件，未见机关操作或水下战斗。 | 保留原图，作为体量局部链接。 | 不据文件名推断锅炉、沉箱玩法已接入。 |

## 交叉核对依据

- **01 核心概念与 02 宏观拓扑**　对照 Step 1 第四至六节和 Step 2 节点表、B08、B12、B16 及资源总表。联锁依次来自 N13、N20、N04，汇入 N02 北总闸。58 发、14 格为投放目标。02 心流与资源曲线是设计曲线，无法替代拾取记录。
- **04 五阶段细化**　S1-03 的薄冰教学、S2-03 的铜铃与 N12 扩容、S3-03 的 N16 焊装及 S3-P1 的三路定压各有独立前提。S4-03 西翼 6 Bar 支路、S4-04 沉箱 1 Bar 支路和 S4-06 的 N04 焚藤分别验证。阶段五的防卫战与穹顶阵列均超出靶场。五阶段投放目标相加为 9+5+14+18+12=58 发和 0+0+5+5+4=14 格。
- **05 度量衡说明与图 00**　站立半高 88、半径 38、蹲伏半高 58 cm。蹲行 140 与肩射 130 cm/s 分属不同姿态。阶段一速度阈值草案允许直立肩射静音，M1-05 的两档样本无法判明这条边界。初审时 01 与 04 部分段落写作右键火浪。05 的施工顺序已与靶场报告统一为右键 ADS、Q 火浪。扇面阀的 500 uu × 60° 与沉箱柱半径 400 uu、4.5 秒暴露分开核算。
- **07 建筑白盒**　[尺度记录](../prototype/07-ue5-whitebox/v14-scale-and-captures/v14-scale-record.md)与[全岛鸟瞰](../prototype/07-ue5-whitebox/v14-scale-and-captures/01-island-aerial.png)对应 `Lvl_RimeCrown_Whitebox`。原文记载两段实走合计约 119 m，另有 12 条路线、3,178 点胶囊采样。锅炉、斜管和水下沉箱只搭建了体量。这些记录与 `Lvl_MechanicsGym` 单独计列。

## 核验记录

1. 只读核对原报告所指本地 `RIMECROWN.uproject` 的 `EngineAssociation` 为 5.9。`Content/RimeCrown/` 下可见两张对应地图、Core 4 个蓝图、Actors 11 个蓝图、1 个输入映射和 6 个输入动作。文件名不能证明逻辑、编译或输入绑定正确。
2. 逐项对照历史读数。M1-01 的输入和推进时间、M1-07 的近距点位、M1-08 的 6 Bar 失败步骤、M1-08/09 的 3 格旧读数与 5 格独立预期、M1-10 的联锁顺序和撤销覆盖均有差别。无法由旧记录推断同一版本完整执行了 JSON。
3. 静态检查通过，覆盖 JSON 语法、工位与标签引用、断言步号、改动前后非名称字段、历史读数保留及本文和 06 的 27 处相对链接。未修改截图、外部 UE 工程或 01、02、04、05、07。
