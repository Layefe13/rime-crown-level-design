# 《霜冠秘苑》M1 机制靶场施工与回归任务书

**用途**　本任务书规定六工位靶场的设计目标与复测步骤。[蓝图说明](./m1-blueprint-architecture.md)与 [JSON](./m1-six-bay-layout-and-assertions.json) 描述预期行为。[原型测试记录](./m1-pie-test-record.md)单列已搭建的资产、历史 PIE 读数和待验证项。此次文档复核未运行 PIE。

## 1. 复测环境与资产范围

- 目标工程为 `RIMECROWN.uproject`（引擎关联 5.9），靶场为 `/Game/RimeCrown/Maps/Lvl_MechanicsGym`。另一个地图 `Lvl_RimeCrown_Whitebox` 用于建筑尺度与通行检查，验证记录见 [07 尺度记录](../07-ue5-whitebox/v14-scale-and-captures/v14-scale-record.md)。
- 运行前查看当前 `ue-mcp` 工具说明，确认桥接状态、编辑器连接、工程及地图。旧会话的连接信息仅供追溯。
- 保留 `/Game/ThirdPerson/` 原模板。靶场资产按 `/Game/RimeCrown/` 下的 `Input`、`Core`、`Actors`、`Maps` 分类。

## 2. 复测前检查

1. 先读取已有资产，核对父类、组件、输入映射和关卡实例标签。JSON 给出放样坐标与断言目标，实例名称、朝向和碰撞以复测版本为准。
2. 修改蓝图时，按当前工具提供的签名读取图和节点，先核对引脚再写入、编译与保存。说明书中的 S 表达式是伪代码。复测前记录编译结果与地图版本。
3. 分别记录玩家输入、显式目标或函数注入。直传目标可隔离结算，实际瞄准、遮挡、动画和寻路另行检查。

## 3. 机制目标与靶场简化

