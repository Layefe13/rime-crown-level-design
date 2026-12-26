# 霜冠秘苑 RIMECROWN ｜M1 蓝图架构与机制设计说明书

**关卡设计问题**　借用建筑能节省多少燃料？Bay 2 用三层甲假人测一次火浪的成本，Bay 5 用同类假人测通暖后的扇面泄压。Bay 6 的门下目标只有一层甲，单独观察压击时机。比较时记录初始甲层、剩余甲层、燃料差与可行动时间，三组的敌人和触发条件应分列。

**文档边界**　本文和[坐标与 PIE 断言](./m1-six-bay-layout-and-assertions.json)定义复测目标。S 表达式是逻辑草稿，不能直接提交 `epic_write`。靶场已有地图与蓝图资产，文件清单和历史测试读数见[机制实机测试报告](./m1-pie-test-record.md)。本文不代表当前蓝图导出或新一轮运行结果。

## 01 ｜模块边界与数据所有权

资产根为 `/Game/RimeCrown/`。前四项归 Core，其余归 Actors，输入放 Input，地图放 Maps。原报告记载角色继承 `BP_ThirdPersonCharacter`，复测时核对父类与覆盖项，保留 ThirdPerson 原模板。假人采用脚底原点 Actor，攻击经目标函数改变甲与血量。

|蓝图|持有的状态与职责|边界或失败行为|
|---|---|---|
|BP_RimeCrownGameMode|指定默认角色和靶场起始配置|每次 PIE 重建，正式关不继承库存|
|BP_InquisitorCharacter|胶囊、输入、镜头、配枪、背包与最近交互|空仓或未装喷嘴不扣款|
|BP_WorldHeatManager|唯一锅炉、三路开关、总闸碰撞|只在三路全真时放行|
|BP_RimeCrownPlayerController|注入靶场输入映射|复测时检查优先级与重复绑定|
|BP_TestFrostEnemy|四类假人的甲、核、感知和动作计时|死亡终止移动与感知|
|BP_ThinIceZone|采样水平速度、发声并通知行者|裂冰按一次进入触发|
|BP_BrittleIceLock|单发解锁并通知关联物|重复命中不重复发奖|
|BP_ColdFrameCover|遮蔽碰撞与反光斜盖|不直接改写 AI 视力|
|BP_FrostChime|通知范围内机仆并传递目标点|不消耗额外资源|
|BP_ThermalPurgeVent|压力许可、扇面筛选、冷却|无压与冷却中拒绝|
|BP_BlastBulkhead|预警、取样压击盒、封门和复位|只处理落闸瞬间在场者|
|BP_DecontamAirlock|白雾及两扇门互锁|消杀中拒绝重入|
|BP_VaultWindow95cm|校验落点并执行越窗轨迹|出口阻塞时保留原位|
|BP_WorkbenchNozzle|授予喷嘴权限|不补充燃料|
|BP_InventoryPouchUpgrade|一次性提供两格容量|固定到 10，禁止叠加|

### 输入与实例约定

`IMC_RimeCrown` 保留移动和观察，移除 Jump，JumpMaxCount 设 0，MaxStepHeight 设 45。Ctrl 或 C、右键、Shift 按下与释放调用对应姿态函数，取消也要释放。左键单发，Q 火浪，E 最近交互。按原报告采用右键 ADS，早期纸面稿的右键火浪和备选中键均不能据此认定为已绑定。角色开启可蹲，Movement 为 CharacterMovement，Boom 开相机碰撞并设 SocketOffset=(0,58,68)。站立半高 88，半径 38，蹲伏半高 58，蹲速 140。蹲姿净遮蔽仅 120−116=4 cm，斜盖不计入遮蔽。单门横向理论余量 130−76=54 cm，机仆宽 130 的边界需另测导航过滤。

