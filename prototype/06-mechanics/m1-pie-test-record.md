# 《霜冠秘苑》M1 机制靶场与 PIE 测试记录

**复核结论**　六工位靶场已有地图、蓝图资产和截图。原报告记载 10 项 PIE 用例通过，涵盖移动、武器、声学和建筑机关。06 未附逐步运行日志，部分步骤也与现有 JSON 不同。本次只核对文档、截图与工程文件清单，未启动 PIE，无法据此确认当前版本通过率。

| 状态 | 证据与适用范围 |
| --- | --- |
| 设计目标 | [施工任务书](./m1-gym-build-and-regression.md)、[蓝图说明](./m1-blueprint-architecture.md)及 [JSON](./m1-six-bay-layout-and-assertions.json)规定布局、假人逻辑和预期断言。 |
| 已搭建 | 本地工程可见 `Lvl_MechanicsGym.umap`、15 个相关蓝图资产及 7 个输入资产。截图 01–03 显示工位和占位模型。 |
| 已测试（据原报告） | 下表保留 M1-01 至 M1-10 的原始读数。原报告列 UE 5.9、`ue-mcp` v1.4.16、各蓝图编译 0 Error，PIE 诊断 `error_count=0`、`warning_count=0`、`unique_issues=0`。原始日志未随报告归档。 |
| 待验证 | 当前版本编译、逐步断言、完整玩家输入、正式敌人 AI、跨区联锁与整关资源。建筑白盒的通行检查另见 [07 尺度记录](../07-ue5-whitebox/v14-scale-and-captures/v14-scale-record.md)。 |

## 1. 已搭建的工程资产

原报告引用的 `RIMECROWN.uproject` 引擎关联为 5.9。以下按 `/Game/RimeCrown/` 列出可在 `Content/RimeCrown/` 核到的文件名。仅核对文件存在，未读取蓝图图表、父类、输入绑定或当前编译状态。

| 目录 | 资产 |
| --- | --- |
| Maps | `Lvl_MechanicsGym` 为机制靶场。`Lvl_RimeCrown_Whitebox` 为另一张建筑白盒地图。 |
| Input | `IMC_RimeCrown` 与 `IA_RC_` 前缀的 `ADS`、`Crouch`、`FireFlame`、`FireSlug`、`Interact`、`Sprint` |
| Core | `BP_InquisitorCharacter`、`BP_RimeCrownGameMode`、`BP_RimeCrownPlayerController`、`BP_WorldHeatManager` |
| Actors · 假人和潜行 | `BP_TestFrostEnemy`、`BP_ThinIceZone`、`BP_BrittleIceLock`、`BP_ColdFrameCover`、`BP_FrostChime` |
| Actors · 建筑机关 | `BP_ThermalPurgeVent`、`BP_BlastBulkhead`、`BP_DecontamAirlock` |
| Actors · 翻越和升级 | `BP_VaultWindow95cm`、`BP_WorkbenchNozzle`、`BP_InventoryPouchUpgrade` |

原报告记载左键实弹、右键 ADS、Q 火浪、Ctrl/C 蹲伏、Shift 冲刺、E 交互。复测时应在当前输入映射中确认，尤其要区分早期设计中的右键火浪与靶场操作。

## 2. 十项历史 PIE 记录与复测差异

原表将下列各项均标为通过。表中“原报告读数”保留当时的返回值与描述，最后一列指出现有断言与该次记录的差别。相同编号不能证明执行了完全相同的步骤。