### 模块 A：3C 度量衡、禁跳与单枪双模经济（`BP_InquisitorCharacter` & `BP_RimeCrownGameMode`）
1. **`BP_InquisitorCharacter`**（沿用原报告的 `BP_ThirdPersonCharacter` 继承方案，复测时确认父类）：
   - **全局禁用自由跳跃**：移除/屏蔽跳跃输入，并添加可调用的测试验证函数 `TryPlayerJump()`（即使调用也不得产生跳跃离地，确保 `95 cm` 半高石栏杆能阻挡正面推进，另测斜角与台阶绕行）。
   - **胶囊体与蹲伏**：站立胶囊体 `HalfHeight = 88.0, Radius = 38.0`（总高 `176 cm`）；开启 `CharMoveComp` 的 `NavAgentProps.bCanCrouch = true`，`CrouchedHalfHeight = 58.0`（蹲高 `116 cm`，比 `120 cm` 冷床低 4 cm，视线遮挡需另测）。
   - **四档精确移速与声学半径变量**：
     - 常速探索 `WalkSpeed = 240.0`（`CurrentNoiseRadius = 450.0`）
     - 蹲伏静步 `CrouchSpeed = 140.0`（`CurrentNoiseRadius = 0.0`）
     - 肩射瞄准 `ADSSpeed = 130.0`（弹簧臂 `TargetArmLength`: `210.0 -> 115.0`，`SocketOffset`: `(0, 58, 68)`，`FollowCamera` `FieldOfView`: `80.0 -> 55.0`）
     - 高压应急冲刺 `SprintSpeed = 400.0`（`CurrentNoiseRadius = 1600.0`）
     - 提供显式 BlueprintCallable 函数：`SetStanceCrouch(bool bEnable)`、`SetADS(bool bEnable)`、`SetSprint(bool bEnable)`，并绑定 Enhanced Input（`LeftControl / C` 蹲伏、`LeftShift` 冲刺、`RightMouseButton` 瞄准、`LeftMouseButton` 实心弹、`Q` 下挂钷素火浪（中键为备选，绑定待核）、`E` 交互）。
   - **唯一武器【审判庭探员配枪】与靶场资源初值**：
     - 变量：`SlugAmmo`（Int，每例初始 `14`）、`PromethiumFuel`（Int，每例初始 `5`）、`bHasPromethiumNozzle`（Bool，默认 `false`，经工坊改装台升级为 `true`）、`InventorySlots`（Int，默认 `8`，拾取扩容件可升至 `10`）、`ColdExposure`（Float，`0..100`）。
     - 正式关卡开局 4 发、0 格，N12 可选扩容，N16 焊装后首次获得 2 格燃料。58 发、14 格是五阶段累计投放目标。靶场将两项升级并置，工坊仅解锁喷嘴。早期方案将火浪放在右键。靶场复测按原报告以右键瞄准、Q 发射火浪。
     - 函数 `FireSolidSlug(AActor* ExplicitTarget = nullptr, bool bAimAtKnee = false)`（若传入 `ExplicitTarget` 则直接对该目标结算以便确定性单元测试；若为空则从相机/角色向前执行 `3500 uu` 射线检测）：
       - `SlugAmmo <= 0` 时拒绝开火并返回 `false`。消耗 `1` 发 `SlugAmmo`：
       - 命中 `BP_BrittleIceLock`：1 发直接击碎冰晶卡笋（`ShatterLock()`）。
       - 命中 `BP_FrostChime`：触发防霜黄铜风铃响动（`RingChime()`），吸引 `1400 uu` 内修枝机仆假人前往修剪 `9.0s`。
       - 命中 `BP_TestFrostEnemy`（支持 `bAimAtKnee` 参数或命中高度 `< 65 cm` 判定膝盖）：
         - 若 `bAimAtKnee == true`：无视胸甲，打出 **`1.5s` 跪地踉跄**（`bIsStaggered = true`）！
         - 若 `FrostArmorLayers > 0` 且未命中膝盖：**实弹跳弹减伤**（普通假人 `CoreHP` 不变，记录 `RicochetCount + 1`）！
         - 若普通单核假人 `FrostArmorLayers == 0`：命中裸露血肉花核触发 **`4.0x` 暴击秒杀**（`CoreHP = 0, bIsDead = true`）！
     - 函数 `FirePromethiumWave()`：
       - 必须满足 `bHasPromethiumNozzle == true` 且 `PromethiumFuel >= 1`。消耗 `1` 格 `PromethiumFuel`，对前方 `450 cm`（`4.5 m`）扇区内的 `BP_TestFrostEnemy` 施加高温热浪：**每次剥离 `1` 层 `FrostArmorLayers`**（1 层普通冻尸/机仆直接破甲归零；3 层重甲的防洪机甲假人单发仅从 `3 -> 2`，只比较单次燃料成本）。
     - 函数 `InteractNearest()`：检索 `220 uu` 内最近的交互物（工坊改装台、蒸汽阀、防爆闸、气闸、翻越窗、三重联锁台、扩容包）并执行交互。

### 模块 B：宏观“冰与热”状态机与【三重恒温防疫机械联锁】（`BP_WorldHeatManager`）
- 变量：
  - `bBoilerIgnited`（Bool，默认 `false`）
  - `SteamPressureBar`（Float，默认 `0.0`，点火后升至 `10.0`）
  - `bInterlock1_WestAstrolabe`、`bInterlock2_EastBoiler`、`bInterlock3_SubSanctuary`（3 个 Bool，沿用 JSON 字段。I 对应 N13 星盘，II 对应 N20 点火，III 对应西门殿 1F 的 N04 三级防疫净空总阀）
  - `bMasterBlastGateUnlocked`（当且仅当三个联锁全为 `true` 时变为 `true`）
- 函数：
  - `IgniteBoiler(float PressureBar = 10.0)`：当 `PressureBar == 10.0`（靶场仅检查总压，正式流程另需拔风和 `6 / 3 / 1 Bar` 分路配平）时，置 `bBoilerIgnited = true`、`bInterlock2_EastBoiler = true`，遍历场景中所有 `BP_ThermalPurgeVent` 将其切换为高压就绪态（`bPressurized = true`），并唤醒处于低温静滞（`bDormantFrozen == true`）的 `BP_TestFrostEnemy`！
  - `SetInterlockState(int32 InterlockIndex, bool bUnlocked)`：更新对应联锁并自动重算 `bMasterBlastGateUnlocked`。