JSON 的 id 是稳定标签，P 为当前受控角色。普通 Actor 坐标取地面中心，PlayerStart 用胶囊中心，标题用文字原点。Yaw 0 指 +X。Block 和 Frame 用基础网格组合，洞口尺寸取净空。Gate 是总控引用的门框与活动门板。地板顶面 Z=0，NavMesh 覆盖地板，配置天光和平行光。各区深 1400、宽 1000，以中心 Y±500 划线。Bay 3 的两端锚点相隔 1400，薄冰向外延伸 200，地板两端各扩 500 作缓冲。Cover4 沿 Y 深 80，沿 X 宽 160。所有距离取地面锚点间欧氏距离，交互取交互点到脚底。尺寸保留 95 等原值，10 cm 吸附仅用于放样。

## 02 ｜图逻辑源稿

下列 14 个 bp 块各对应一个资产，控制器的输入注入单独核查。defaults 定义初值，fn 为可调用函数，on 为事件，语句从左至右执行。set 按键值对赋值，require 失败立即返回 false，each 按类型和谓词遍历，after 用具名一次性计时器，重触发重置同名计时。动画与延时在事件图调度，函数只发起并返回。未指定的布尔量初始为 false。空间查询、碰撞、材质与插值为需绑定的操作。施工时先 author 全部类型与函数桩，按 epic_read、epic_docs 和 epic_schema 核对引用，再转换为原生图、逐个编译保存。

~~~lisp
(bp BP_RimeCrownGameMode
 (defaults DefaultPawnClass BP_InquisitorCharacter)
 (on Possess P (set P.SlugAmmo 14 P.PromethiumFuel 5 P.InventorySlots 8 P.bHasPromethiumNozzle false)))

(bp BP_InquisitorCharacter
 (defaults SlugAmmo 14 PromethiumFuel 5 InventorySlots 8 ColdExposure 0
  WalkSpeed 240 CrouchSpeed 140 ADSSpeed 130 SprintSpeed 400 CurrentNoiseRadius 450)
 (on BeginPlay (Refresh))
 (fn TryPlayerJump () (return false))
 (fn SetStanceCrouch (enable) (if enable (Crouch) (UnCrouch)))
 (on StartCrouch (Refresh))
 (on EndCrouch (Refresh))
 (fn SetADS (enable) (set ads enable) (Refresh))
 (fn SetSprint (enable) (set sprint enable) (Refresh))
 (fn Refresh ()
  (set Movement.MaxWalkSpeedCrouched CrouchSpeed
       Movement.MaxWalkSpeed (cond ads ADSSpeed sprint SprintSpeed WalkSpeed)
       CurrentNoiseRadius (cond bIsCrouched 0 ads 450 sprint 1600 450))
  (tween 0.25 Boom.TargetArmLength (if ads 115 210) FollowCamera.FieldOfView (if ads 55 80)))
 (fn FireSolidSlug (ExplicitTarget=null bAimAtKnee=false)
  (require (> SlugAmmo 0)) (dec SlugAmmo)
  (let hit (if ExplicitTarget (direct ExplicitTarget) (cameraTrace 3500)))
  (dispatch hit.actor
   (BP_BrittleIceLock (hit.actor.ShatterLock))
   (BP_FrostChime (hit.actor.RingChime))
   (BP_TestFrostEnemy (hit.actor.Slug (or bAimAtKnee (and (not ExplicitTarget) (< hit.heightAboveFeet 65))))))
  (return true))
 (fn FirePromethiumWave ()
  (require (and bHasPromethiumNozzle (> PromethiumFuel 0))) (dec PromethiumFuel)
  (each e BP_TestFrostEnemy (frontHalfDisc self e 450) (e.Melt 1)) (return true))
 (fn InteractNearest ()
  (let obj (nearestEnabledInteractable 220)) (require (valid obj)) (return (obj.Interact self))))