| 用例与工位 | 原报告操作摘要 | 原报告读数 | 对照 JSON 与待验证项 |
| --- | --- | --- | --- |
| **M1-01** · Bay 1 禁跳与翻窗 | 注入 `IA_Jump`，向 X = −200 cm 的栏杆推进 2.2 秒，再交互翻窗 | 胶囊体被精准阻挡在 `X=-258.10 cm, Z=90.15 cm`（`Jumped=False`）；翻窗后抵达 `X=-20.0 cm` | JSON 调用 `TryPlayerJump`，推进 2 秒。原表为输入注入、2.2 秒。还需连续轨迹与落点碰撞。 |
| **M1-02** · Bay 1 移动与肩射 | 切换常速、蹲伏、ADS、冲刺，检查 120 cm 冷床遮蔽 | `drive_pawn` 实测常速 `240.0 cm/s`、蹲速 `140.0 cm/s`；`CapsuleHalfHeight=58.0`（遮蔽 `True`，站立 `False`）；ADS `115.0 / FOV 55.0 / 130.0 cm/s`；冲刺 `400.0 cm/s`（噪声 `1600 uu`） | JSON 只断言组件参数与姿态恢复。冷床遮蔽、实际位移和镜头防穿需独立记录。 |
| **M1-03** · Bay 2 胸甲与膝击 | 向一层甲假人传入 `bAimAtKnee=false` 和 `true` 各射一发 | 胸甲返回 `"Ricochet_ArmorBlocked"`（`CoreHP=100`）；膝击返回 `"KneeStagger_1.5s"`（`bIsStaggered=True`，弹药 `14→12`） | 显式传参测试结算。JSON 另在 1.7 秒检查恢复，真实瞄准与恢复时间待核。 |
| **M1-04** · Bay 2 改装、扩容与融甲 | 改装前试射，焊装并扩容，融一层甲后射核，再对三层甲喷一次 | 未改装 `WaveFired=False`（油 `5`）；改装后 `bHasPromethiumNozzle=True`、`InventorySlots=10`；1 层冻尸破甲后 1 发实弹 `"CoreCrit4x_Killed"`；3 层机甲 `FrostArmorLayers: 3→2`（剩余油 `3`） | 按普通单核假人结算。缺少 JSON 的末态 13 发、倍率字段及完整前后读数，不能外推至多核敌人。 |
| **M1-05** · Bay 3 薄冰声学 | 距行者约 1400 cm，分别蹲行与直立通过 | 蹲行 `DidCrack=False, bChargedToNoise=False`；直立 `DidCrack=True, LastEmittedNoiseRadius=1800`，盲眼行者 `bChargedToNoise=True` 直线扑达冰面 | 仅比较蹲行 140 和直立 240。未覆盖直立 ADS 130、听觉边界及冲锋路径。 |
| **M1-06** · Bay 3 冰笋碎锁 | 实心弹射击冰晶卡笋一次 | 返回 `"ShatteredBrittleIceLock"`，`bIsShattered=True`，仅耗 `1 发` 实弹 | JSON 还要求 `bUnlocked=true`、余弹 13。关联物是否放行待测。 |
| **M1-07** · Bay 4 机仆与风铃 | 300 cm 静止与移动、170 cm 静止，再射响距机仆 900 cm 的铃 | `300cm` 静止 `Detected=False`、移动 `True`；`170cm` 静止 `True`；射响风铃 `"RangFrostChime"` 后移动亦 `Detected=False` | JSON 静止近点为 200 cm，旧表为 170 cm，另含移动。9.3 秒采样与 1400 uu 边界待核。 |
| **M1-08** · Bay 5 锅炉与泄压 | 无压拉阀，分别传入 6、10 Bar，通暖后再拉阀 | 未点火 `PurgeSucceeded=False`；`6 Bar` `Ignited=False`；`10 Bar` `Ignited=True`，静滞冻尸 `bDormantFrozen: True→False`；拉阀 `FrostArmorLayers: 3→0`，玩家燃料保持 `3`（**0 消耗**） | JSON 从无压直接测 10 Bar，无 6 Bar 失败步骤。独立开局预期余 5 格，15.3 秒冷却采样待核。 |
| **M1-09** · Bay 6 落闸与消杀 | 触发隔舱闸压击与消杀气闸 | `CrushedCount=1`，重闸落位，`Enemy_UnderBulkhead.FrostArmorLayers: 1→0`，燃料保持 `3`（**0 消耗**）；气闸 `Started=True → Finished=True (bExitUnlocked=True)` | 门下为一层甲。JSON 独立开局预期余 5 格。0.6 秒落闸、12 秒复位和 3.5 秒双门互锁缺逐时读数。 |
| **M1-10** · Bay 5 三重联锁 | 已有 II，依次置 I 和 III 为真 | 合闸联锁 I 时 `MasterGateUnlocked=False`；合闸联锁 III 后 **`MasterGateUnlocked=True`**，总防爆闸门网格体隐藏放行 | JSON 顺序为 I → II → III → 撤销 I，并检查阻挡。原表从 II 已通开始，只记开门方向。 |

### 读数的适用范围

- **燃料**　M1-08 和 09 的旧记录均写作 3 格不变。JSON 每例 `freshPIE`，预期各为 5 格。两者都指向机关不扣燃料的设计，但旧会话是否沿用 M1-04 余量无法确认。复测应在每次操作前后各读一次库存。正式关卡起始 4 发、0 格，58 发和 14 格是全关计划投放量。
- **锅炉与沉箱**　M1-08 直接检查总压，正式 N20 还要拔风并分别配平 6/3/1 Bar。N05 的 6 Bar 是西送支路压力。Bay 5 测的是普通扇面阀对三层假人的效果。N23 沉箱另有 1 Bar 支路、三座排污柱、400 uu 半径、4.5 秒暴露和三颗花核。
- **流程与建筑**　联锁 I、II、III 分别对应 N13 星盘、N20 点火、西门殿 1F 的 N04 净空总阀，共同控制 N02 北总闸。状态注入无法覆盖实走取令、焚藤、过门和存档恢复。07 记录的分段行走与净空采样仅适用于建筑白盒，锅炉、斜管与水下沉箱仍是建筑体量。

## 3. 图像证据

**工位概览**　画面可辨 Bay 01–05 标题、薄冰色块和假人。右侧第六工位被裁切，见第三张图。

![靶场工位概览](./screenshots/01_Gym_6Bays_Overview_PIE.png)

**Bay 02**　左侧可见发光核心，右侧可见包覆体。单帧没有甲层和燃料读数。

![Bay 02 两种假人外观](./screenshots/02_Bay2_PromethiumArmorStrip_ExposedCore_PIE.png)

**Bay 05–06**　可见两处标题、门板与假人。无法仅凭此图确认压力、落闸顺序、联锁通行或燃料差。

![Bay 05 与 Bay 06 的门板和假人](./screenshots/03_Bay5_Bay6_BoilerSteam_Bulkhead_MasterGate_PIE.png)

**另存的建筑体量图**　[04 鸟瞰](./screenshots/04_Estate_MinimalWhitebox_Aerial.png)和[05 局部](./screenshots/05_Estate_MinimalWhitebox_SE_BoilerAndCaisson.png)仅用于对照简化体块。图片未标注地图版本，不能作为 07 v14 尺度或机关运行证据。