### 模块 C：六大核心关卡交互与建筑武器积木
1. **`BP_ThinIceZone`（蓝色薄冰声学陷阱带，`400 × 300 × 20 cm`）**：
   - 角色在区域内移动或调用 `EvaluateFootstepOnIce(BP_InquisitorCharacter* Player)` 时：
     - 靶场草案沿用阶段一的速度阈值。若 `bIsCrouched == true` 或水平速度 `<= 160 cm/s`：**静音安全通过**（`bIceCracked = false`，`LastEmittedNoiseRadius = 0.0`）。
     - 该判据允许直立 ADS（`130 cm/s`）静音，与仅蹲行静音的体验目标存在差异。M1-05 仅比较蹲行 140 和直立 240，ADS、阈值两侧及 1800–2200 uu 听觉边界待测。
     - 若玩家直立行走或冲刺（`!bIsCrouched` 且速度 `> 160 cm/s`）：**薄冰爆裂**（`bIceCracked = true`，`LastEmittedNoiseRadius = 1800.0`，调用 `ReportNoiseEvent` 并通知 `2200 uu` 内的盲眼霜棘行者假人直线冲锋至爆裂点！）。
2. **`BP_BrittleIceLock`（1 HP 脆弱环境冰晶笋卡笋）**：
   - `bIsShattered`（默认 `false`）；被 `FireSolidSlug` 命中 `1` 发即 `bIsShattered = true`，隐藏冰晶网格并解锁关联机关/补给箱。
3. **`BP_ColdFrameCover` & `BP_FrostChime`（霍夫堡橘园潜行套件）**：
   - `BP_ColdFrameCover`：底座高 `120 cm`（遮蔽 `116 cm` 蹲姿玩家），顶部带 `45°` 斜掀反光板（顶高 `165 cm`）。
   - `BP_FrostChime`：被实弹命中或测试触发 `RingChime()` 时，令 `1400 uu` 内的修枝机仆假人进入 `bIsPruningChime = true`（持续 `9.0s` 锁定风铃坐标）。
4. **`BP_ThermalPurgeVent`（建筑高压蒸汽泄压阀，扇面 `500 uu × 60°`）**：
   - 未通暖（`!bPressurized`）时拉阀：返回失败提示（`0 Bar`，不破甲）。
   - 锅炉点火通暖（`bPressurized == true`）后拉阀 `TriggerSteamPurge()`：**消耗 `0` 格钷素燃料**，瞬间将 `500 uu × 60°` 扇面内所有 `BP_TestFrostEnemy` 的 `FrostArmorLayers` **直接清零（含 3 层防洪机甲重甲！）**并打出硬直，进入 `15.0s` 冷却。
5. **`BP_BlastBulkhead`（东翼手动重型防爆隔舱断头闸，门洞 `220 × 280 cm`）**：
   - 调用 `PullBulkheadLever()`：`0.6s` 预警后重闸落下（`bIsClosed = true`），对门框下方压击盒内的 `BP_TestFrostEnemy` **零燃料直接砸碎全部霜甲（`FrostArmorLayers = 0`）并击倒**，物理封门 `12.0s` 后配重回升！
6. **`BP_DecontamAirlock` & `BP_VaultWindow95cm` & `BP_WorkbenchNozzle`**：
   - `BP_DecontamAirlock`：触发后开启 `3.5s` 白雾消杀状态（`bWhiteMistActive = true`，双门闭锁，`3.5s` 后开启对侧门）。
   - `BP_VaultWindow95cm`：窗台高 `95 cm`、窗洞 `130 × 135 cm`；`ExecuteVault(Player)` 将玩家平滑翻越至窗台另一侧（无需自由跳跃）。
   - `BP_WorkbenchNozzle`：东岸工坊焊装台，交互后将玩家 `bHasPromethiumNozzle` 置为 `true`，另配一个 `BP_InventoryPouchUpgrade`（交互后 `InventorySlots` 从 `8 -> 10`）。