(bp BP_TestFrostEnemy
 (defaults EnemyArchetype 0 FrostArmorLayers 1 CoreHP 100 RicochetCount 0 LastDamageMultiplier 1)
 (on BeginPlay (show Armor (> FrostArmorLayers 0)))
 (fn Melt (n) (require (not bIsDead)) (set FrostArmorLayers (max 0 (- FrostArmorLayers n)))
  (show Armor (> FrostArmorLayers 0)))
 (fn Stagger (seconds) (set bIsStaggered true) (after Recover seconds (set bIsStaggered false)))
 (fn Slug (knee) (require (not bIsDead))
  (cond knee (Stagger 1.5) (> FrostArmorLayers 0) (inc RicochetCount)
   (do (set LastDamageMultiplier 4 CoreHP (max 0 (- CoreHP (* 25 4))) bIsDead (<= CoreHP 0))
       (when bIsDead (stopMotion) (disableTargetCollision)))))
 (fn CanArboristDetectPlayer (P)
  (return (and (= EnemyArchetype 1) (not (or bIsDead bDormantFrozen bIsPruningChime))
               (or (<= (distance P) 220) (>= (speedXY P) 10)))))
 (fn Prune (point) (require (= EnemyArchetype 1)) (set bIsPruningChime true)
  (approachAndFace point) (after Release 9 (stopMotion) (set bIsPruningChime false)))
 (fn OnHeardNoise (point loudness)
  (require (and (= EnemyArchetype 2) (<= (distance point) 2200) (not (or bIsDead bDormantFrozen))))
  (set bChargedToNoise true) (face point) (sweptStraightMove point 680)))

(bp BP_ThinIceZone
 (on Enter P (set bIceCracked false LastEmittedNoiseRadius 0))
 (on MovingInside P (unless bIceCracked (EvaluateFootstepOnIce P)))
 (fn EvaluateFootstepOnIce (P)
  (when bIceCracked (return true))
  (if (or P.bIsCrouched (<= (speedXY P) 160))
   (set bIceCracked false LastEmittedNoiseRadius 0)
   (do (set bIceCracked true LastEmittedNoiseRadius 1800)
       (ReportNoiseEvent P.feet 1 P 1800)
       (each e BP_TestFrostEnemy true (e.OnHeardNoise P.feet 1800))))))
(bp BP_BrittleIceLock
 (fn ShatterLock () (unless bIsShattered (set bIsShattered true bUnlocked true)
  (hideAndDisable Crystal) (broadcast Unlocked))))
(bp BP_ColdFrameCover (components (BlockBase 160 80 120) (Reflector 45 165)))
(bp BP_FrostChime
 (fn RingChime () (each e BP_TestFrostEnemy
  (and (<= (distance e) 1400) (not (or e.bIsDead e.bDormantFrozen))) (e.Prune self.feet))))

(bp BP_WorldHeatManager
 (defaults SteamPressureBar 0 bGateBlocking true)
 (on BeginPlay (Recompute))
 (fn Interact (P) (return (IgniteBoiler 10)))
 (fn IgniteBoiler (pressure=10) (require (= pressure 10))
  (set SteamPressureBar pressure bBoilerIgnited true) (SetInterlockState 2 true)
  (each v BP_ThermalPurgeVent true (set v.bPressurized true))
  (each e BP_TestFrostEnemy e.bDormantFrozen (set e.bDormantFrozen false)) (return true))
 (fn SetInterlockState (index value)
  (switch index (1 (set bInterlock1_WestAstrolabe value)) (2 (set bInterlock2_EastBoiler value))
                (3 (set bInterlock3_SubSanctuary value))) (Recompute))
 (fn Recompute ()
  (set bMasterBlastGateUnlocked (and bInterlock1_WestAstrolabe bInterlock2_EastBoiler bInterlock3_SubSanctuary))
  (blocking Gate.Panel (not bMasterBlastGateUnlocked)) (show Gate.Panel (not bMasterBlastGateUnlocked))
  (set bGateBlocking (isBlocking Gate.Panel))))
(bp BP_ThermalPurgeVent
 (fn Interact (P) (return (TriggerSteamPurge)))
 (fn TriggerSteamPurge () (require (and bPressurized (not bCoolingDown)))
  (set bCoolingDown true)
  (each e BP_TestFrostEnemy (and (sector self e 500 60) (not e.bIsDead))
   (e.Melt e.FrostArmorLayers) (e.Stagger 1.5))
  (after Ready 15 (set bCoolingDown false)) (return true)))
(bp BP_BlastBulkhead
 (fn Interact (P) (return (PullBulkheadLever)))
 (fn PullBulkheadLever () (require (not busy)) (set busy true) (alarm)
  (after Drop 0.6
   (each e BP_TestFrostEnemy (overlap CrushBox e)
    (e.Melt e.FrostArmorLayers) (set e.bKnockedDown true) (after Stand 1.5 (set e.bKnockedDown false)))
   (set bIsClosed true) (close Panel)
   (after Lift 12 (open Panel) (set busy false bIsClosed false))) (return true)))
(bp BP_DecontamAirlock
 (defaults bExitLocked true)
 (fn Interact (P) (require (not bWhiteMistActive))
  (set bWhiteMistActive true bEntryLocked true bExitLocked true) (close Entry Exit) (fog true)
  (after Clear 3.5 (fog false) (open Exit) (set bWhiteMistActive false bExitLocked false)) (return true)))
(bp BP_VaultWindow95cm
 (fn Interact (P) (return (ExecuteVault P)))
 (fn ExecuteVault (P) (require (and (inside Trigger P) (clearOppositeLanding P 120) (not busy)))
  (set busy true) (vaultTimeline P 0.85 120 58 100 (finish (restoreStance P) (set busy false))) (return true)))
(bp BP_WorkbenchNozzle (fn Interact (P) (set P.bHasPromethiumNozzle true) (return true)))
(bp BP_InventoryPouchUpgrade (fn Interact (P) (require (not used))
 (set used true P.InventorySlots 10) (hideAndDisable self) (return true)))
~~~

**设计补值与待测分歧**　火浪草稿取 450 cm 正前半圆，04 阶段三和 05 图鉴按锥形设计，实际夹角、多目标与遮挡待测。蒸汽阀按 500 uu × 60° 扇面。ADS 噪声暂沿用常速。薄冰草稿沿用阶段一“未蹲且速度大于 160 cm/s”判据，130 cm/s 直立 ADS 会静音，与仅蹲行静音的目标有差异。M1-05 未覆盖这一情形。声源半径 1800 与行者听觉上限 2200 应分测，草稿直接通知假人会绕开声源距离限制。

**靶场简化**　蒸汽硬直、闸下倒地暂取 1.5 秒。基础伤害 25 仅用于复现满血 100 的四倍击杀。翻窗先收至半高 58，脚底升至 100 后平移，顶部 216 低于窗顶 230，落至对侧 120 后恢复。气闸按单向一次通行设计。假人编号 0 至 3 依次为冻尸、机仆、行者、机甲，甲蓝核红。靶场总控 E 直接传入 10 Bar，联锁 I 和 III 由测试注入。`bInterlock3_SubSanctuary` 是原断言字段，映射到西门殿 1F 的 N04 三级防疫净空总阀。水下 N23 提供左热核，随后 N15 合成、N21 取令、N04 焚藤开阀。

## 03 ｜资源投放目标与估算

|阶段|一|二|三|四|五|总计|
|---|---:|---:|---:|---:|---:|---:|
|实弹投放|9|5|14|18|12|58|
|燃料投放|0|0|5|5|4|14|

阶段一的 9 发含初始 4 发。正式流程从 4 发、0 格开始，阶段二 N12 可选扩容，阶段三 N16 焊装并首获 2 格燃料。靶场每例独立给 14 发、5 格，工坊只解锁喷嘴，两套库存分开记录。任一阶段末库存 = 上期结余 + 本期拾取 − 本期实际开火次数，必须逐期非负。实弹按跳弹、膝击、花核、碎锁、响铃、空枪互斥计数。以累计投放 58 发为预算，若一路消耗 52–57 发且全部拾取，算术余量为 1–6 发。各段高消耗路线未必能同时成立，实际结余取决于拾取和支出时点。