### 模块 D：多态测试敌人假人（`BP_TestFrostEnemy`）
一个高度可配置的测试假人 Actor/Character（用不同颜色的静态网格体区分胸甲冰层与暗红花核），通过实例可编辑变量模拟核心怪物机制：
- `EnemyArchetype`（String/Int：`0=StandardHusk`, `1=ArboristServitor`, `2=BlindThornWalker`, `3=CaissonIceBreaker_3Layer`）
- `FrostArmorLayers`（默认 `1`，防洪机甲设为 `3`；`>0` 时外层蓝色冰甲可见，`==0` 时冰甲隐藏暴露红色花核）
- `CoreHP`（默认 `100.0`）、`bIsStaggered`、`bIsDead`、`bDormantFrozen`
- **修枝机仆“雕塑静滞盲视”判定函数** `CanArboristDetectPlayer(BP_InquisitorCharacter* Player)`：
  - 若 `bIsPruningChime == true`：返回 `false`（正忙于修剪风铃架）。
  - 若距离 `> 220.0`（`2.2m`）且玩家当前速度 `< 10.0 cm/s`：**返回 `false`（雕塑静滞盲视生效！）**；若玩家移动速度 `>= 10.0 cm/s` 或贴脸 `<= 220.0`：返回 `true`！
- **盲眼行者听觉冲锋函数** `OnHeardNoise(FVector NoiseLocation, float LoudnessRadius)`：
  - 仅在 `EnemyArchetype == 2` 且距离 `<= 2200.0` 时，记录 `bChargedToNoise = true` 并将假人移动/转向 `NoiseLocation`。

---

## 4. 靶场关卡 `/Game/RimeCrown/Maps/Lvl_MechanicsGym` 空间排布
核对现有靶场 `/Game/RimeCrown/Maps/Lvl_MechanicsGym`（配置天光、平行光、地板网格、NavMesh 与 `BP_RimeCrownGameMode`），沿 X/Y 轴清晰排布 **6 个带 `TextRenderActor` 3D 标题牌的机制测试工位（Test Bays）**：
- **Bay 1（3C & 尺度模数工位）**：`PlayerStart`、`95 cm` 不可跳越栏杆对比 `BP_VaultWindow95cm`、`120 cm` `BP_ColdFrameCover` 半高潜行冷床、`130×240 cm` 安全屋单门 vs `220×280 cm` 双门尺度框。
- **Bay 2（单枪双模与破甲经济工位）**：`BP_WorkbenchNozzle`、`BP_InventoryPouchUpgrade`（`8->10`）、1 层霜甲假人（测跳弹/膝盖踉跄/火浪破甲/4x 花核秒杀）、3 层防洪机甲假人（测单发火浪仅融 1 层）。
- **Bay 3（薄冰声学与脆弱冰笋工位）**：`BP_ThinIceZone` + 旁侧 `2200 uu` 内的 `BlindThornWalker` 假人 + `BP_BrittleIceLock`。
- **Bay 4（修枝机仆静滞盲视与铜铃诱敌工位）**：`ArboristServitor` 假人 + `BP_FrostChime` + `BP_ColdFrameCover`。
- **Bay 5（锅炉点火、高压蒸汽零燃料破重甲与三重联锁工位）**：`BP_WorldHeatManager`、`BP_ThermalPurgeVent` + 3 层防洪机甲假人 + 低温静滞冻尸假人 + 三重联锁总闸门。
- **Bay 6（东翼防爆断头闸与白雾消杀气闸工位）**：`BP_BlastBulkhead`（门框下放置 1 层甲普通假人）+ `BP_DecontamAirlock`。

---

## 5. 自动化 PIE 复测交付

1. 在靶场逐例重启，按 JSON 的 `M1-01` 至 `M1-10` 解析目标并记录初始库存、前置条件、操作、游戏时间、预期与实际值。每项断言都应能定位到对应步骤。缺字段、超时或未能运行要单列。
2. 优先复查薄冰 ADS、风铃距离与恢复、无压拒发和通暖冷却、落闸与气闸时序、联锁撤销与门碰撞。M1-08、09 独立开局各 5 格，分别比较操作前后燃料差。N23 沉箱排污柱使用独立的 400 uu 半径、4.5 秒与三核规则，另立关卡用例。
3. 保存版本、会话标识、编译与运行日志、逐步断言结果及关键操作前后截图，再结束测试会话。新结果与历史记录分开列示。白盒通行、正式 AI、整关资源与 50 分钟流程另行验收。