按 01 全清与次级柜等理论需求 D≥19，缺口 D−14≥5。按单目标独立喷射，三层甲需三格，阀前同一目标花费零格，节约三格。若 D=19，一次三层泄压加一次单层断头闸只省四格，还需绕行或合并至少一次喷射。多目标同喷只记一次扣款，不能把甲层数直接当燃料消耗。实弹碎笋和燃料融柜分账。M1-04 与 08 只比较局部成本。N04 应预留 1 格焚藤，整关收支仍需逐段跑图记录。

## 04 ｜PIE 回归计划与白盒迁移

JSON 含 6 个工位、30 个放样对象和 10 项用例，50 组 `expected_properties` 均为预期。实际执行需另配驱动并核对蓝图字段。每例独立启动地图，解析当前 PIE 世界标签。setup_calls 和 action_calls 均为位置参数数组，首项为操作或对象.函数，标签实参解析为实例。freshPIE 先结束旧会话，placeFeet 参数为对象、世界 XYZ、Yaw，按胶囊半高换算并清速度。settle 等待落地。drive 为世界 XY 单位输入与秒数，逐帧施加后释放。driveAndEvaluate 沿 +X 加速至给定水平速度，在区域内同帧调用 EvaluateFootstepOnIce(P) 并释放。wait 按游戏秒，sample 只读。移动等待超 2 秒或离区即失败。

after 从 1 起，完成该步立即取样。equals 全部成立才通过。`$return` 为本次返回值，`$feetXLessThan` 与 `$feetXGreaterThan` 后接阈值，由驱动计算严格比较。Movement.IsFalling() 读移动组件，Capsule 尺寸取未缩放值。浮点容差 0.01，其余精确匹配。计时机制应在游戏线程调度采样，避免跨进程延迟。记录预期、实值、时间戳与截图，缺对象、字段缺失、超时或 session_errors 非空均失败。最后停止 PIE。

|回归用例|迁移位置|迁入正式关卡后的复验目标|
|---|---|---|
|01–02|N03、N08、N19 安全屋与 N11 破窗|双向测门净宽、窗外落点、窄廊镜头与禁跳绕锁|
|03–04|N16 工坊、N12 扩容支路|分离喷嘴和背包投放，比较绕行与抢取的弹耗|
|05–06|南石桥、八字厅与冰笋支路|保留 1800 声源和 2200 听觉两项，检查冲锋路径有无误穿墙|
|07|N05 柱廊、N07 橘园|以 220 临界距离和 9 秒窗口检查下一个遮蔽点能否到达|
|08、10|N13、N20、N04 → N02 北总闸|测试星盘、拔风与 6/3/1 分路配平、净空令及焚藤。另测 N05 的 6 Bar 支路、N23 的 1 Bar 排污柱（半径 400 uu、暴露 4.5 秒、三核）|
|09|N14 消杀气闸，N17 与 N21 隔舱闸|分测 3.5 秒双门互锁、0.6 秒落闸与 12 秒封门。靶场按 220 × 280 cm 门洞，正式场景另核 200 cm 窄口|

**迁移进度**　[07 v14 建筑白盒](../07-ue5-whitebox/v14-scale-and-captures/v14-scale-record.md)另记角色分段行走与胶囊采样。锅炉、斜管和水下沉箱只搭建了体量。05 的分层图用于规划，迁移时应按 v14 实际标高、门洞与通行路线复核。

**整关目标**　按 02 的流程核对六条捷径首访与回程。按 3600 m ÷ 2 m/s 估算纯移动 30 分钟，另留 20 分钟遭遇与解谜。正式武器射线、导航、跨层遮挡、存档恢复、锁钥、敌人 AI、终局战与全程收支均待独立验证。
