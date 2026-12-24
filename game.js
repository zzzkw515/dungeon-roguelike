const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const heroList = document.getElementById("heroList");
const statsEl = document.getElementById("stats");
const upgradeList = document.getElementById("upgradeList");
const roomList = document.getElementById("roomList");
const itemList = document.getElementById("itemList");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const overlayBtn = document.getElementById("overlayBtn");
const menuBtn = document.getElementById("menuBtn");
const touchButtons = document.querySelectorAll("[data-touch-action]");
const hudHero = document.getElementById("hudHero");
const hudHpFill = document.getElementById("hudHpFill");
const hudHpText = document.getElementById("hudHpText");
const hudXpFill = document.getElementById("hudXpFill");
const hudCenter = document.getElementById("hudCenter");
const hudSkill = document.getElementById("hudSkill");
const choicePanel = document.getElementById("choicePanel");
const choiceTitle = document.getElementById("choiceTitle");
const upgradeSection = document.getElementById("upgradeSection");
const roomSection = document.getElementById("roomSection");
const itemSection = document.getElementById("itemSection");
const eventSection = document.getElementById("eventSection");
const eventList = document.getElementById("eventList");
const eventDesc = document.getElementById("eventDesc");
const heroSection = document.getElementById("heroSection");
const sidePanel = document.getElementById("sidePanel");
const inventoryList = document.getElementById("inventoryList");
const talentListEl = document.getElementById("talentList");
const joystickZone = document.getElementById("joystickZone");
const joystickBase = document.getElementById("joystickBase");
const joystickKnob = document.getElementById("joystickKnob");
const touchControls = document.getElementById("touchControls");
const gameFrame = document.getElementById("gameFrame");
const settingsPanel = document.getElementById("settingsPanel");
const weaponSlotEls = [document.getElementById("weaponSlot0"), document.getElementById("weaponSlot1")];
const pickupPrompt = document.getElementById("pickupPrompt");
const lootBanner = document.getElementById("lootBanner");
const lootBannerText = document.getElementById("lootBannerText");
const toastEl = document.getElementById("toast");

const W = canvas.width;
const H = canvas.height;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const now = () => performance.now();

const HEROES = [
  {
    id: "knight",
    name: "铁剑骑士",
    color: "#6fb7ff",
    hp: 130,
    speed: 2.5,
    cooldown: 430,
    desc: "挥砍大剑，前方大范围重击。",
    attack: "arc"
  },
  {
    id: "archer",
    name: "荒野游侠",
    color: "#6fd68a",
    hp: 92,
    speed: 3.0,
    cooldown: 360,
    desc: "远程箭矢，可穿透一名敌人。",
    attack: "arrow"
  },
  {
    id: "mage",
    name: "星火法师",
    color: "#b878ff",
    hp: 82,
    speed: 2.35,
    cooldown: 680,
    desc: "爆裂法球，命中后造成范围伤害。",
    attack: "orb"
  },
  {
    id: "rogue",
    name: "影刃盗贼",
    color: "#f08ac1",
    hp: 86,
    speed: 3.35,
    cooldown: 300,
    desc: "短距离突刺，瞬间贴近并连击。",
    attack: "dash"
  },
  {
    id: "guardian",
    name: "岩盾守卫",
    color: "#f3c969",
    hp: 160,
    speed: 2.05,
    cooldown: 560,
    desc: "重甲格挡，防御减伤更高。",
    attack: "bash"
  },
  {
    id: "alchemist",
    name: "瓶火炼金师",
    color: "#ff9a5f",
    hp: 100,
    speed: 2.65,
    cooldown: 610,
    desc: "火焰范围爆发，技能投掷燃烧瓶。",
    attack: "bomb"
  },
  {
    id: "gunner",
    name: "雷铳猎人",
    color: "#8fd7ff",
    hp: 96,
    speed: 2.85,
    cooldown: 520,
    desc: "三连散射弹，适合中距离压制。",
    attack: "spread"
  },
  {
    id: "warlock",
    name: "血契术士",
    color: "#d96a8a",
    hp: 88,
    speed: 2.45,
    cooldown: 620,
    desc: "追踪魂弹，命中后回复少量生命。",
    attack: "leech"
  },
  {
    id: "engineer",
    name: "机关工匠",
    color: "#9bd06a",
    hp: 108,
    speed: 2.55,
    cooldown: 700,
    desc: "投放延时地雷，爆炸造成范围伤害。",
    attack: "mine"
  },
  {
    id: "sister",
    name: "圣铃修女",
    color: "#fff0a8",
    hp: 112,
    speed: 2.4,
    cooldown: 760,
    desc: "释放环形圣铃波，近身清场能力强。",
    attack: "ring"
  }
];

const HERO_SKILLS = {
  knight: { name: "王者旋斩", cooldown: 5200, defense: "格挡" },
  archer: { name: "箭雨齐射", cooldown: 4600, defense: "翻滚" },
  mage: { name: "星火新星", cooldown: 6200, defense: "闪现" },
  rogue: { name: "影舞连斩", cooldown: 4200, defense: "影步" },
  guardian: { name: "堡垒震荡", cooldown: 6500, defense: "举盾" },
  alchemist: { name: "炼金爆桶", cooldown: 5600, defense: "烟雾闪避" },
  gunner: { name: "雷铳扫射", cooldown: 5000, defense: "战术翻滚" },
  warlock: { name: "血契爆发", cooldown: 6400, defense: "血盾" },
  engineer: { name: "机关雷阵", cooldown: 6200, defense: "机械格挡" },
  sister: { name: "圣铃庇护", cooldown: 6800, defense: "圣盾" }
};

// ---------- 武器系统（P1）：武器与职业解绑，双槽切换 ----------
// 数值关系：实际伤害 = player.damage（职业基础 24，装备/升级百分比叠乘）× weapon.damage 系数
//           × 投射物/范围加成。武器冷却 = weapon.cooldown × player.cooldownMult
//           （cooldownMult 初始 = 职业冷却/初始武器冷却，保留职业出手速度差异；
//            冷却类装备/升级改的是 cooldownMult，所以换武器后依然生效）。
const WEAPON_QUALITIES = {
  common: { name: "普通", color: "#c9c9c9", weight: 55 },
  rare: { name: "稀有", color: "#6fb7ff", weight: 30 },
  epic: { name: "史诗", color: "#b878ff", weight: 12 },
  legendary: { name: "传说", color: "#ffb14a", weight: 3 }
};
const WEAPONS = [
  { id: "shadow_greatsword", name: "影锋大剑", icon: "🗡️", quality: "common", mode: "arc", damage: 1.35, cooldown: 430, range: 96, knock: 30, color: "#6fb7ff", desc: "前方大范围挥砍，击退强" },
  { id: "shadow_dagger", name: "影步短刃", icon: "🔪", quality: "common", mode: "dash", damage: 1.25, cooldown: 300, range: 54, color: "#f08ac1", desc: "突刺贴近，攻速快" },
  { id: "wind_bow", name: "风痕长弓", icon: "🏹", quality: "common", mode: "arrow", damage: 0.95, cooldown: 360, speed: 8, pierce: 1, color: "#6fd68a", desc: "箭矢穿透一名敌人" },
  { id: "night_pistol", name: "守夜手铳", icon: "🔫", quality: "common", mode: "pistol", damage: 0.8, cooldown: 260, speed: 9.5, pierce: 0, spread: 0.03, color: "#ffd166", desc: "单发点射，射速快" },
  { id: "ember_staff", name: "星烬法杖", icon: "🪄", quality: "rare", mode: "orb", damage: 0.85, cooldown: 680, speed: 5.2, explode: 76, fire: true, color: "#b878ff", desc: "爆裂法球，范围伤害" },
  { id: "thunder_shotgun", name: "雷纹散铳", icon: "💥", quality: "rare", mode: "spread", damage: 0.72, cooldown: 520, speed: 7.2, pellets: 3, spread: 0.24, pierce: 0, color: "#8fd7ff", desc: "三发散射，中距离压制" },
  { id: "gale_rifle", name: "疾风连铳", icon: "🎯", quality: "rare", mode: "rifle", damage: 0.42, cooldown: 130, speed: 9.5, pierce: 0, spread: 0.055, color: "#9be7a8", desc: "全自动连发，单发低" },
  { id: "trap_minebox", name: "机关雷匣", icon: "🧨", quality: "rare", mode: "mine", damage: 0.9, cooldown: 700, speed: 2.2, explode: 88, fire: true, color: "#9bd06a", desc: "延时地雷，大范围爆炸" },
  { id: "holy_bell", name: "圣铃环杖", icon: "🔔", quality: "rare", mode: "ring", damage: 1.05, cooldown: 760, range: 86, color: "#fff0a8", desc: "环形冲击，近身清场" },
  { id: "soul_bell_staff", name: "追魂铃杖", icon: "👻", quality: "epic", mode: "homing", damage: 0.95, cooldown: 620, speed: 5.4, pierce: 0, leech: 7, color: "#d96a8a", desc: "追踪魂弹，命中回血" },
  { id: "star_piercer", name: "贯星长铳", icon: "☄️", quality: "epic", mode: "sniper", damage: 3.2, cooldown: 1500, speed: 13, pierce: 99, color: "#ffe7a8", desc: "蓄力一击，贯穿整条线" },
  { id: "returning_shadow_wheel", name: "回影飞轮", icon: "🪃", quality: "legendary", mode: "boomerang", damage: 1.1, cooldown: 750, speed: 7.5, pierce: 99, color: "#ffb14a", desc: "飞出再返回，去回各打一遍" },
  // ---- 武器池扩充（纯局内）：新增 18 把，总计 30 把 ----
  { id: "twin_shadow_blades", name: "双影短剑", icon: "⚔️", quality: "common", mode: "dual", damage: 0.48, cooldown: 240, range: 74, knock: 10, color: "#f08ac1", desc: "双剑连斩，左右各砍一刀" },
  { id: "shadow_spear", name: "影纹长枪", icon: "🔱", quality: "common", mode: "spear", damage: 1.15, cooldown: 420, range: 128, knock: 22, color: "#8fd7ff", desc: "长距离直线突刺，隔位戳怪" },
  { id: "iron_scattergun", name: "铁屑喷铳", icon: "💥", quality: "common", mode: "spread", damage: 0.34, cooldown: 620, speed: 6.8, pellets: 5, spread: 0.34, pierce: 0, color: "#c9a86a", desc: "五发铁屑扇面喷射，贴脸爆发" },
  { id: "frost_shortbow", name: "霜痕短弓", icon: "🏹", quality: "common", mode: "arrow", damage: 0.82, cooldown: 340, speed: 8.5, pierce: 0, element: "frost", color: "#a8e6ff", desc: "霜箭命中减速敌人" },
  { id: "ember_grenade", name: "烬火投弹", icon: "🧨", quality: "common", mode: "bomb", damage: 0.95, cooldown: 650, speed: 5.6, explode: 72, fire: true, element: "fire", color: "#ff8a3d", desc: "抛投爆炸并点燃敌人" },
  { id: "gale_smg", name: "疾影冲锋铳", icon: "🎯", quality: "rare", mode: "rifle", damage: 0.3, cooldown: 95, speed: 9.2, pierce: 0, spread: 0.09, color: "#ffd166", desc: "极速连射，散布较大" },
  { id: "arc_coil_gun", name: "雷弧线圈铳", icon: "⚡", quality: "rare", mode: "pistol", damage: 0.72, cooldown: 380, speed: 9, pierce: 1, spread: 0.02, element: "lightning", color: "#8fd7ff", desc: "电弧弹命中跳电附近敌人" },
  { id: "venom_fog_sprayer", name: "毒雾喷壶", icon: "☠️", quality: "rare", mode: "fog", damage: 0.38, cooldown: 520, speed: 5.4, pellets: 3, spread: 0.28, explode: 56, element: "poison", color: "#9be15d", desc: "喷出毒雾团，持续毒伤" },
  { id: "frost_crystal_staff", name: "冰晶法杖", icon: "❄️", quality: "rare", mode: "orb", damage: 0.78, cooldown: 600, speed: 5.6, explode: 64, element: "frost", color: "#a8e6ff", desc: "冰晶球爆炸并减速一片" },
  { id: "shadow_chainsaw", name: "影齿链锯", icon: "🪚", quality: "rare", mode: "chainsaw", damage: 0.34, cooldown: 110, range: 68, knock: 4, color: "#ffb14a", desc: "贴身持续锯切，攻速极快" },
  { id: "shadow_shield_hammer", name: "影盾重锤", icon: "🛡️", quality: "rare", mode: "bash", damage: 1.25, cooldown: 700, range: 80, knock: 42, guardMs: 650, color: "#6fb7ff", desc: "盾锤环击并短暂格挡" },
  { id: "shadow_rocket", name: "影筒火箭", icon: "🚀", quality: "epic", mode: "rocket", damage: 1.7, cooldown: 1050, speed: 6.1, explode: 112, fire: true, element: "fire", color: "#ff6a5e", desc: "慢速火箭，大范围爆炸点燃" },
  { id: "shadow_ray", name: "影光射线", icon: "🔦", quality: "epic", mode: "laser", damage: 0.55, cooldown: 180, range: 540, color: "#d96aff", desc: "瞬时射线贯穿整条线" },
  { id: "shadow_lantern", name: "唤影灯笼", icon: "🏮", quality: "epic", mode: "summon", damage: 0.45, cooldown: 1600, speed: 5.2, pellets: 3, spread: 0.3, color: "#b878ff", desc: "召唤影火精灵并散射魂弹" },
  { id: "piercing_charge_bow", name: "贯影蓄力弓", icon: "🏹", quality: "epic", mode: "sniper", damage: 2.2, cooldown: 1100, speed: 11.5, pierce: 3, color: "#ffe7a8", desc: "蓄力重箭，贯穿多名敌人" },
  { id: "healing_shadow_bell", name: "回春影铃", icon: "🔔", quality: "epic", mode: "healring", damage: 0.75, cooldown: 800, range: 94, healPerHit: 3, color: "#8fe3b0", desc: "环形铃音，命中敌人回血" },
  { id: "void_rift_cannon", name: "虚空裂隙炮", icon: "🕳️", quality: "legendary", mode: "rift", damage: 1.9, cooldown: 1200, speed: 6.4, pierce: 99, explode: 118, element: "lightning", color: "#b878ff", desc: "裂隙弹贯穿并在命中处爆裂跳电" },
  { id: "shadow_dragon_breath", name: "影龙吐息", icon: "🐲", quality: "legendary", mode: "spread", damage: 0.42, cooldown: 650, speed: 6.2, pellets: 7, spread: 0.4, explode: 42, fire: true, element: "fire", color: "#ff8a3d", desc: "七道龙息扇面喷吐，点燃一片" }
];
const WEAPON_BY_ID = Object.fromEntries(WEAPONS.map(w => [w.id, w]));
const HERO_INITIAL_WEAPON = {
  knight: "shadow_greatsword", guardian: "shadow_greatsword",
  archer: "wind_bow", mage: "ember_staff", alchemist: "ember_staff",
  rogue: "shadow_dagger", gunner: "thunder_shotgun",
  warlock: "soul_bell_staff", engineer: "trap_minebox", sister: "holy_bell"
};
function getWeapon(id) { return WEAPON_BY_ID[id] || WEAPONS[0]; }
function currentWeapon(p = state.player) {
  if (!p?.weapons) return WEAPONS[0];
  return getWeapon(p.weapons[p.activeWeapon] || p.weapons[0]);
}
function getWeaponCooldown(p = state.player) {
  let mult = p?.cooldownMult || 1;
  const fury = p ? talentStacks("desperate_fury", p) : 0;
  if (fury && p.hp < p.maxHp * 0.4) mult *= Math.max(0.7, 1 - 0.08 * fury);
  return Math.round(currentWeapon(p).cooldown * mult);
}

// ---------- P2 天赋池：升级三选一选流派 ----------
// 品质权重：普通 60 / 稀有 30 / 史诗 10；可叠加天赋到层数上限、唯一天赋选过后不再出现。
const TALENT_RARITIES = {
  common: { name: "普通", color: "#c9c9c9", weight: 60 },
  rare: { name: "稀有", color: "#6fb7ff", weight: 30 },
  epic: { name: "史诗", color: "#b878ff", weight: 10 }
};
const TALENTS = [
  { id:"crit_edge", name:"影刃刻痕", icon:"🎯", rarity:"common", school:"暴击流", max:5, text:"暴击率 +6%（总上限 60%，暴击造成 160% 伤害）", apply:p=>{p.critChance=Math.min(0.6,(p.critChance||0.05)+0.06);} },
  { id:"swift_step", name:"疾行纹", icon:"👟", rarity:"common", school:"移速走位", max:3, text:"移动速度 +7%", apply:p=>{p.speed=Math.min(5.2,p.speed*1.07);} },
  { id:"vital_heart", name:"活力纹心", icon:"❤️", rarity:"common", school:"续航", max:5, text:"最大生命 +18，并回复 18", apply:p=>{p.maxHp+=18;p.hp=Math.min(p.maxHp,p.hp+18);} },
  { id:"hard_shell", name:"硬壳纹", icon:"🛡️", rarity:"common", school:"护盾防御", max:4, text:"防御减伤 +5%（上限 60%）", apply:p=>{p.defense=Math.min(0.6,p.defense+0.05);} },
  { id:"quick_hands", name:"快手影纹", icon:"⏱️", rarity:"common", school:"攻速", max:4, text:"攻击冷却 -7%", apply:p=>{p.cooldownMult=Math.max(0.45,(p.cooldownMult||1)*0.93);} },
  { id:"crimson_siphon", name:"猩红汲取", icon:"🩸", rarity:"common", school:"吸血续航", max:4, text:"吸血 +2.5%（总上限 25%）", apply:p=>{p.lifeSteal=Math.min(0.25,(p.lifeSteal||0)+0.025);} },
  { id:"sharp_eye", name:"锐目纹", icon:"👁️", rarity:"common", school:"投射物", max:3, text:"投射物伤害 +10%", apply:p=>{p.projectileBonus=(p.projectileBonus||1)*1.1;} },
  { id:"spread_rune", name:"扩散纹", icon:"💠", rarity:"common", school:"范围", max:3, text:"范围伤害与半径 +10%", apply:p=>{p.areaBonus=(p.areaBonus||1)*1.1;} },
  { id:"tempered_edge", name:"影锋淬炼", icon:"⚔️", rarity:"common", school:"直伤", max:4, text:"攻击力 +10%", apply:p=>{p.damage*=1.1;} },
  { id:"twin_trajectory", name:"双生弹道", icon:"🔱", rarity:"rare", school:"多重射击", max:2, text:"投射物 +1（每发伤害 -15%）；近战/环形武器范围 +12% 替代", apply:()=>{} },
  { id:"piercing_shadow", name:"穿影针", icon:"📌", rarity:"rare", school:"穿透", max:2, text:"投射物穿透 +1 名敌人", apply:()=>{} },
  { id:"wall_echo", name:"回墙影线", icon:"↩️", rarity:"rare", school:"反弹", max:2, text:"投射物撞墙/掩体反弹 1 次（地雷、追踪、回旋镖除外）", apply:()=>{} },
  { id:"ember_brand", name:"烬火附着", icon:"🔥", rarity:"rare", school:"元素·火", max:3, text:"命中点燃敌人，3 秒持续燃烧伤害", apply:()=>{} },
  { id:"frost_bind", name:"霜缚附着", icon:"❄️", rarity:"rare", school:"元素·冰", max:3, text:"命中使敌人减速 2 秒（层数越高减速越强）", apply:()=>{} },
  { id:"venom_sac", name:"毒囊附着", icon:"☠️", rarity:"rare", school:"元素·毒", max:3, text:"命中使敌人中毒，4 秒持续毒伤", apply:()=>{} },
  { id:"arc_chain", name:"雷弧附着", icon:"⚡", rarity:"rare", school:"元素·电", max:2, text:"命中时雷弧跳向附近一名敌人，造成 35% 伤害", apply:()=>{} },
  { id:"dodge_ember", name:"影步余烬", icon:"💨", rarity:"rare", school:"闪避强化", max:3, text:"闪避/格挡后 3 秒内下一次攻击强化 +35%（每层 +15%）", apply:()=>{} },
  { id:"desperate_fury", name:"残血狂怒", icon:"😤", rarity:"rare", school:"残血爆发", max:3, text:"生命低于 40% 时伤害 +12%、攻速 +8%（每层叠加）", apply:()=>{} },
  { id:"switch_shock", name:"换武震荡", icon:"🔄", rarity:"rare", school:"换武器", max:2, text:"切换武器时释放冲击波，伤害附近敌人", apply:()=>{} },
  { id:"kill_bloodpack", name:"猎手血包", icon:"🩹", rarity:"rare", school:"击杀续航", max:2, text:"击杀有概率掉落血包，走近回复生命", apply:()=>{} },
  { id:"skill_echo", name:"技能回响", icon:"🔔", rarity:"rare", school:"技能冷却", max:3, text:"职业技能冷却 -12%", apply:p=>{p.skillCooldownBonus=Math.max(0.45,(p.skillCooldownBonus||1)*0.88);} },
  { id:"star_crit_burst", name:"碎星暴击", icon:"💥", rarity:"epic", school:"暴击流", max:1, text:"唯一：暴击时在敌人处引发小爆炸", apply:()=>{} },
  { id:"shadow_sentinel", name:"影分身哨卫", icon:"👥", rarity:"epic", school:"召唤", max:2, text:"召唤影分身环绕你，自动射击附近敌人", apply:p=>{p.petCount=(p.petCount||0)+1;} },
  { id:"undying_shadow", name:"不灭影心", icon:"🖤", rarity:"epic", school:"保命", max:1, text:"唯一：本局首次致命伤害时以 35% 生命复活，并清除敌弹", apply:()=>{} },
  { id:"six_shadow_resonance", name:"六影共鸣", icon:"🌑", rarity:"epic", school:"构筑", max:1, text:"唯一：每拥有一种不同天赋，伤害 +4%（上限 +40%）", apply:()=>{} },
  { id:"time_rift", name:"时停裂隙", icon:"🕳️", rarity:"epic", school:"闪避控制", max:1, text:"唯一：闪避/格挡时使敌人减速 45%，持续 1.2 秒（6 秒内置冷却）", apply:()=>{} },
  { id:"blood_moon_pact", name:"血月契约", icon:"🌙", rarity:"epic", school:"吸血续航", max:1, text:"唯一：吸血 +6%，但最大生命 -10%", apply:p=>{p.lifeSteal=Math.min(0.25,(p.lifeSteal||0)+0.06);p.maxHp=Math.max(35,Math.round(p.maxHp*0.9));p.hp=Math.min(p.hp,p.maxHp);} }
];
const TALENT_BY_ID = Object.fromEntries(TALENTS.map(t=>[t.id,t]));
function talentStacks(id, p = state.player) { return p?.talents?.[id] || 0; }
function distinctTalentCount(p = state.player) { return p?.talents ? Object.values(p.talents).filter(v=>v>0).length : 0; }
function xpNextLevel(level = state.level) { return 50 + (level - 1) * 35; }
function gainXp(amount) {
  if (!state.inRun || state.finished) return;
  state.xp += amount;
  while (state.xp >= xpNextLevel()) {
    state.xp -= xpNextLevel();
    state.level += 1;
    state.pendingTalentChoices = (state.pendingTalentChoices || 0) + 1;
  }
}
function talentDamageMult(p = state.player) {
  if (!p) return 1;
  let mult = 1;
  if (talentStacks("six_shadow_resonance", p)) mult += Math.min(0.4, distinctTalentCount(p) * 0.04);
  const fury = talentStacks("desperate_fury", p);
  if (fury && p.hp < p.maxHp * 0.4) mult += 0.12 * fury;
  for (const buff of activeRunBuffs()) if (buff.damageMult) mult *= buff.damageMult;
  return mult;
}

let toastTimer = null;
function showToast(text) {
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 1900);
}

const HERO_SPRITE_INDEX = Object.fromEntries(HEROES.map((hero, index) => [hero.id, index]));
const heroSprites = new Image();
let heroSpritesReady = false;
heroSprites.onload = () => { heroSpritesReady = true; };
heroSprites.src = "assets/hero-sprites.svg";

const STORAGE_KEY = "retroRoguelikeSaveV2";
const DEFAULT_UNLOCKED = ["knight", "archer", "mage", "rogue"];

function loadMeta() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      highScore: Number(saved.highScore || 0),
      victories: Number(saved.victories || 0),
      bestClearMs: Number(saved.bestClearMs || 0),
      unlocked: Array.isArray(saved.unlocked) ? saved.unlocked : [...DEFAULT_UNLOCKED]
    };
  } catch {
    return { highScore: 0, victories: 0, bestClearMs: 0, unlocked: [...DEFAULT_UNLOCKED] };
  }
}

function saveMeta() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.meta));
}

function unlockHero(heroId) {
  if (!state.meta.unlocked.includes(heroId)) {
    state.meta.unlocked.push(heroId);
    saveMeta();
    renderHeroes();
  }
}

const ROOM_TYPES = {
  normal: { name: "普通战斗", icon: "⚔", color: "#e55b5b", desc: "标准敌群，奖励稳定。" },
  elite: { name: "精英战斗", icon: "◆", color: "#ffb14a", desc: "敌人更强，装备掉落率更高。" },
  event: { name: "随机事件", icon: "?", color: "#b878ff", desc: "无战斗，触发一次高风险或高收益事件。" },
  treasure: { name: "宝藏房", icon: "$", color: "#f3c969", desc: "无战斗，直接获得装备或回复。" },
  boss: { name: "Boss 房", icon: "!", color: "#ff4f6d", desc: "每章第 5 房出现，击败后必掉史诗/传说武器。" }
};

// ---------- P2 章节结构：3 章 × 5 房 = 15 房通关 ----------
const ROOMS_PER_CHAPTER = 5;
const TOTAL_ROOMS = 15;
const CHAPTERS = [
  { name: "影雾森林", floor: "#1a2a20", grid: "#26382c", speckle: "#22382a", wall: "#2a3d2c", wallLine: "#435c46", accent: "#6fd68a",
    floorDeep: "#101b13", floorLight: "#2a4230", path: "#4a3b28", pathEdge: "#5d4a32", stone: "#3d4a3e", stoneDark: "#27332a",
    trim: "#7fae6d", glow: "#ffb14a", decorA: "#4d7a52", decorB: "#8a6f4d", carpet: "#5d3a2e",
    bossPool: ["bone_king", "crimson_witch", "well_maw"], intro: "影雾在林间翻涌。清掉 4 个房间，在章末击败守卫，深入地牢。" },
  { name: "霜钟回廊", floor: "#182437", grid: "#27354d", speckle: "#22334c", wall: "#263650", wallLine: "#465f84", accent: "#8fd7ff",
    floorDeep: "#0e1624", floorLight: "#2a3d5c", path: "#5a2e3e", pathEdge: "#8a5a3a", stone: "#43597a", stoneDark: "#2b3c58",
    trim: "#bfe6ff", glow: "#ffd98a", decorA: "#6fa8c8", decorB: "#d9ecf7", carpet: "#6e2f42",
    bossPool: ["clockwork_saint", "plague_hive", "storm_eye", "frost_queen"], intro: "钟声与寒霜一起逼近。敌人组合更密，章间已回复 35% 生命。" },
  { name: "虚空王座", floor: "#251736", grid: "#39244d", speckle: "#31204a", wall: "#3a2454", wallLine: "#624282", accent: "#d8b8ff",
    floorDeep: "#150d24", floorLight: "#382454", path: "#4a1e3e", pathEdge: "#c8a24a", stone: "#4a3568", stoneDark: "#2e1f47",
    trim: "#e8c87a", glow: "#ff8a5f", decorA: "#8a5fc8", decorB: "#ff7a9a", carpet: "#5e1e46",
    bossPool: ["mirror_duelist", "lava_golem", "void_dragon"], intro: "王座就在前方。章间已回复 35% 生命，击败最终 Boss 即可通关！" }
];
function chapterIndexForRoom(room = state.room) {
  return clamp(Math.floor((clamp(room, 1, TOTAL_ROOMS) - 1) / ROOMS_PER_CHAPTER), 0, CHAPTERS.length - 1);
}
function chapterForRoom(room = state.room) { return CHAPTERS[chapterIndexForRoom(room)]; }
function roomInChapter(room = state.room) {
  return ((clamp(room, 1, TOTAL_ROOMS) - 1) % ROOMS_PER_CHAPTER) + 1;
}
function chapterLabel(room = state.room) {
  const idx = chapterIndexForRoom(room);
  return `第${idx + 1}章 ${CHAPTERS[idx].name} · ${roomInChapter(room)}/${ROOMS_PER_CHAPTER}`;
}
function pickBossOrder() {
  return CHAPTERS.map(ch => ch.bossPool[Math.floor(Math.random() * ch.bossPool.length)]);
}
function formatRunTime(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(totalSec / 60)}分${String(totalSec % 60).padStart(2, "0")}秒`;
}

// ---------- P1 房间门 / 敌人分工 ----------
const WALL = 46; // 墙体厚度，竞技场内区为 [WALL, W-WALL] × [WALL, H-WALL]
const DOOR_SIDES = ["top", "right", "bottom"];
const ENEMY_TYPES = {
  chaser:   { name: "追猎影兽", icon: "⚔", color: "#e55b5b", hp: 1.0,  speed: 1.28, damage: 1.0,  r: 14, desc: "近战追击" },
  shooter:  { name: "咒弹射手", icon: "◎", color: "#b878ff", hp: 0.72, speed: 0.95, damage: 0.85, r: 13, desc: "保持距离点射" },
  scatter:  { name: "散华炮手", icon: "✦", color: "#ff9a5f", hp: 0.85, speed: 0.9,  damage: 0.8,  r: 15, desc: "扇形三发" },
  charger:  { name: "裂角冲锋兽", icon: "➤", color: "#ffd166", hp: 0.95, speed: 1.05, damage: 1.25, r: 15, desc: "预警后冲刺" },
  shield:   { name: "影盾重卫", icon: "⛨", color: "#8fd7ff", hp: 2.1,  speed: 0.68, damage: 1.15, r: 19, desc: "正面减伤，绕后打" },
  summoner: { name: "唤影祭司", icon: "☠", color: "#9bd06a", hp: 1.15, speed: 0.78, damage: 0.75, r: 16, desc: "召唤小怪" },
  bomber:   { name: "爆囊影鬼", icon: "🧨", color: "#ff7a3d", hp: 0.62, speed: 1.52, damage: 1.5,  r: 13, desc: "贴近后引爆，提前击杀可拆弹" },
  healer:   { name: "影灯医者", icon: "✚", color: "#7fe8b0", hp: 0.8,  speed: 0.92, damage: 0.45, r: 14, desc: "治疗友军，优先集火" },
  assassin: { name: "隐影刺客", icon: "◐", color: "#9a7bff", hp: 0.78, speed: 1.34, damage: 1.2,  r: 13, desc: "隐身绕侧，显形突刺" }
};
const ELITE_AFFIXES = {
  swift:    { name: "疾风", color: "#8fd7ff" },
  splitter: { name: "分裂", color: "#d971ff" },
  shielded: { name: "护盾", color: "#ffe7a8" },
  frenzy:   { name: "狂暴", color: "#ff4f6d" }
};
// ---------- 敌人组合编队（纯局内）：站位有设计，不再纯随机刷怪 ----------
// slot: [kind, x, y, elite?, affix?] 坐标为竞技场绝对坐标（1280×640），玩家从左侧入口进房
// 前排 x≈700-860、后排 x≈980-1140、两翼 y≈130/510；刷怪预警仍给反应时间
const COMBO_TEMPLATES = [
  { id: "pack", name: "影兽群围", minRoom: 1, weight: 10, slots: [
    ["chaser", 760, 220], ["chaser", 760, 420], ["chaser", 880, 320], ["chaser", 660, 320]] },
  { id: "shield_line", name: "影盾阵线", minRoom: 4, weight: 9, slots: [
    ["shield", 780, 320], ["shooter", 1040, 210], ["shooter", 1040, 430], ["chaser", 860, 320]] },
  { id: "pincer", name: "双翼包抄", minRoom: 3, weight: 9, slots: [
    ["charger", 900, 130], ["charger", 900, 510], ["chaser", 800, 320], ["chaser", 960, 320]] },
  { id: "crossfire", name: "咒弹交叉火力", minRoom: 4, weight: 8, slots: [
    ["shooter", 1020, 140], ["shooter", 1020, 500], ["chaser", 780, 260], ["chaser", 780, 380]] },
  { id: "scatter_battery", name: "散华炮阵", minRoom: 5, weight: 8, slots: [
    ["shield", 760, 320], ["scatter", 1000, 320], ["chaser", 860, 180], ["chaser", 860, 460]] },
  { id: "priest_guard", name: "祭司护卫队", minRoom: 6, weight: 8, slots: [
    ["summoner", 1080, 320], ["shield", 900, 320], ["chaser", 940, 190], ["chaser", 940, 450]] },
  { id: "bomber_rush", name: "爆囊突袭", minRoom: 6, weight: 8, slots: [
    ["bomber", 820, 210], ["bomber", 820, 430], ["chaser", 740, 320], ["shooter", 1060, 320]] },
  { id: "medic_escort", name: "医者后援", minRoom: 7, weight: 8, slots: [
    ["healer", 1080, 320], ["shield", 900, 260], ["charger", 920, 450], ["chaser", 800, 320]] },
  { id: "assassin_ambush", name: "隐影猎杀", minRoom: 9, weight: 8, slots: [
    ["assassin", 700, 130], ["assassin", 700, 510], ["shooter", 1040, 320], ["chaser", 860, 320]] },
  { id: "elite_captain", name: "精英带队", minRoom: 4, weight: 7, eliteOnly: true, slots: [
    ["shield", 860, 320, true, "shielded"], ["shooter", 1060, 200], ["shooter", 1060, 440], ["chaser", 760, 320]] },
  { id: "fortress", name: "盾炮要塞", minRoom: 11, weight: 7, slots: [
    ["shield", 820, 220], ["shield", 820, 420], ["scatter", 1040, 320], ["healer", 1120, 170], ["bomber", 760, 320]] },
  { id: "void_hunt", name: "虚空围猎", minRoom: 11, weight: 7, slots: [
    ["assassin", 760, 140], ["charger", 940, 500, true, "swift"], ["summoner", 1100, 320], ["healer", 1100, 150], ["chaser", 860, 320]] }
];
// 精英词缀与兵种的讲究搭配（精英房/组合精英位按此选，而不是纯随机）
const AFFIX_BY_KIND = {
  shield: "shielded", charger: "swift", summoner: "shielded", healer: "shielded",
  scatter: "frenzy", shooter: "swift", chaser: "splitter", bomber: "swift", assassin: "frenzy"
};
// ---------- 房间修正词缀（纯局内）：门上预告，奖励对应提升 ----------
const ROOM_MODIFIERS = {
  swift:   { name: "疾风房", icon: "💨", color: "#8fd7ff", desc: "敌人移速 +15%，清房奖励提升" },
  barrage: { name: "弹幕房", icon: "✦", color: "#ff5fd2", desc: "敌人射击更勤，弹幕上限提升，清房奖励提升" },
  traps:   { name: "影刺房", icon: "⚙️", color: "#9bd06a", desc: "地面周期影刺（有预警），清房奖励提升" },
  bounty:  { name: "悬赏房", icon: "⏳", color: "#ffd166", desc: "75 秒内清房得额外奖励，超时无惩罚" }
};
const MAX_ALIVE_ENEMIES = 12; // 同屏上限：组合再复杂也不糊脸

const ITEM_SPECS = [
  { id: "wolf_fang", name: "狼牙项链", rarity: "rare", text: "攻击力 +15%", effects: [["damage", 1.15]] },
  { id: "wind_boots", name: "疾风绑腿", rarity: "common", text: "移动速度 +10%", effects: [["speed", 1.1]] },
  { id: "turtle_shell", name: "龟壳护符", rarity: "common", text: "防御减伤 +6%", effects: [["defense", 0.06]] },
  { id: "pierce_needles", name: "穿刺针袋", rarity: "rare", text: "投射物伤害 +20%", effects: [["projectile", 1.2]] },
  { id: "ember_core", name: "余烬核心", rarity: "rare", text: "范围与火焰伤害 +18%", effects: [["area", 1.18]] },
  { id: "rift_hourglass", name: "裂隙沙漏", rarity: "rare", text: "攻击冷却 -10%", effects: [["cooldown", 0.9]] },
  { id: "lucky_coin", name: "盗贼幸运币", rarity: "common", text: "装备掉落率 +15%", effects: [["luck", 0.15]] },
  { id: "ruby_heart", name: "红晶心脏", rarity: "common", text: "最大生命 +20，并回复 20", effects: [["hp", 20], ["heal", 20]] },
  { id: "echo_mirror", name: "回声魔镜", rarity: "legendary", text: "攻击力 +25%，最大生命 -10", effects: [["damage", 1.25], ["hp", -10]] },
  { id: "under_crown", name: "地下王冠", rarity: "legendary", text: "得分收益 +50%，Boss 额外掉落", effects: [["score", 1.5], ["bossLoot", 1]] },
  { id: "ashen_blade", name: "灰烬短刀", rarity: "common", text: "攻击力 +8%", effects: [["damage", 1.08]] },
  { id: "bronze_ring", name: "青铜指环", rarity: "common", text: "最大生命 +12", effects: [["hp", 12]] },
  { id: "glass_arrow", name: "玻璃箭簇", rarity: "common", text: "投射物伤害 +10%", effects: [["projectile", 1.1]] },
  { id: "cinder_oil", name: "燃烬油瓶", rarity: "common", text: "范围伤害 +10%", effects: [["area", 1.1]] },
  { id: "old_map", name: "旧地牢图", rarity: "common", text: "装备掉落率 +8%", effects: [["luck", 0.08]] },
  { id: "bone_guard", name: "骨片护手", rarity: "common", text: "防御减伤 +4%，攻击力 +4%", effects: [["defense", 0.04], ["damage", 1.04]] },
  { id: "rat_tail", name: "鼠尾腰带", rarity: "common", text: "移动速度 +6%，装备掉落率 +5%", effects: [["speed", 1.06], ["luck", 0.05]] },
  { id: "iron_lung", name: "铁肺护符", rarity: "common", text: "最大生命 +18", effects: [["hp", 18]] },
  { id: "quick_glove", name: "快手手套", rarity: "common", text: "攻击冷却 -6%", effects: [["cooldown", 0.94]] },
  { id: "tin_badge", name: "锡制徽章", rarity: "common", text: "得分收益 +10%", effects: [["score", 1.1]] },
  { id: "moon_splinter", name: "月光裂片", rarity: "rare", text: "攻击力 +12%，攻击冷却 -5%", effects: [["damage", 1.12], ["cooldown", 0.95]] },
  { id: "storm_capacitor", name: "风暴电容", rarity: "rare", text: "投射物伤害 +18%，移动速度 +5%", effects: [["projectile", 1.18], ["speed", 1.05]] },
  { id: "saint_bell", name: "圣铃坠饰", rarity: "rare", text: "范围伤害 +16%，回复 16 生命", effects: [["area", 1.16], ["heal", 16]] },
  { id: "black_pearl", name: "黑珍珠", rarity: "rare", text: "攻击力 +18%，防御减伤 -3%", effects: [["damage", 1.18], ["defense", -0.03]] },
  { id: "wyrm_scale", name: "幼龙鳞片", rarity: "rare", text: "防御减伤 +8%，最大生命 +10", effects: [["defense", 0.08], ["hp", 10]] },
  { id: "hunter_scope", name: "猎手瞄具", rarity: "rare", text: "投射物伤害 +25%", effects: [["projectile", 1.25]] },
  { id: "witch_salt", name: "女巫盐袋", rarity: "rare", text: "装备掉落率 +20%，最大生命 -6", effects: [["luck", 0.2], ["hp", -6]] },
  { id: "clock_spring", name: "钟表发条", rarity: "rare", text: "攻击冷却 -14%", effects: [["cooldown", 0.86]] },
  { id: "blood_chalice", name: "血银圣杯", rarity: "rare", text: "攻击力 +10%，最大生命 +16", effects: [["damage", 1.1], ["hp", 16]] },
  { id: "obsidian_lens", name: "黑曜透镜", rarity: "rare", text: "范围伤害 +24%", effects: [["area", 1.24]] },
  { id: "sun_coin", name: "太阳金币", rarity: "rare", text: "得分收益 +25%，装备掉落率 +5%", effects: [["score", 1.25], ["luck", 0.05]] },
  { id: "phantom_cloak", name: "幻影披风", rarity: "rare", text: "移动速度 +14%，防御减伤 +3%", effects: [["speed", 1.14], ["defense", 0.03]] },
  { id: "magma_bead", name: "熔岩念珠", rarity: "rare", text: "范围伤害 +15%，攻击力 +8%", effects: [["area", 1.15], ["damage", 1.08]] },
  { id: "hawk_feather", name: "鹰羽护符", rarity: "rare", text: "移动速度 +18%", effects: [["speed", 1.18]] },
  { id: "deep_orb", name: "深井魔珠", rarity: "rare", text: "投射物伤害 +12%，范围伤害 +12%", effects: [["projectile", 1.12], ["area", 1.12]] },
  { id: "giant_tooth", name: "巨人断齿", rarity: "rare", text: "攻击力 +22%，移动速度 -4%", effects: [["damage", 1.22], ["speed", 0.96]] },
  { id: "silver_needle", name: "银线针", rarity: "rare", text: "攻击冷却 -8%，投射物伤害 +8%", effects: [["cooldown", 0.92], ["projectile", 1.08]] },
  { id: "thorn_corset", name: "荆棘束腰", rarity: "rare", text: "防御减伤 +10%，攻击力 +5%", effects: [["defense", 0.1], ["damage", 1.05]] },
  { id: "crystal_spur", name: "水晶马刺", rarity: "rare", text: "移动速度 +10%，攻击冷却 -6%", effects: [["speed", 1.1], ["cooldown", 0.94]] },
  { id: "grave_candle", name: "墓烛", rarity: "rare", text: "装备掉落率 +12%，范围伤害 +10%", effects: [["luck", 0.12], ["area", 1.1]] },
  { id: "void_heart", name: "虚空心脏", rarity: "legendary", text: "攻击力 +30%，防御减伤 +8%", effects: [["damage", 1.3], ["defense", 0.08]] },
  { id: "dragon_eye", name: "古龙之眼", rarity: "legendary", text: "投射物伤害 +35%，范围伤害 +20%", effects: [["projectile", 1.35], ["area", 1.2]] },
  { id: "time_crown", name: "时王冠冕", rarity: "legendary", text: "攻击冷却 -22%，得分收益 +20%", effects: [["cooldown", 0.78], ["score", 1.2]] },
  { id: "saint_reliquary", name: "圣骨匣", rarity: "legendary", text: "最大生命 +45，防御减伤 +10%", effects: [["hp", 45], ["defense", 0.1]] },
  { id: "demon_contract", name: "恶魔契约", rarity: "legendary", text: "攻击力 +45%，最大生命 -25", effects: [["damage", 1.45], ["hp", -25]] },
  { id: "golden_engine", name: "黄金机关心", rarity: "legendary", text: "攻击冷却 -15%，投射物伤害 +20%", effects: [["cooldown", 0.85], ["projectile", 1.2]] },
  { id: "star_shell", name: "星壳", rarity: "legendary", text: "范围伤害 +35%，防御减伤 +6%", effects: [["area", 1.35], ["defense", 0.06]] },
  { id: "fate_deck", name: "命运纸牌", rarity: "legendary", text: "装备掉落率 +35%，得分收益 +35%", effects: [["luck", 0.35], ["score", 1.35]] },
  { id: "king_grail", name: "王之圣杯", rarity: "legendary", text: "Boss 额外掉落，最大生命 +25", effects: [["bossLoot", 1], ["hp", 25]] },
  { id: "meteor_brand", name: "陨星烙印", rarity: "legendary", text: "攻击力 +20%，范围伤害 +25%", effects: [["damage", 1.2], ["area", 1.25]] },
  { id: "moss_charm", name: "苔藓符", rarity: "common", text: "回复 18 生命", effects: [["heal", 18]] },
  { id: "rusty_spike", name: "锈刺", rarity: "common", text: "攻击力 +6%，投射物伤害 +6%", effects: [["damage", 1.06], ["projectile", 1.06]] },
  { id: "linen_wrap", name: "亚麻绷带", rarity: "common", text: "最大生命 +8，回复 12", effects: [["hp", 8], ["heal", 12]] },
  { id: "coal_ring", name: "煤灰戒", rarity: "common", text: "范围伤害 +8%，攻击力 +4%", effects: [["area", 1.08], ["damage", 1.04]] },
  { id: "sparrow_pin", name: "麻雀胸针", rarity: "common", text: "移动速度 +8%", effects: [["speed", 1.08]] },
  { id: "copper_watch", name: "铜怀表", rarity: "common", text: "攻击冷却 -5%", effects: [["cooldown", 0.95]] },
  { id: "guard_token", name: "守门人木牌", rarity: "common", text: "防御减伤 +5%", effects: [["defense", 0.05]] },
  { id: "blue_mushroom", name: "蓝伞菇", rarity: "common", text: "最大生命 +14，移动速度 +3%", effects: [["hp", 14], ["speed", 1.03]] },
  { id: "broken_medal", name: "裂纹勋章", rarity: "common", text: "得分收益 +15%", effects: [["score", 1.15]] },
  { id: "tiny_totem", name: "小图腾", rarity: "common", text: "装备掉落率 +10%", effects: [["luck", 0.1]] },
  { id: "scarlet_thread", name: "猩红丝线", rarity: "rare", text: "攻击力 +14%，回复 10", effects: [["damage", 1.14], ["heal", 10]] },
  { id: "mercury_boot", name: "水银靴", rarity: "rare", text: "移动速度 +15%，攻击冷却 -4%", effects: [["speed", 1.15], ["cooldown", 0.96]] },
  { id: "bone_flute", name: "骨笛", rarity: "rare", text: "范围伤害 +12%，装备掉落率 +12%", effects: [["area", 1.12], ["luck", 0.12]] },
  { id: "mirror_shard", name: "镜面碎片", rarity: "rare", text: "投射物伤害 +15%，得分收益 +12%", effects: [["projectile", 1.15], ["score", 1.12]] },
  { id: "grave_armor", name: "墓铠片", rarity: "rare", text: "防御减伤 +12%，移动速度 -3%", effects: [["defense", 0.12], ["speed", 0.97]] },
  { id: "ruby_trigger", name: "红宝扳机", rarity: "rare", text: "攻击冷却 -9%，攻击力 +9%", effects: [["cooldown", 0.91], ["damage", 1.09]] },
  { id: "silver_apple", name: "银苹果", rarity: "rare", text: "最大生命 +28，回复 18", effects: [["hp", 28], ["heal", 18]] },
  { id: "smoke_bottle", name: "烟幕瓶", rarity: "rare", text: "移动速度 +12%，防御减伤 +6%", effects: [["speed", 1.12], ["defense", 0.06]] },
  { id: "golden_scale", name: "金鳞", rarity: "rare", text: "得分收益 +30%", effects: [["score", 1.3]] },
  { id: "oracle_eye", name: "先知义眼", rarity: "rare", text: "装备掉落率 +18%，投射物伤害 +8%", effects: [["luck", 0.18], ["projectile", 1.08]] },
  { id: "plague_mask", name: "瘟疫鸟面", rarity: "rare", text: "范围伤害 +20%，最大生命 +8", effects: [["area", 1.2], ["hp", 8]] },
  { id: "red_lantern", name: "红灯笼", rarity: "rare", text: "攻击力 +12%，范围伤害 +12%", effects: [["damage", 1.12], ["area", 1.12]] },
  { id: "frozen_spur", name: "霜钉", rarity: "rare", text: "投射物伤害 +18%，攻击冷却 -5%", effects: [["projectile", 1.18], ["cooldown", 0.95]] },
  { id: "iron_prayer", name: "铁祷文", rarity: "rare", text: "防御减伤 +9%，回复 18", effects: [["defense", 0.09], ["heal", 18]] },
  { id: "crow_contract", name: "乌鸦契约", rarity: "rare", text: "装备掉落率 +25%，得分收益 -5%", effects: [["luck", 0.25], ["score", 0.95]] },
  { id: "azure_compass", name: "蓝晶罗盘", rarity: "rare", text: "移动速度 +8%，装备掉落率 +15%", effects: [["speed", 1.08], ["luck", 0.15]] },
  { id: "sunken_anchor", name: "沉船锚坠", rarity: "rare", text: "最大生命 +35，移动速度 -5%", effects: [["hp", 35], ["speed", 0.95]] },
  { id: "goblin_sprocket", name: "哥布林齿轮", rarity: "rare", text: "攻击冷却 -12%，装备掉落率 +5%", effects: [["cooldown", 0.88], ["luck", 0.05]] },
  { id: "opal_torch", name: "蛋白石火把", rarity: "rare", text: "范围伤害 +18%，得分收益 +10%", effects: [["area", 1.18], ["score", 1.1]] },
  { id: "lion_seal", name: "狮纹印", rarity: "rare", text: "攻击力 +16%，最大生命 +12", effects: [["damage", 1.16], ["hp", 12]] },
  { id: "angel_wheel", name: "天使轮", rarity: "legendary", text: "攻击冷却 -18%，防御减伤 +12%", effects: [["cooldown", 0.82], ["defense", 0.12]] },
  { id: "abyss_key", name: "深渊钥匙", rarity: "legendary", text: "装备掉落率 +45%，攻击力 +10%", effects: [["luck", 0.45], ["damage", 1.1]] },
  { id: "phoenix_ash", name: "不死鸟灰", rarity: "legendary", text: "最大生命 +35，范围伤害 +18%", effects: [["hp", 35], ["area", 1.18]] },
  { id: "thunder_relic", name: "雷鸣遗物", rarity: "legendary", text: "投射物伤害 +30%，攻击冷却 -12%", effects: [["projectile", 1.3], ["cooldown", 0.88]] },
  { id: "giant_crown", name: "巨王冠", rarity: "legendary", text: "攻击力 +35%，移动速度 -8%", effects: [["damage", 1.35], ["speed", 0.92]] },
  { id: "dream_ink", name: "梦墨瓶", rarity: "legendary", text: "范围伤害 +28%，装备掉落率 +20%", effects: [["area", 1.28], ["luck", 0.2]] },
  { id: "star_lyre", name: "星弦琴", rarity: "legendary", text: "得分收益 +40%，攻击冷却 -10%", effects: [["score", 1.4], ["cooldown", 0.9]] },
  { id: "serpent_idol", name: "蛇神像", rarity: "legendary", text: "攻击力 +18%，投射物伤害 +22%", effects: [["damage", 1.18], ["projectile", 1.22]] },
  { id: "white_tower", name: "白塔徽记", rarity: "legendary", text: "防御减伤 +16%，最大生命 +20", effects: [["defense", 0.16], ["hp", 20]] },
  { id: "black_sun", name: "黑太阳", rarity: "legendary", text: "攻击力 +28%，得分收益 +28%", effects: [["damage", 1.28], ["score", 1.28]] },
  { id: "jade_mask", name: "翡翠面具", rarity: "common", text: "防御减伤 +3%，装备掉落率 +7%", effects: [["defense", 0.03], ["luck", 0.07]] },
  { id: "paper_crane", name: "纸鹤", rarity: "common", text: "移动速度 +5%，攻击冷却 -3%", effects: [["speed", 1.05], ["cooldown", 0.97]] },
  { id: "salted_bread", name: "盐面包", rarity: "common", text: "回复 25 生命", effects: [["heal", 25]] },
  { id: "iron_nail", name: "铁钉", rarity: "common", text: "攻击力 +7%", effects: [["damage", 1.07]] },
  { id: "green_candle", name: "绿蜡烛", rarity: "common", text: "范围伤害 +7%，装备掉落率 +6%", effects: [["area", 1.07], ["luck", 0.06]] },
  { id: "lead_charm", name: "铅护符", rarity: "common", text: "最大生命 +16，移动速度 -2%", effects: [["hp", 16], ["speed", 0.98]] },
  { id: "sparking_wire", name: "火花线圈", rarity: "common", text: "投射物伤害 +8%，攻击冷却 -3%", effects: [["projectile", 1.08], ["cooldown", 0.97]] },
  { id: "ash_pouch", name: "灰袋", rarity: "common", text: "范围伤害 +9%", effects: [["area", 1.09]] },
  { id: "small_crown", name: "小王冠", rarity: "common", text: "得分收益 +18%，最大生命 +6", effects: [["score", 1.18], ["hp", 6]] },
  { id: "lucky_dice", name: "幸运骰", rarity: "common", text: "装备掉落率 +12%，攻击力 +3%", effects: [["luck", 0.12], ["damage", 1.03]] },
  { id: "vampire_fang", name: "吸血鬼獠牙", rarity: "rare", text: "造成伤害的 5% 转化为生命", effects: [["lifesteal", 0.05]] },
  { id: "blood_drinker", name: "血饮大剑", rarity: "legendary", text: "攻击力 +18%，造成伤害的 8% 转化为生命", effects: [["damage", 1.18], ["lifesteal", 0.08]] },
  { id: "scarlet_signet", name: "猩红印戒", rarity: "rare", text: "最大生命 +12，造成伤害的 4% 转化为生命", effects: [["hp", 12], ["lifesteal", 0.04]] },
  { id: "sunforged_helm", name: "日铸头盔", rarity: "set", set: "日铸", text: "日铸套装：防御 +6%。集齐 2 件攻击 +12%，4 件技能冷却 -12%、防御 +5%", effects: [["defense", 0.06], ["set", "sunforged"]] },
  { id: "sunforged_plate", name: "日铸胸甲", rarity: "set", set: "日铸", text: "日铸套装：最大生命 +22。集齐 2 件攻击 +12%，4 件技能冷却 -12%、防御 +5%", effects: [["hp", 22], ["set", "sunforged"]] },
  { id: "sunforged_saber", name: "日铸刃", rarity: "set", set: "日铸", text: "日铸套装：攻击 +12%。集齐 2 件攻击 +12%，4 件技能冷却 -12%、防御 +5%", effects: [["damage", 1.12], ["set", "sunforged"]] },
  { id: "cursed_crown", name: "诅咒王冠", rarity: "cursed", text: "攻击 +40%，但受到伤害 +18%", effects: [["damage", 1.4], ["curseDamage", 0.18]] },
  { id: "hungry_relic", name: "饥饿遗物", rarity: "cursed", text: "吸血 +10%，但最大生命 -18", effects: [["lifesteal", 0.1], ["hp", -18]] },
  { id: "broken_hourglass", name: "碎裂沙漏", rarity: "cursed", text: "技能冷却 -22%，但移动速度 -10%", effects: [["skillCooldown", 0.78], ["speed", 0.9]] },
  { id: "knight_oath", name: "骑士誓约", rarity: "exclusive", exclusive: "knight", text: "骑士专属：大剑伤害 +28%，格挡更硬", effects: [["damage", 1.28], ["defense", 0.08]] },
  { id: "ranger_quiver", name: "游侠风暴箭袋", rarity: "exclusive", exclusive: "archer", text: "游侠专属：投射物伤害 +30%，技能冷却 -10%", effects: [["projectile", 1.3], ["skillCooldown", 0.9]] },
  { id: "mage_codex", name: "星火秘典", rarity: "exclusive", exclusive: "mage", text: "法师专属：范围伤害 +32%，技能冷却 -12%", effects: [["area", 1.32], ["skillCooldown", 0.88]] },
  { id: "rogue_veil", name: "影刃面纱", rarity: "exclusive", exclusive: "rogue", text: "盗贼专属：移速 +18%，吸血 +5%", effects: [["speed", 1.18], ["lifesteal", 0.05]] },
  { id: "dragon_core", name: "龙核遗装", rarity: "mythic", text: "神话：攻击、范围、投射物全部 +18%，Boss 额外掉落", effects: [["damage", 1.18], ["area", 1.18], ["projectile", 1.18], ["bossLoot", 1]] },
  // ---- 装备联动扩充（纯局内）：套装部件 / 联动散件 / 诅咒深化 ----
  { id: "sunforged_greaves", name: "日铸战靴", rarity: "set", set: "日铸", text: "日铸套装：防御 +4%，移速 +6%。集齐 2 件攻击 +12%，4 件技能冷却 -12%、防御 +5%", effects: [["defense", 0.04], ["speed", 1.06], ["set", "sunforged"]] },
  { id: "assassin_eye", name: "刺客义眼", rarity: "rare", text: "暴击率 +8%（与影刃刻痕叠加，总上限 60%）", effects: [["crit", 0.08]] },
  { id: "executioner_seal", name: "处决印", rarity: "legendary", text: "暴击率 +10%，暴击伤害 +30%", effects: [["crit", 0.1], ["critDamage", 0.3]] },
  { id: "twin_chamber", name: "双联弹仓", rarity: "legendary", text: "投射物 +1（与双生弹道叠加，总上限 +3，每发伤害 -15%）", effects: [["extraProjectiles", 1]] },
  { id: "rail_spike", name: "贯轨钉", rarity: "rare", text: "投射物穿透 +1（与穿影针叠加）", effects: [["pierce", 1]] },
  { id: "wisp_lantern_core", name: "影火灯芯", rarity: "rare", text: "召唤物伤害 +25%（影分身/影火精灵）", effects: [["summon", 0.25]] },
  { id: "puppet_strings", name: "傀儡丝", rarity: "rare", text: "召唤物伤害 +20%，攻击冷却 -4%", effects: [["summon", 0.2], ["cooldown", 0.96]] },
  { id: "ancestral_tablet", name: "祖影牌位", rarity: "legendary", text: "召唤物伤害 +45%，最大生命 +16", effects: [["summon", 0.45], ["hp", 16]] },
  { id: "elemental_prism", name: "四象棱镜", rarity: "legendary", text: "元素效果 +40%（燃烧/毒伤/雷弧/减速，强化元素天赋与元素武器）", effects: [["element", 0.4]] },
  { id: "cursed_glass_heart", name: "玻璃心脏", rarity: "cursed", text: "诅咒：暴击率 +18%，但最大生命 -20、受到伤害 +8%", effects: [["crit", 0.18], ["hp", -20], ["curseDamage", 0.08]] },
  { id: "cursed_wind_chime", name: "逆风铃", rarity: "cursed", text: "诅咒：移速 +18%、攻击冷却 -12%，但所有敌人移速 +8%", effects: [["speed", 1.18], ["cooldown", 0.88], ["curseEnemySpeed", 0.08]] },
  { id: "cursed_blood_orb", name: "渴血宝珠", rarity: "cursed", text: "诅咒：攻击 +25%、吸血 +6%，但受到伤害 +12%", effects: [["damage", 1.25], ["lifesteal", 0.06], ["curseDamage", 0.12]] }
];


// ---------- 装备联动（纯局内）：主题套装 2/4 件 + 武器/天赋联动 + 诅咒净化 ----------
// 散件按主题归入套装；套装效果只在本局生效，集齐 2 件 / 4 件各触发一档（只触发一次）。
const GEAR_SETS = {
  sunforged: { name: "日铸", icon: "☀️", color: "#f3c969", theme: "攻防均衡",
    pieces: ["sunforged_helm", "sunforged_plate", "sunforged_saber", "sunforged_greaves"],
    bonus2: "攻击 +12%", bonus4: "技能冷却 -12%，防御 +5%",
    apply2: p => { p.damage *= 1.12; },
    apply4: p => { p.skillCooldownBonus = Math.max(0.45, (p.skillCooldownBonus || 1) * 0.88); p.defense = clamp(p.defense + 0.05, 0, 0.6); } },
  shadowblade: { name: "影刃", icon: "🗡️", color: "#f08ac1", theme: "暴击流",
    pieces: ["ashen_blade", "wolf_fang", "moon_splinter", "ruby_trigger", "assassin_eye"],
    bonus2: "暴击率 +8%", bonus4: "暴击率 +4%，暴击伤害 +35%",
    apply2: p => { p.gearCritChance = (p.gearCritChance || 0) + 0.08; },
    apply4: p => { p.gearCritChance = (p.gearCritChance || 0) + 0.04; p.gearCritDamage = (p.gearCritDamage || 0) + 0.35; } },
  elements: { name: "四象", icon: "🔥", color: "#ff8a3d", theme: "元素流",
    pieces: ["cinder_oil", "ember_core", "magma_bead", "frozen_spur", "deep_orb"],
    bonus2: "元素效果 +35%（燃烧/毒伤/雷弧/减速）", bonus4: "元素效果再 +35%，范围伤害 +12%",
    apply2: p => { p.gearElementPower = (p.gearElementPower || 0) + 0.35; },
    apply4: p => { p.gearElementPower = (p.gearElementPower || 0) + 0.35; p.areaBonus = (p.areaBonus || 1) * 1.12; } },
  bloodmoon: { name: "血月", icon: "🩸", color: "#d96a8a", theme: "吸血续航",
    pieces: ["vampire_fang", "scarlet_signet", "blood_chalice", "blood_drinker"],
    bonus2: "吸血 +4%", bonus4: "吸血 +4%，攻击 +10%",
    apply2: p => { p.lifeSteal = clamp((p.lifeSteal || 0) + 0.04, 0, 0.25); },
    apply4: p => { p.lifeSteal = clamp((p.lifeSteal || 0) + 0.04, 0, 0.25); p.damage *= 1.1; } },
  aegis: { name: "影盾", icon: "🛡️", color: "#8fd7ff", theme: "护盾防御",
    pieces: ["turtle_shell", "bone_guard", "wyrm_scale", "thorn_corset", "grave_armor"],
    bonus2: "防御减伤 +6%", bonus4: "最大生命 +30 并回复 30，防御 +4%",
    apply2: p => { p.defense = clamp(p.defense + 0.06, 0, 0.6); },
    apply4: p => { p.maxHp += 30; p.hp = Math.min(p.maxHp, p.hp + 30); p.defense = clamp(p.defense + 0.04, 0, 0.6); } },
  summon: { name: "唤影", icon: "👥", color: "#b878ff", theme: "召唤流",
    pieces: ["tiny_totem", "bone_flute", "oracle_eye", "wisp_lantern_core", "puppet_strings"],
    bonus2: "召唤物伤害 +35%（影分身/影火精灵）", bonus4: "召唤物伤害再 +45%，召唤射速提升",
    apply2: p => { p.gearSummonPower = (p.gearSummonPower || 0) + 0.35; },
    apply4: p => { p.gearSummonPower = (p.gearSummonPower || 0) + 0.45; } },
  swift: { name: "疾风", icon: "💨", color: "#6fd68a", theme: "移速闪避",
    pieces: ["wind_boots", "rat_tail", "phantom_cloak", "hawk_feather", "mercury_boot"],
    bonus2: "移动速度 +8%", bonus4: "移动速度 +6%，闪避/格挡冷却 -25%",
    apply2: p => { p.speed = Math.min(5.6, p.speed * 1.08); },
    apply4: p => { p.speed = Math.min(5.6, p.speed * 1.06); p.gearDodgeCdMult = 0.75; } },
  starcycle: { name: "星环", icon: "🔔", color: "#ffe7a8", theme: "技能冷却",
    pieces: ["copper_watch", "rift_hourglass", "clock_spring", "silver_needle", "goblin_sprocket"],
    bonus2: "技能冷却 -10%", bonus4: "技能冷却再 -12%，攻击冷却 -8%",
    apply2: p => { p.skillCooldownBonus = Math.max(0.45, (p.skillCooldownBonus || 1) * 0.9); },
    apply4: p => { p.skillCooldownBonus = Math.max(0.45, (p.skillCooldownBonus || 1) * 0.88); p.cooldownMult = Math.max(0.45, (p.cooldownMult || 1) * 0.92); } },
  curse: { name: "诅咒", icon: "☠️", color: "#ff4f6d", theme: "诅咒流（高风险）",
    pieces: ["cursed_crown", "hungry_relic", "broken_hourglass", "cursed_glass_heart", "cursed_wind_chime"],
    bonus2: "攻击 +15%，但受到伤害 +5%", bonus4: "攻击 +18%、吸血 +5%，但受到伤害再 +5%",
    apply2: p => { p.damage *= 1.15; p.curseDamageTaken = (p.curseDamageTaken || 0) + 0.05; },
    apply4: p => { p.damage *= 1.18; p.lifeSteal = clamp((p.lifeSteal || 0) + 0.05, 0, 0.25); p.curseDamageTaken = (p.curseDamageTaken || 0) + 0.05; } }
};
const GEAR_SET_OF_ITEM = {};
for (const [setId, set] of Object.entries(GEAR_SETS)) for (const id of set.pieces) GEAR_SET_OF_ITEM[id] = setId;
function gearSetIdOf(item) { return item ? (GEAR_SET_OF_ITEM[item.id] || null) : null; }
function gearSetCount(setId, p = state.player) {
  if (!p) return 0;
  return state.inventory.filter(item => GEAR_SET_OF_ITEM[item.id] === setId).length;
}
function effectiveCritChance(p = state.player) {
  return Math.min(0.6, (p?.critChance || 0.05) + (p?.gearCritChance || 0));
}
function gearExtraProjectiles(p = state.player) {
  return Math.min(3, talentStacks("twin_trajectory", p) + (p?.gearExtraProjectiles || 0));
}
function gearPierce(p = state.player) {
  return talentStacks("piercing_shadow", p) + (p?.gearPierce || 0);
}
function itemSynergyTags(item) {
  const tags = new Set();
  const setId = gearSetIdOf(item);
  if (setId) tags.add(setId);
  for (const [type] of item.effects || []) {
    if (type === "crit" || type === "critDamage") tags.add("crit");
    if (type === "element") tags.add("elements");
    if (type === "summon") tags.add("summon");
    if (type === "extraProjectiles") tags.add("multishot");
    if (type === "pierce") tags.add("pierce");
    if (type === "lifesteal") tags.add("bloodmoon");
    if (type === "curseDamage" || type === "curseEnemySpeed") tags.add("curse");
    if (type === "skillCooldown") tags.add("starcycle");
    if (type === "defense") tags.add("aegis");
    if (type === "speed") tags.add("swift");
  }
  if (item.rarity === "cursed") tags.add("curse");
  return [...tags];
}
// 装备卡联动提示：与当前构筑（套装进度/天赋/武器）怎么联动
function itemSynergyHints(item, p = state.player) {
  if (!p) return [];
  const hints = [];
  const setId = gearSetIdOf(item);
  if (setId) {
    const set = GEAR_SETS[setId];
    const have = gearSetCount(setId, p);
    const after = have + 1;
    if (after === 2) hints.push(`✨ 选后集齐${set.name}套 2 件：${set.bonus2}`);
    else if (after === 4) hints.push(`✨ 选后集齐${set.name}套 4 件：${set.bonus4}`);
    else if (have >= 4) hints.push(`${set.icon} ${set.name}套已集齐 4 件（当前 ${have} 件）`);
    else if (have >= 2) hints.push(`${set.icon} ${set.name}套 ${have}→${after} 件，差 ${4 - after} 件触发 4 件套`);
    else if (have === 1) hints.push(`${set.icon} 与${set.name}套差 1 件触发 2 件套`);
    else hints.push(`${set.icon} ${set.name}套（${set.theme}）首件，集齐 2/4 件有套装效果`);
  }
  const tags = itemSynergyTags(item);
  const weapon = currentWeapon(p);
  if ((tags.includes("crit") || setId === "shadowblade") && talentStacks("crit_edge", p))
    hints.push(`🎯 与天赋「影刃刻痕」×${talentStacks("crit_edge", p)} 联动，当前暴击 ${Math.round(effectiveCritChance(p) * 100)}%`);
  if (tags.includes("elements") && (talentStacks("ember_brand", p) || talentStacks("frost_bind", p) || talentStacks("venom_sac", p) || talentStacks("arc_chain", p) || weapon.element))
    hints.push(`🔥 强化你的${weapon.element ? "元素武器" : "元素天赋"}（元素效果 +${Math.round((p.gearElementPower || 0) * 100)}%→更高）`);
  if (tags.includes("summon") && (talentStacks("shadow_sentinel", p) || weapon.mode === "summon"))
    hints.push(`👥 强化你的${weapon.mode === "summon" ? "影火精灵" : "影分身哨卫"}`);
  if (tags.includes("multishot") && talentStacks("twin_trajectory", p))
    hints.push(`🔱 与天赋「双生弹道」叠加（投射物总上限 +3）`);
  if (tags.includes("pierce") && talentStacks("piercing_shadow", p))
    hints.push(`📌 与天赋「穿影针」叠加穿透`);
  if (tags.includes("curse") && state.inventory.some(i => i.rarity === "cursed"))
    hints.push(`☠️ 诅咒流构筑中（已有 ${state.inventory.filter(i => i.rarity === "cursed").length} 件诅咒装备）`);
  return hints.slice(0, 3);
}
// 净化一件诅咒装备：移除其负面（受伤加深/敌人加速/生命上限惩罚/移速惩罚），保留正面与套装件数
function purifiableCursedItems(p = state.player) {
  return state.inventory.filter(item => item.rarity === "cursed" && !item.purified);
}
function purifyCursedItem(item = purifiableCursedItems()[0], p = state.player) {
  if (!item || !p || item.purified) return null;
  for (const [type, value] of item.effects || []) {
    if (type === "curseDamage") p.curseDamageTaken = Math.max(0, (p.curseDamageTaken || 0) - value);
    if (type === "curseEnemySpeed") p.curseEnemySpeed = Math.max(0, (p.curseEnemySpeed || 0) - value);
    if (type === "hp" && value < 0) { p.maxHp += -value; p.hp = Math.min(p.maxHp, p.hp + -value); }
    if (type === "speed" && value < 1) p.speed = Math.min(5.6, p.speed / value);
    if (type === "defense" && value < 0) p.defense = clamp(p.defense - value, 0, 0.6);
  }
  item.purified = true;
  return item;
}
function checkGearSetBonuses(p = state.player) {
  if (!p) return [];
  if (!p.sets) p.sets = {};
  if (!p.setTiersApplied) p.setTiersApplied = {};
  const triggered = [];
  for (const [setId, set] of Object.entries(GEAR_SETS)) {
    const count = gearSetCount(setId, p);
    p.sets[setId] = count;
    for (const tier of [2, 4]) {
      const key = `${setId}:${tier}`;
      if (count >= tier && !p.setTiersApplied[key]) {
        p.setTiersApplied[key] = true;
        set[tier === 2 ? "apply2" : "apply4"](p);
        triggered.push({ setId, tier, text: tier === 2 ? set.bonus2 : set.bonus4 });
      }
    }
  }
  return triggered;
}

const PASSIVE_ITEMS = ITEM_SPECS.map(spec => ({
  ...spec,
  apply: player => applyItemEffects(player, spec.effects, spec)
}));

function applyItemEffects(player, effects, spec = {}) {
  for (const [type, value] of effects) {
    if (type === "damage") player.damage *= value;
    if (type === "speed") player.speed = Math.min(5.6, player.speed * value);
    if (type === "defense") player.defense = clamp(player.defense + value, 0, 0.6);
    if (type === "cooldown") player.cooldownMult = Math.max(0.45, (player.cooldownMult || 1) * value);
    if (type === "projectile") player.projectileBonus = (player.projectileBonus || 1) * value;
    if (type === "area") player.areaBonus = (player.areaBonus || 1) * value;
    if (type === "luck") player.luck = (player.luck || 0) + value;
    if (type === "score") player.scoreBonus = (player.scoreBonus || 1) * value;
    if (type === "lifesteal") player.lifeSteal = clamp((player.lifeSteal || 0) + value, 0, 0.25);
    if (type === "curseDamage") player.curseDamageTaken = (player.curseDamageTaken || 0) + value;
    if (type === "skillCooldown") player.skillCooldownBonus = Math.max(0.45, (player.skillCooldownBonus || 1) * value);
    if (type === "crit") player.gearCritChance = (player.gearCritChance || 0) + value;
    if (type === "critDamage") player.gearCritDamage = (player.gearCritDamage || 0) + value;
    if (type === "element") player.gearElementPower = (player.gearElementPower || 0) + value;
    if (type === "summon") player.gearSummonPower = (player.gearSummonPower || 0) + value;
    if (type === "extraProjectiles") player.gearExtraProjectiles = Math.min(3, (player.gearExtraProjectiles || 0) + value);
    if (type === "pierce") player.gearPierce = (player.gearPierce || 0) + value;
    if (type === "curseEnemySpeed") player.curseEnemySpeed = (player.curseEnemySpeed || 0) + value;
    if (type === "set") { /* 套装件数与 2/4 件效果由 checkGearSetBonuses 按背包统一结算 */ }
    if (type === "hp") {
      player.maxHp = Math.max(35, player.maxHp + value);
      player.hp = Math.min(player.hp + Math.max(0, value), player.maxHp);
    }
    if (type === "heal") player.hp = Math.min(player.maxHp, player.hp + value);
    if (type === "bossLoot") player.extraBossLoot = true;
  }
}

const BOSS_TYPES = [
  { id: "bone_king", name: "骨塔守卫", color: "#f0e4c0", accent: "#7b6d54", shape: "crown", pattern: "radial", r: 35, speed: 0.82, desc: "骨矛、骨刺环、骨牢" },
  { id: "crimson_witch", name: "猩红巫王", color: "#ff4f6d", accent: "#7a1435", shape: "horns", pattern: "triple", r: 32, speed: 0.92, desc: "血弹、血矛、血仪式" },
  { id: "well_maw", name: "深井吞噬者", color: "#4ecdc4", accent: "#143f4a", shape: "maw", pattern: "mines", r: 40, speed: 0.68, desc: "水弹、深井雷、巨口脉冲" },
  { id: "clockwork_saint", name: "钟械圣徒", color: "#f3c969", accent: "#8b5f2a", shape: "gear", pattern: "cross", r: 34, speed: 0.74, desc: "齿轮弹、十字阵、旋转锯" },
  { id: "plague_hive", name: "瘟疫虫巢", color: "#9bd06a", accent: "#315026", shape: "hive", pattern: "summon", r: 38, speed: 0.62, desc: "毒种、虫群、瘟疫云" },
  { id: "storm_eye", name: "暴风独眼", color: "#8fd7ff", accent: "#25577a", shape: "eye", pattern: "spiral", r: 33, speed: 1.02, desc: "雷弹、螺旋风暴、风眼" },
  { id: "mirror_duelist", name: "镜面决斗者", color: "#d8b8ff", accent: "#5b3b7a", shape: "diamond", pattern: "fan", r: 31, speed: 1.12, desc: "镜弹、扇刃、闪光斩" },
  { id: "lava_golem", name: "熔炉巨像", color: "#ff8a3d", accent: "#632312", shape: "golem", pattern: "eruption", r: 43, speed: 0.58, desc: "熔岩弹、火山石、地火标记" },
  { id: "frost_queen", name: "霜冠女王", color: "#b6e7ff", accent: "#4b83a6", shape: "queen", pattern: "star", r: 32, speed: 0.86, desc: "冰弹、星晶、霜花爆" },
  { id: "void_dragon", name: "虚空古龙", color: "#b878ff", accent: "#2a123d", shape: "dragon", pattern: "void", r: 42, speed: 0.96, desc: "虚空球、环爆、穿刺射线" }
];

const MAX_ENEMY_PROJECTILES = 36; // 弹幕密度上限：密但有缝
function fireEnemyShot(enemy, vx, vy, options = {}) {
  const enemyShots = state.projectiles.reduce((n, pr) => n + (pr.owner === "enemy" ? 1 : 0), 0);
  const cap = state.roomModifier === "barrage" ? MAX_ENEMY_PROJECTILES + 8 : MAX_ENEMY_PROJECTILES;
  if (enemyShots >= cap) return false;
  state.projectiles.push({
    owner: "enemy",
    type: options.type || "bossShot",
    pattern: options.pattern || enemy.pattern || "shot",
    x: enemy.x,
    y: enemy.y,
    vx,
    vy,
    // Boss 弹统一最小半径 + 粉/橙高对比色 + 白芯描边（绘制层），和玩家弹幕区分
    r: enemy.boss ? Math.max(6, options.r || 7) : (options.r || 7),
    damage: enemy.damage * (options.damageScale || 0.6),
    life: options.life || 2400,
    age: 0,
    color: options.color || (enemy.boss ? ((options.type === "bossMine") ? "#ffb14a" : "#ff5fd2") : enemy.color)
  });
  return true;
}

function fireRadial(enemy, count, speed, offset = 0, options = {}) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + offset;
    fireEnemyShot(enemy, Math.cos(angle) * speed, Math.sin(angle) * speed, options);
  }
}

function spawnBossMinion(enemy) {
  const minions = state.enemies.filter(e => !e.boss && e.hp > 0).length + state.spawnWarnings.length;
  if (minions >= 4) return false; // Boss 召唤上限，防滚雪球
  const angle = Math.random() * Math.PI * 2;
  const minion = makeEnemy("chaser", enemy.x + Math.cos(angle) * 72, enemy.y + Math.sin(angle) * 72, { hpScale: 0.62, damageScale: 0.7 });
  minion.color = enemy.accent || minion.color;
  state.enemies.push(minion);
  return true;
}

function bossCharge(enemy, toP, distance = 115) {
  // 不再瞬移贴脸：预警后沿锁定方向冲刺（方向在预警开始时已锁定，可侧移躲开），
  // 伤害走普通接触判定（冲刺中 ×1.15），不再有额外瞬时结算。
  enemy.aiMode = "bossDash";
  enemy.aiTimer = 340;
  enemy.dashX = toP.x;
  enemy.dashY = toP.y;
  enemy.dashSpeed = distance / (340 / 16.67);
  state.effects.push({ type: "chargeTrail", x: enemy.x, y: enemy.y, x2: enemy.x + toP.x * distance, y2: enemy.y + toP.y * distance, r: enemy.r, life: 380, age: 0, color: enemy.color, pattern: enemy.pattern });
}

function bossGroundAoE(enemy, x, y, radius = 86, delay = 850) {
  radius = Math.min(radius, 104);
  delay = Math.max(delay, 800); // 地面技预警统一 ≥0.8 秒，给走位反应时间
  state.effects.push({
    type: "groundAoE",
    x: clamp(x, WALL + radius * 0.4, W - WALL - radius * 0.4),
    y: clamp(y, WALL + radius * 0.4, H - WALL - radius * 0.4),
    r: radius,
    life: delay + 360,
    triggerAt: delay,
    triggered: false,
    damage: enemy.damage * 0.9,
    age: 0,
    color: enemy.color,
    pattern: enemy.pattern
  });
}

// ---------- 局内房间事件池（纯局内，无局外成长） ----------
// 事件房不再进房直接弹窗结算：房间中央有可交互物件/NPC，走近按 G（或点「互」）
// 打开选项面板，代价与收益写清，可拒绝离开；挑战/机关型在房间内实际进行。
// 同一局尽量不重复（state.seenEvents），章节越深代价与奖励越高。
function eventChapter() { return chapterIndexForRoom(); }
function eventScale() { return 1 + eventChapter() * 0.35; }
function activeRunBuffs() {
  return (state.runBuffs || []).filter(b => state.room <= b.expiresRoom);
}
function addRunBuff(buff) {
  if (!state.runBuffs) state.runBuffs = [];
  state.runBuffs = state.runBuffs.filter(b => b.id !== buff.id);
  state.runBuffs.push({ ...buff, expiresRoom: (eventChapter() + 1) * ROOMS_PER_CHAPTER });
}
function eventHeal(amount) {
  const p = state.player;
  const before = p.hp;
  p.hp = Math.min(p.maxHp, p.hp + amount);
  burst(p.x, p.y, "#8fe3b0", 18);
  return Math.round(p.hp - before);
}
function eventHurt(amount) {
  const p = state.player;
  const dealt = Math.min(Math.max(0, p.hp - 1), amount); // 事件代价不直接致死
  p.hp -= dealt;
  state.hurtFlashUntil = now() + 220;
  burst(p.x, p.y, "#ff4f6d", 14);
  sfx("hurt");
  return Math.round(dealt);
}
function eventSpendScore(cost) {
  if (state.score < cost) return false;
  state.score -= cost;
  return true;
}
function grantSpecificTalent(id) {
  const p = state.player;
  const talent = TALENT_BY_ID[id];
  if (!talent) return "符文暗淡下去，什么也没发生。";
  if (!p.talents) p.talents = {};
  if ((p.talents[id] || 0) >= talent.max) { gainXp(40); return `「${talent.name}」已满层，转化为 40 经验。`; }
  p.talents[id] = (p.talents[id] || 0) + 1;
  talent.apply(p);
  renderTalents();
  return `获得天赋「${talent.icon} ${talent.name}」（${p.talents[id]}/${talent.max} 层）。`;
}
function eventPrice(base) { return Math.round(base * (1 + eventChapter() * 0.25) / 10) * 10; }

const EVENT_DEFS = [
  {
    id: "blood_altar", name: "血月祭坛", icon: "🩸", kind: "抉择", color: "#ff4f6d", weight: 10,
    desc: () => `祭坛上的血月纹路微微发亮。它接受鲜血，也回赠力量。（第${eventChapter() + 1}章代价与收益已提升）`,
    options: () => {
      const cost = Math.round(16 * eventScale());
      const p = state.player;
      return [
        { id: "blood_damage", label: `献出 ${cost} 生命`, desc: `攻击力 +${Math.round(18 * eventScale())}%（本局）`, disabled: p.hp <= cost + 4,
          apply: () => { eventHurt(cost); p.damage *= 1 + 0.18 * eventScale(); return `你献血点亮祭坛，攻击力提升 ${Math.round(18 * eventScale())}%（本局）。`; } },
        { id: "blood_talent", label: `献出 ${cost + 6} 生命`, desc: "获得一次天赋三选一", disabled: p.hp <= cost + 10,
          apply: () => { eventHurt(cost + 6); state.pendingTalentChoices += 1; return "血月垂下光柱，你感到新的流派在体内成形。"; } }
      ];
    }
  },
  {
    id: "quiet_spring", name: "宁静泉水", icon: "⛲", kind: "增益", color: "#8fd7ff", weight: 10,
    desc: () => "清澈的泉水驱散疲惫。喝下、浸泡，或装一瓶带走，只能选一种。",
    options: () => [
      { id: "drink", label: "痛饮泉水", desc: "回复 40% 最大生命",
        apply: () => `泉水甘甜，你回复了 ${eventHeal(state.player.maxHp * 0.4)} 生命。` },
      { id: "soak", label: "浸泡疗伤", desc: "回复 20%，且本章防御减伤 +12%",
        apply: () => { const h = eventHeal(state.player.maxHp * 0.2); addRunBuff({ id: "spring_guard", name: "泉水护体", icon: "⛲", defenseAdd: 0.12 }); return `你回复 ${h} 生命，并获得「泉水护体」：本章防御减伤 +12%。`; } },
      ...(purifiableCursedItems().length ? [{ id: "purify_spring", label: "以泉水净化诅咒", desc: `回复 15%，并移除「${purifiableCursedItems()[0].name}」的负面效果`,
        apply: () => { const h = eventHeal(state.player.maxHp * 0.15); const item = purifyCursedItem(); renderInventory(); renderStats();
          return `泉水洗净了「${item.name}」的诅咒（负面移除，正面与套装保留），你回复 ${h} 生命。`; } }] : []),
      { id: "bottle", label: "装瓶带走", desc: "回复 18%，经验 +45",
        apply: () => { const h = eventHeal(state.player.maxHp * 0.18); gainXp(45); return `你回复 ${h} 生命，泉水中的星光化作 45 经验。`; } }
    ]
  },
  {
    id: "cursed_chest", name: "诅咒宝箱", icon: "🧰", kind: "诅咒", color: "#b878ff", weight: 9,
    desc: () => "宝箱缝里透出紫光，锁孔像一只眼睛。开箱有装备，但诅咒会刻进下一道门。",
    options: () => [
      { id: "open", label: "直接开箱", desc: "获得装备选择；下一房间敌人生命 +20%（仅下一房）",
        apply: () => { addLootChoices(1, true); state.nextRoomCurse = 1.2; return "宝箱吐出装备，也把诅咒刻进了下一道门（下一房敌人生命 +20%）。"; } },
      { id: "pry", label: "强行撬锁", desc: "受 12 点伤害；获得 2 件装备二选一，诅咒减半（下一房敌人 +10%）",
        apply: () => { eventHurt(12); addLootChoices(2, true); state.nextRoomCurse = 1.1; return "锁舌崩断划伤了你，但箱底藏着更好的东西（下一房敌人生命 +10%）。"; } }
    ]
  },
  {
    id: "wandering_smith", name: "流浪铁匠", icon: "🔨", kind: "NPC", color: "#ffb14a", weight: 9,
    desc: () => `铁匠的影子在炉火边忙碌。「打磨、精锻、净化诅咒，还是换把趁手的？」当前武器：${currentWeapon().icon} ${currentWeapon().name}${purifiableCursedItems().length ? `；你有 ${purifiableCursedItems().length} 件未净化的诅咒装备` : ""}。`,
    options: () => {
      const forgeCost = eventPrice(250), swapCost = eventPrice(200);
      return [
        { id: "polish", label: "免费打磨", desc: "攻击冷却 -8%，攻击力 +8%（本局）",
          apply: () => { const p = state.player; p.cooldownMult = Math.max(0.45, (p.cooldownMult || 1) * 0.92); p.damage *= 1.08; return "铁匠敲出火星，你的武器更顺手了（冷却 -8%，攻击 +8%）。"; } },
        { id: "forge", label: `精锻武器（${forgeCost} 分）`, desc: "攻击力 +16%，攻击冷却 -6%（本局）", disabled: state.score < forgeCost,
          apply: () => { eventSpendScore(forgeCost); const p = state.player; p.damage *= 1.16; p.cooldownMult = Math.max(0.45, (p.cooldownMult || 1) * 0.94); return `你付了 ${forgeCost} 分精锻武器，锋芒逼人（攻击 +16%，冷却 -6%）。`; } },
        ...(purifiableCursedItems().length ? [{ id: "purify", label: `净化诅咒装备（${eventPrice(220)} 分）`,
          desc: `移除「${purifiableCursedItems()[0].name}」的负面效果，保留正面与套装件数`,
          disabled: state.score < eventPrice(220),
          apply: () => { eventSpendScore(eventPrice(220)); const item = purifyCursedItem(); renderInventory(); renderStats();
            return `铁匠以炉火净化了「${item.name}」：负面效果已移除，正面效果与套装件数保留。`; } }] : []),
        { id: "swap", label: `以旧换新（${swapCost} 分）`, desc: "随机掉落一把稀有以上武器，拾取替换", disabled: state.score < swapCost,
          apply: () => { eventSpendScore(swapCost); maybeDropWeapon("treasure", W / 2 + 90, H / 2 + 40); return "铁匠从箱底抽出一把武器扔在地上，走近按 G 拾取。"; } }
      ];
    }
  },
  {
    id: "shadow_merchant", name: "影子商人", icon: "🎩", kind: "商人", color: "#f3c969", weight: 9,
    desc: () => `影子商人摊开斗篷，货物在暗处发亮。只收本局分数，你现在有 ${state.score} 分。可以多买，买完点「离开」。`,
    options: () => {
      const data = state.eventRoom.data;
      if (!data.stock) data.stock = { heal: 2, item: 1, weapon: 1, xp: 2 };
      const price = { heal: eventPrice(150), item: eventPrice(300), weapon: eventPrice(450), xp: eventPrice(200) };
      const buy = (key, fn) => () => {
        if (!eventSpendScore(price[key])) return { keepOpen: true, message: "分数不够，商人摇了摇头。" };
        data.stock[key] -= 1;
        return { keepOpen: true, message: fn() };
      };
      return [
        { id: "buy_heal", label: `回血药剂（${price.heal} 分，剩 ${data.stock.heal}）`, desc: "回复 40% 最大生命", disabled: !data.stock.heal || state.score < price.heal,
          apply: buy("heal", () => `药剂下肚，你回复了 ${eventHeal(state.player.maxHp * 0.4)} 生命。`) },
        { id: "buy_item", label: `装备盲盒（${price.item} 分，剩 ${data.stock.item}）`, desc: "获得装备选择（先选装备再继续购物）", disabled: !data.stock.item || state.score < price.item,
          apply: buy("item", () => { addLootChoices(1, true); return "盲盒打开，先选一件装备或点「放弃装备」。"; }) },
        { id: "buy_weapon", label: `武器盲盒（${price.weapon} 分，剩 ${data.stock.weapon}）`, desc: "随机稀有以上武器掉在地上", disabled: !data.stock.weapon || state.score < price.weapon,
          apply: buy("weapon", () => { maybeDropWeapon("treasure", W / 2 + 110, H / 2 + 60); return "武器盲盒落地，走近按 G 拾取。"; }) },
        { id: "buy_xp", label: `经验卷轴（${price.xp} 分，剩 ${data.stock.xp}）`, desc: "经验 +60", disabled: !data.stock.xp || state.score < price.xp,
          apply: buy("xp", () => { gainXp(60); return "卷轴化作星光，经验 +60。"; }) }
      ];
    }
  },
  {
    id: "gambler_chest", name: "赌徒宝箱", icon: "🎲", kind: "赌博", color: "#ffd166", weight: 8,
    desc: () => "箱盖上刻着骰子：装备、武器、回血，或者什么都没有。赌不赌由你。",
    options: () => {
      const cost = eventPrice(200);
      const gamble = () => {
        const roll = Math.random();
        if (roll < 0.38) { addLootChoices(1, true); return "🎉 中奖！宝箱里是装备，先选一件或放弃。"; }
        if (roll < 0.66) { maybeDropWeapon("elite", W / 2 + 90, H / 2 + 40); return "🎉 中奖！一把武器弹了出来，走近按 G 拾取。"; }
        if (roll < 0.86) { const h = eventHeal(state.player.maxHp * 0.3); state.score += 300; return `小赚：回复 ${h} 生命，还捡到 300 分的影币。`; }
        eventHurt(14);
        return "💥 箱底的机关扎了你一下（-14 生命），里面空空如也。";
      };
      return [
        { id: "gamble_score", label: `花 ${cost} 分开箱`, desc: "38% 装备 / 28% 武器 / 20% 回血+300分 / 14% 机关受伤", disabled: state.score < cost,
          apply: () => { eventSpendScore(cost); return gamble(); } },
        { id: "gamble_blood", label: "献 15 生命开箱", desc: "同上概率，但不花分数", disabled: state.player.hp <= 20,
          apply: () => { eventHurt(15); return gamble(); } }
      ];
    }
  },
  {
    id: "elite_ambush", name: "精英围攻", icon: "◆", kind: "挑战", color: "#ffb14a", weight: 8,
    desc: () => "房间四角的影子蠢蠢欲动。主动迎战精英围攻，胜者拿装备和武器；也可以直接离开。",
    options: () => [
      { id: "fight", label: "迎战精英围攻", desc: "2 波精英怪；奖励：装备选择 + 必掉武器",
        apply: () => ({ challenge: {
          kind: "elite",
          waves: [
            [{ kind: "shield", elite: true, affix: "shielded", x: 860, y: 320, combo: "精英带队" }, { kind: "shooter", elite: true, affix: "swift", x: 1060, y: 200 }, { kind: "bomber", x: 820, y: 450 }],
            [{ kind: "charger", elite: true, affix: "swift", x: 940, y: 140, combo: "虚空围猎" }, { kind: "scatter", elite: true, affix: "frenzy", x: 1040, y: 420 }, { kind: "healer", x: 1100, y: 320 }]
          ],
          onSuccess: () => { addLootChoices(1, true); maybeDropWeapon("elite", W / 2, H / 2 + 60); return "精英围攻被击退！装备与武器掉落在房间里。"; }
        }, message: "影子扑了出来——精英围攻开始！清完所有波次拿奖励，走近祭坛可放弃。" }) }
    ]
  },
  {
    id: "timed_trial", name: "限时试炼", icon: "⏳", kind: "挑战", color: "#8fd7ff", weight: 8,
    desc: () => "沙漏倒悬在半空。45 秒内清掉试炼敌群，奖励一次天赋三选一；超时则试炼消散。",
    options: () => [
      { id: "trial", label: "开始限时试炼", desc: "45 秒清怪；奖励：天赋三选一 + 经验",
        apply: () => ({ challenge: {
          kind: "timed", timeLimit: 45000,
          waves: [
            [{ kind: "charger", x: 900, y: 130, combo: "双翼包抄" }, { kind: "charger", x: 900, y: 510 }, { kind: "chaser", x: 800, y: 320 }, { kind: "bomber", x: 860, y: 220 }],
            [{ kind: "shield", x: 820, y: 320, combo: "医者后援" }, { kind: "healer", x: 1080, y: 320 }, { kind: "scatter", x: 1020, y: 170 }, { kind: "assassin", x: 720, y: 500 }]
          ],
          onSuccess: () => { state.pendingTalentChoices += 1; gainXp(40); return "试炼通过！沙漏碎成星光，你获得一次天赋三选一。"; },
          onFail: () => { gainXp(20); return "沙漏流尽，试炼敌群消散。你只带走 20 经验的感悟。"; }
        }, message: "沙漏开始流动——45 秒内清完两波敌人！" }) }
    ]
  },
  {
    id: "trap_corridor", name: "机关回廊", icon: "⚙️", kind: "机关", color: "#9bd06a", weight: 8,
    desc: () => "三盏影灯散落在房间里，地面有周期喷发的影刺。踩亮全部影灯，机关核心会吐出装备。",
    options: () => [
      { id: "start_trap", label: "启动机关", desc: "踩亮 3 盏影灯（影刺周期伤害）；奖励：装备选择",
        apply: () => ({ puzzle: true, message: "机关启动！踩亮全部 3 盏影灯，小心地面影刺。走近机关核心可放弃。" }) }
    ]
  },
  {
    id: "blessing_altar", name: "祝福祭坛", icon: "✨", kind: "增益", color: "#fff0a8", weight: 9,
    desc: () => "祭坛洒下柔光。本章之内选一种祝福，离开本章后消散。",
    options: () => [
      { id: "bless_damage", label: "锋锐祝福", desc: "本章伤害 +18%",
        apply: () => { addRunBuff({ id: "bless_damage", name: "锋锐祝福", icon: "✨", damageMult: 1.18 }); return "锋锐祝福加身：本章伤害 +18%。"; } },
      { id: "bless_speed", label: "疾风祝福", desc: "本章移动速度 +15%，并回复 12% 生命",
        apply: () => { addRunBuff({ id: "bless_speed", name: "疾风祝福", icon: "💨", speedMult: 1.15 }); const h = eventHeal(state.player.maxHp * 0.12); return `疾风祝福加身：本章移速 +15%，回复 ${h} 生命。`; } },
      { id: "bless_guard", label: "磐石祝福", desc: "本章防御减伤 +12%",
        apply: () => { addRunBuff({ id: "bless_guard", name: "磐石祝福", icon: "🛡️", defenseAdd: 0.12 }); return "磐石祝福加身：本章防御减伤 +12%。"; } }
    ]
  },
  {
    id: "wandering_healer", name: "流浪医者", icon: "🩺", kind: "NPC", color: "#8fe3b0", weight: 9,
    desc: () => `医者提着药箱坐在墙边。「治伤，还是补补底子？」你现在 ${Math.ceil(state.player.hp)}/${Math.ceil(state.player.maxHp)} 生命，${state.score} 分。`,
    options: () => {
      const healCost = eventPrice(150), tonicCost = eventPrice(280);
      return [
        { id: "full_heal", label: `精细治疗（${healCost} 分）`, desc: "回复 60% 最大生命", disabled: state.score < healCost,
          apply: () => { eventSpendScore(healCost); return `医者手法娴熟，你回复了 ${eventHeal(state.player.maxHp * 0.6)} 生命。`; } },
        { id: "bandage", label: "免费包扎", desc: "回复 20% 生命，但分数 -80（不够则扣光）",
          apply: () => { state.score = Math.max(0, state.score - 80); return `简单包扎后你回复 ${eventHeal(state.player.maxHp * 0.2)} 生命，留下 80 分作谢礼。`; } },
        { id: "tonic", label: `强身药剂（${tonicCost} 分）`, desc: "最大生命 +22 并回复 22（本局）", disabled: state.score < tonicCost,
          apply: () => { eventSpendScore(tonicCost); const p = state.player; p.maxHp += 22; return `药剂下肚，最大生命 +22，回复 ${eventHeal(22)} 生命。`; } }
      ];
    }
  },
  {
    id: "weapon_exchange", name: "影子交换台", icon: "🔁", kind: "NPC", color: "#d8b8ff", weight: 8,
    desc: () => `交换台上刻着：以物易物，概不退换。当前武器 ${currentWeapon().icon} ${currentWeapon().name}，交出它随机换一把稀有以上武器。`,
    options: () => [
      { id: "exchange", label: "交出当前武器交换", desc: "随机换一把稀有/史诗/传说武器（可能不如现在的）",
        apply: () => {
          const p = state.player;
          const old = currentWeapon(p);
          const newId = rollWeaponId("treasure");
          p.weapons[p.activeWeapon] = newId;
          p.cooldown = getWeaponCooldown(p);
          updateWeaponHud(true);
          const nw = getWeapon(newId);
          return `交换完成：${old.icon} ${old.name} → ${nw.icon} ${nw.name}（${WEAPON_QUALITIES[nw.quality].name} · ${nw.desc}）。`;
        } },
      { id: "exchange_score", label: `花 ${eventPrice(350)} 分指定交换`, desc: "随机换一把史诗/传说武器", disabled: state.score < eventPrice(350),
        apply: () => {
          eventSpendScore(eventPrice(350));
          const p = state.player;
          const old = currentWeapon(p);
          const newId = rollWeaponId("boss");
          p.weapons[p.activeWeapon] = newId;
          p.cooldown = getWeaponCooldown(p);
          updateWeaponHud(true);
          const nw = getWeapon(newId);
          return `重金交换：${old.icon} ${old.name} → ${nw.icon} ${nw.name}（${WEAPON_QUALITIES[nw.quality].name} · ${nw.desc}）。`;
        } }
    ]
  },
  {
    id: "mimic_chest", name: "可疑宝箱", icon: "👁️", kind: "诅咒", color: "#ff9a5f", weight: 8,
    desc: () => "这只宝箱的锁孔在眨眼。它可能装着装备，也可能长着牙。",
    options: () => [
      { id: "open_mimic", label: "直接开箱（赌一把）", desc: "50% 装备选择 / 50% 宝箱怪战斗（胜奖励必掉武器）",
        apply: () => {
          if (Math.random() < 0.5) { addLootChoices(1, true); return "虚惊一场，箱里是装备，先选一件或放弃。"; }
          return { challenge: {
            kind: "mimic",
            waves: [[{ kind: "shield", elite: true }, { kind: "chaser" }, { kind: "chaser" }]],
            onSuccess: () => { maybeDropWeapon("elite", W / 2, H / 2 + 60); gainXp(30); return "宝箱怪被打散，吞下的武器吐了出来！"; }
          }, message: "宝箱长出獠牙扑了过来——是宝箱怪！打赢它拿武器。" };
        } },
      { id: "disarm", label: `小心拆解（${eventPrice(120)} 分）`, desc: "安全获得装备选择", disabled: state.score < eventPrice(120),
        apply: () => { eventSpendScore(eventPrice(120)); addLootChoices(1, true); return "你花钱买了平安，拆出装备选择。"; } }
    ]
  },
  {
    id: "ancient_rune", name: "古代符文", icon: "🔣", kind: "抉择", color: "#6fb7ff", weight: 8,
    desc: () => "三枚元素符文悬浮着。触碰一枚获得对应元素天赋一层，但会被元素反噬。",
    options: () => {
      const cost = Math.round(10 * eventScale());
      const rune = (id, label, desc) => ({ id, label, desc: `${desc}；受 ${cost} 点反噬伤害`,
        apply: () => { eventHurt(cost); return grantSpecificTalent(id); } });
      return [
        rune("ember_brand", "🔥 烬火符文", "烬火附着 +1 层"),
        rune("frost_bind", "❄️ 霜缚符文", "霜缚附着 +1 层"),
        rune("arc_chain", "⚡ 雷弧符文", "雷弧附着 +1 层")
      ];
    }
  },
  {
    id: "soul_contract", name: "献祭神龛", icon: "🕯️", kind: "诅咒", color: "#d96a8a", weight: 7,
    desc: () => "神龛低语着契约：力量从不免费。签下契约，本局生效，概不撤销。",
    options: () => [
      { id: "blood_pact", label: "血契", desc: "最大生命 -15，吸血 +6%（本局）", disabled: state.player.maxHp <= 60,
        apply: () => { const p = state.player; p.maxHp = Math.max(35, p.maxHp - 15); p.hp = Math.min(p.hp, p.maxHp); p.lifeSteal = Math.min(0.25, (p.lifeSteal || 0) + 0.06); return "血契成立：最大生命 -15，吸血 +6%（本局）。"; } },
      { id: "curse_pact", label: "咒契", desc: "攻击 +25%（本局），但下一房敌人生命 +30%（仅下一房）",
        apply: () => { state.player.damage *= 1.25; state.nextRoomCurse = 1.3; return "咒契成立：攻击 +25%，下一房敌人生命 +30%。"; } },
      { id: "score_pact", label: `献上 ${eventPrice(500)} 分`, desc: "获得装备选择（传说/套装/诅咒/专属池）", disabled: state.score < eventPrice(500),
        apply: () => { eventSpendScore(eventPrice(500)); addLootChoices(2, true, ["legendary", "set", "cursed", "exclusive", "mythic"]); return "神龛收下分数，吐出两件强力装备二选一。"; } }
    ]
  }
];
const EVENT_BY_ID = Object.fromEntries(EVENT_DEFS.map(e => [e.id, e]));


const state = {
  running: false,
  paused: false,
  selectedHero: HEROES[0],
  keys: new Set(),
  mouse: { x: W / 2, y: H / 2, down: false },
  touch: { active: false, autoAim: false },
  joy: { x: 0, y: 0, magnitude: 0, pointerId: null },
  pausedByRotate: false,
  player: null,
  enemies: [],
  projectiles: [],
  effects: [],
  particles: [],
  room: 1,
  xp: 0,
  level: 1,
  score: 0,
  upgradesPending: false,
  roomChoicePending: false,
  inRun: false,
  finished: false,
  lootChoicesPending: false,
  lastStatsRender: 0,
  groundWeapons: [],
  pickups: [],
  pendingTalentChoices: 0,
  talentAdvanceRoom: false,
  enemySlowUntil: 0,
  petTimer: 0,
  damageNumbers: [],
  lootPhase: false,
  pendingSettlement: null,
  pickupPromptKey: "",
  weaponHudSig: "",
  currentRoom: { type: "normal", name: "普通战斗" },
  inventory: [],
  lootedThisReward: false,
  nextRoomCurse: 1,
  seenEvents: [],
  eventRoom: null,
  eventPanelOpen: false,
  runBuffs: [],
  roomStartedAt: 0,
  runStartedAt: 0,
  bossOrder: [],
  chapterIntroPending: false,
  chapterIntroShownFor: 0,
  victoryPending: false,
  overlayMode: "menu",
  doors: [],
  doorPhase: false,
  pendingExit: false,
  obstacles: [],
  spawnWarnings: [],
  waveIndex: 0,
  waveTotal: 0,
  wavePlan: [],
  waveDelay: 0,
  currentCombo: "",
  roomModifier: null,
  roomModifierTimer: 0,
  roomTrapTimer: 0,
  roomStartedAtMs: 0,
  roomCleared: false,
  transitionUntil: 0,
  hurtFlashUntil: 0,
  hitstopUntil: 0,
  muted: false,
  meta: loadMeta(),
  lastTime: 0,
  shake: 0
};

function makePlayer(hero) {
  return {
    x: W / 2,
    y: H / 2,
    r: 14,
    dirX: 1,
    dirY: 0,
    frame: 0,
    hero,
    maxHp: hero.hp,
    hp: hero.hp,
    speed: hero.speed,
    damage: 24,
    defense: hero.id === "guardian" ? 0.28 : 0.15,
    cooldown: hero.cooldown,
    cooldownMult: hero.cooldown / getWeapon(HERO_INITIAL_WEAPON[hero.id]).cooldown,
    weapons: [HERO_INITIAL_WEAPON[hero.id], null],
    activeWeapon: 0,
    lastWeaponSwitch: 0,
    weaponSwitchUntil: 0,
    lastAttack: 0,
    lastSkill: -99999,
    lastGuard: -99999,
    guardUntil: 0,
    guardType: HERO_SKILLS[hero.id]?.defense || "防御",
    invuln: 1600,
    projectileBonus: 1,
    areaBonus: 1,
    luck: 0,
    scoreBonus: 1,
    lifeSteal: 0,
    lifeStealBuff: 0,
    lifeStealBuffUntil: 0,
    curseDamageTaken: 0,
    skillCooldownBonus: 1,
    sets: {},
    setTiersApplied: {},
    gearCritChance: 0,
    gearCritDamage: 0,
    gearElementPower: 0,
    gearSummonPower: 0,
    gearExtraProjectiles: 0,
    gearPierce: 0,
    gearDodgeCdMult: 1,
    curseEnemySpeed: 0,
    talents: {},
    critChance: 0.05,
    critDamage: 0.6,
    petCount: 0,
    reviveUsed: false,
    empoweredUntil: 0,
    empoweredMult: 1,
    lastTimeStop: -99999,
    extraBossLoot: false,
    kills: 0
  };
}

// ---------- P1：墙体 / 门 / 波次 / 敌人生成 ----------
let audioCtx = null;
function sfx(name) {
  if (state.muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t = audioCtx.currentTime;
    const notes = {
      hit: [220, 0.05, "square", 0.035], kill: [520, 0.12, "triangle", 0.06],
      hurt: [130, 0.14, "sawtooth", 0.07], pickup: [760, 0.12, "sine", 0.06],
      door: [392, 0.22, "triangle", 0.07], upgrade: [660, 0.18, "sine", 0.06],
      shoot: [880, 0.05, "square", 0.02], warn: [330, 0.1, "square", 0.04]
    }[name];
    if (!notes) return;
    const [freq, dur, type, vol] = notes;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(60, freq * (name === "hurt" ? 0.6 : 1.35)), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* 无音频环境时静默 */ }
}

function clampToArena(entity) {
  entity.x = clamp(entity.x, WALL + entity.r, W - WALL - entity.r);
  entity.y = clamp(entity.y, WALL + entity.r, H - WALL - entity.r);
}
function circleHitsObstacle(x, y, r) {
  return state.obstacles.some(o => {
    const nx = clamp(x, o.x, o.x + o.w);
    const ny = clamp(y, o.y, o.y + o.h);
    return Math.hypot(x - nx, y - ny) < r;
  });
}
// 轴分离移动：撞墙/掩体时沿墙滑动，敌人不会卡死
function moveEntity(entity, dx, dy, allowDoor = false) {
  const r = entity.r;
  let nx = entity.x + dx;
  let ny = entity.y + dy;
  if (!allowDoor) {
    nx = clamp(nx, WALL + r, W - WALL - r);
    ny = clamp(ny, WALL + r, H - WALL - r);
  } else {
    nx = clamp(nx, r, W - r);
    ny = clamp(ny, r, H - r);
    // 只有对准开启的门才能穿过墙线，其余方向仍被墙挡住
    const inTopDoor = Math.abs(nx - W / 2) < 52;
    const inBottomDoor = Math.abs(nx - W / 2) < 52;
    const inRightDoor = Math.abs(ny - H / 2) < 52;
    if (!inTopDoor) ny = Math.max(ny, WALL + r);
    if (!inBottomDoor) ny = Math.min(ny, H - WALL - r);
    if (!inRightDoor) nx = Math.min(nx, W - WALL - r);
    nx = Math.max(nx, WALL + r); // 左侧入口门不开
  }
  if (!circleHitsObstacle(nx, entity.y, r)) entity.x = nx;
  if (!circleHitsObstacle(entity.x, ny, r)) entity.y = ny;
  // 被击退/传送进掩体时推出
  if (circleHitsObstacle(entity.x, entity.y, r)) {
    for (const o of state.obstacles) {
      const nx2 = clamp(entity.x, o.x, o.x + o.w);
      const ny2 = clamp(entity.y, o.y, o.y + o.h);
      const d = Math.hypot(entity.x - nx2, entity.y - ny2);
      if (d < r) {
        if (d < 0.01) { entity.y = o.y - r; }
        else { entity.x = nx2 + (entity.x - nx2) / d * r; entity.y = ny2 + (entity.y - ny2) / d * r; }
      }
    }
    clampToArena(entity);
  }
}

function doorRect(side) {
  if (side === "top") return { x: W / 2 - 56, y: 0, w: 112, h: WALL };
  if (side === "bottom") return { x: W / 2 - 56, y: H - WALL, w: 112, h: WALL };
  return { x: W - WALL, y: H / 2 - 56, w: WALL, h: 112 };
}
function setupLockedDoors() {
  state.doors = DOOR_SIDES.map(side => ({ side, room: null, open: false, ...doorRect(side) }));
  state.doorPhase = false;
}
function openExitDoors(choices) {
  // 通关终点：第 15 房（最终 Boss）结算全部完成后，不再开门，直接通关结算
  if (state.room > TOTAL_ROOMS) { victory(); return; }
  // 章节过渡：进入第 2/3 章第一房前，回血 + 章节提示（只触发一次）
  if ((state.room === ROOMS_PER_CHAPTER + 1 || state.room === ROOMS_PER_CHAPTER * 2 + 1) &&
      state.chapterIntroShownFor !== state.room) {
    state.chapterIntroShownFor = state.room;
    state.chapterIntroPending = true;
    state.pendingExit = true;
    state.running = false;
    const p = state.player;
    const heal = Math.round(p.maxHp * 0.35);
    p.hp = Math.min(p.maxHp, p.hp + heal);
    state.score += Math.round(150 * chapterIndexForRoom() * (p.scoreBonus || 1));
    burst(p.x, p.y, chapterForRoom().accent, 30);
    sfx("upgrade");
    showOverlay(
      `第${chapterIndexForRoom() + 1}章 · ${chapterForRoom().name}`,
      `${chapterForRoom().intro}\n已回复 ${heal} 生命。进度 ${chapterLabel()}，章末 Boss 在第 5 房等你。`,
      `进入第${chapterIndexForRoom() + 1}章`
    );
    return;
  }
  const sides = choices.length === 1 ? ["right"] : DOOR_SIDES;
  state.doors = DOOR_SIDES.map(side => {
    const idx = sides.indexOf(side);
    return { side, room: idx >= 0 ? choices[idx] : null, open: idx >= 0, ...doorRect(side) };
  });
  state.doorPhase = true;
  state.pendingExit = false;
  state.roomChoicePending = true;
  state.running = true;
  overlay.classList.add("hidden");
  renderRoomChoices([]);
  sfx("door");
  showToast(choices.length === 1
    ? (state.room >= TOTAL_ROOMS ? "最终 Boss 房的门开了，走进右侧的门！" : "章末 Boss 房的门开了，走进右侧的门！")
    : "门开了！走进一扇门选择下一房间");
  syncUi();
}
function maybeOpenDoorsAfterLoot() {
  if (!state.pendingExit || state.lootChoicesPending || state.upgradesPending) return;
  if (state.pendingTalentChoices > 0) { presentPendingTalent(); return; }
  if (overlay.classList.contains("hidden")) openExitDoors(getRoomChoices());
}
function checkDoorEntry() {
  if (!state.doorPhase || !state.player) return false;
  const p = state.player;
  for (const door of state.doors) {
    if (!door.open || !door.room) continue;
    const entered =
      (door.side === "top" && p.y < WALL - 2 && Math.abs(p.x - W / 2) < 56) ||
      (door.side === "bottom" && p.y > H - WALL + 2 && Math.abs(p.x - W / 2) < 56) ||
      (door.side === "right" && p.x > W - WALL + 2 && Math.abs(p.y - H / 2) < 56);
    if (entered) { chooseRoom(door.room); return true; }
  }
  return false;
}
function placePlayerAtEntry() {
  const p = state.player;
  if (!p) return;
  p.x = WALL + 58; p.y = H / 2; p.dirX = 1; p.dirY = 0;
  p.invuln = Math.max(p.invuln || 0, 1000);
}
function setupObstacles(roomType) {
  state.obstacles = [];
  if (roomType === "treasure" || roomType === "event") return;
  if (roomType === "boss") {
    // Boss 房两根掩体柱：躲弹幕/地面技有落点，但不挡入口和 Boss 出生点
    state.obstacles = [{ x: 330, y: 150, w: 54, h: 54 }, { x: 896, y: 436, w: 54, h: 54 }];
    return;
  }
  const candidates = [
    { x: 330, y: 150 }, { x: 896, y: 150 }, { x: 330, y: 436 }, { x: 896, y: 436 },
    { x: 613, y: 140 }, { x: 613, y: 446 }
  ];
  const count = roomType === "elite" ? 3 : 2 + (state.room % 3 === 0 ? 1 : 0);
  const offset = (state.room * 2) % candidates.length;
  for (let i = 0; i < count; i++) {
    const c = candidates[(offset + i * 2) % candidates.length];
    state.obstacles.push({ x: c.x, y: c.y, w: 54, h: 54 });
  }
}

function unlockedEnemyKinds() {
  const kinds = ["chaser"];
  if (state.room >= 2) kinds.push("shooter");
  if (state.room >= 3) kinds.push("charger");
  if (state.room >= 4) kinds.push("scatter", "shield");
  if (state.room >= 6) kinds.push("summoner", "bomber");
  if (state.room >= 7) kinds.push("healer");
  if (state.room >= 9) kinds.push("assassin");
  return kinds;
}
function pickEnemyKind(eliteRoom) {
  const kinds = unlockedEnemyKinds();
  const weights = { chaser: 30, shooter: 18, charger: 16, scatter: 13, shield: 11, summoner: eliteRoom ? 8 : 6, bomber: 10, healer: 6, assassin: 8 };
  let roll = Math.random() * kinds.reduce((sum, k) => sum + weights[k], 0);
  for (const k of kinds) { roll -= weights[k]; if (roll <= 0) return k; }
  return "chaser";
}
function makeEnemy(kind, x, y, options = {}) {
  const spec = ENEMY_TYPES[kind] || ENEMY_TYPES.chaser;
  const elite = !!options.elite;
  const chapter = chapterIndexForRoom();
  // 难度随章节适度提升（组合/词缀为主），血量不再纯线性膨胀
  const baseHp = (32 + state.room * 8.5) * (1 + chapter * 0.12) * state.nextRoomCurse;
  const hp = baseHp * spec.hp * (options.hpScale || 1) * (elite ? 1.65 : 1);
  const enemy = {
    x: clamp(x, WALL + 30, W - WALL - 30),
    y: clamp(y, WALL + 30, H - WALL - 30),
    r: spec.r + (elite ? 4 : 0),
    hp, maxHp: hp,
    speed: (spec.speed + Math.min(0.42, state.room * 0.03) + Math.random() * 0.12) * (elite ? 0.92 : 1),
    damage: (6.5 + state.room * 1.25) * (1 + chapter * 0.08) * spec.damage * (options.damageScale || 1) * (elite ? 1.3 : 1),
    touchTimer: 0,
    shootTimer: 1500 + Math.random() * 900,
    summonTimer: 3600 + Math.random() * 900,
    summonsLeft: 4,
    type: kind,
    kind,
    name: spec.name,
    icon: spec.icon,
    color: elite ? "#ffb14a" : spec.color,
    baseColor: spec.color,
    elite,
    affix: null,
    faceX: -1, faceY: 0,
    strafeDir: Math.random() < 0.5 ? -1 : 1,
    strafeTimer: 1200 + Math.random() * 900,
    aiMode: "approach",
    aiTimer: 0,
    dashCooldown: 900 + Math.random() * 700,
    dashX: 0, dashY: 0,
    telegraph: 0,
    fuseTimer: 0,
    healTimer: 1800 + Math.random() * 800,
    stealthUntil: 0,
    stealthCooldown: 1600 + Math.random() * 900,
    revealedUntil: 0,
    awakeAt: now() + 420,
    flashUntil: 0
  };
  if (state.roomModifier === "swift") enemy.speed *= 1.15;
  if (state.roomModifier === "barrage") enemy.shootTimer *= 0.8;
  if (elite) {
    const affixes = Object.keys(ELITE_AFFIXES);
    // 词缀与兵种讲究搭配优先，偶尔随机增加变数
    enemy.affix = options.affix || (Math.random() < 0.75 ? AFFIX_BY_KIND[kind] : affixes[Math.floor(Math.random() * affixes.length)]);
    if (enemy.affix === "swift") enemy.speed *= 1.38;
    if (enemy.affix === "shielded") enemy.shieldHp = enemy.maxHp * 0.35;
    if (enemy.affix === "frenzy") enemy.damage *= 1.12;
  }
  if (options.mini) { enemy.r = 10; enemy.hp = enemy.maxHp = hp * 0.4; enemy.speed *= 1.25; }
  clampToArena(enemy);
  return enemy;
}
function spawnPositionAwayFromPlayer() {
  const p = state.player;
  for (let tries = 0; tries < 24; tries++) {
    const x = WALL + 90 + Math.random() * (W - WALL * 2 - 180);
    const y = WALL + 80 + Math.random() * (H - WALL * 2 - 160);
    if (p && Math.hypot(x - p.x, y - p.y) < 270) continue;
    if (circleHitsObstacle(x, y, 26)) continue;
    return { x, y };
  }
  return { x: W - WALL - 110, y: WALL + 100 };
}
function queueWave(waveSpecs) {
  for (const spec of waveSpecs) {
    let pos = spec.x !== undefined ? { x: spec.x, y: spec.y } : spawnPositionAwayFromPlayer();
    // 编队站位落在掩体上时就近挪开，保持阵型大意
    if (circleHitsObstacle(pos.x, pos.y, 26)) {
      const alt = [[0, 84], [0, -84], [84, 0], [-84, 0]].map(([dx, dy]) => ({ x: pos.x + dx, y: pos.y + dy }))
        .find(p => !circleHitsObstacle(p.x, p.y, 26));
      pos = alt || spawnPositionAwayFromPlayer();
    }
    state.spawnWarnings.push({ ...spec, x: clamp(pos.x, WALL + 40, W - WALL - 40), y: clamp(pos.y, WALL + 40, H - WALL - 40), age: 0, delay: 700 });
  }
  const combo = waveSpecs.find(s => s.combo)?.combo;
  if (combo) state.currentCombo = combo;
  sfx("warn");
}
function pickComboTemplate(eliteRoom, usedIds) {
  const pool = COMBO_TEMPLATES.filter(t =>
    state.room >= t.minRoom && (!t.eliteOnly || eliteRoom || chapterIndexForRoom() >= 1) && !usedIds.has(t.id));
  const list = pool.length ? pool : COMBO_TEMPLATES.filter(t => state.room >= t.minRoom);
  let roll = Math.random() * list.reduce((sum, t) => sum + t.weight, 0);
  for (const t of list) { roll -= t.weight; if (roll <= 0) return t; }
  return list[0];
}
function comboWaveSpecs(template, size, eliteRoom) {
  // 按模板站位投放；人数不足时优先保留核心位（模板顺序即优先级），多出时补影兽填线
  const specs = template.slots.slice(0, Math.max(3, size)).map(([kind, x, y, elite, affix]) => ({
    kind, x, y,
    elite: eliteRoom ? (elite || Math.random() < 0.45) : !!elite,
    affix: affix || undefined,
    combo: template.name
  }));
  while (specs.length < size) {
    const kind = state.room === 1 ? "chaser" : pickEnemyKind(eliteRoom);
    specs.push({ kind, elite: eliteRoom && Math.random() < 0.4, combo: template.name });
  }
  // 关键位保护：治疗/祭司同波最多各 1 只，避免治疗链无解
  let healers = 0, summoners = 0;
  for (const s of specs) {
    if (s.kind === "healer" && ++healers > 1) s.kind = "shooter";
    if (s.kind === "summoner" && ++summoners > 1) s.kind = "scatter";
  }
  return specs;
}
function buildWavePlan(roomType) {
  const eliteRoom = roomType === "elite";
  const total = eliteRoom ? Math.min(14, 4 + Math.floor(state.room * 0.9)) : Math.min(19, 5 + Math.floor(state.room * 1.15));
  const waveCount = state.room >= 4 && !eliteRoom ? 3 : 2;
  const plan = [];
  const usedCombos = new Set();
  let remaining = total;
  for (let w = 0; w < waveCount; w++) {
    const size = w === waveCount - 1 ? remaining : Math.max(2, Math.round(total / waveCount));
    remaining -= size;
    if (state.room === 1) {
      // 第 1 关教学：影兽群围站位，全是追猎影兽
      const template = COMBO_TEMPLATES[0];
      plan.push(comboWaveSpecs(template, size, false).map(s => ({ ...s, kind: "chaser", elite: false })));
      continue;
    }
    const template = pickComboTemplate(eliteRoom, usedCombos);
    usedCombos.add(template.id);
    plan.push(comboWaveSpecs(template, size, eliteRoom));
  }
  return plan;
}
function updateWaves(dt) {
  for (const warn of state.spawnWarnings) warn.age += dt;
  const ready = state.spawnWarnings.filter(w => w.age >= w.delay);
  if (ready.length) {
    state.spawnWarnings = state.spawnWarnings.filter(w => w.age < w.delay);
    for (const warn of ready) {
      const enemy = makeEnemy(warn.kind, warn.x, warn.y, { elite: warn.elite, affix: warn.affix, mini: warn.mini });
      state.enemies.push(enemy);
      burst(enemy.x, enemy.y, enemy.baseColor || enemy.color, 10);
    }
  }
  if (!state.wavePlan.length || state.waveIndex >= state.wavePlan.length) return;
  const alive = state.enemies.filter(e => e.hp > 0).length + state.spawnWarnings.length;
  const currentSize = state.wavePlan[state.waveIndex - 1]?.length || 3;
  const nextSize = state.wavePlan[state.waveIndex]?.length || 0;
  if (alive <= Math.max(1, Math.floor(currentSize * 0.34)) && alive + nextSize <= MAX_ALIVE_ENEMIES) {
    state.waveDelay -= dt;
    if (state.waveDelay <= 0) {
      const specs = state.wavePlan[state.waveIndex];
      state.waveIndex += 1;
      state.waveDelay = 650;
      queueWave(specs);
      showToast(`第 ${state.waveIndex} / ${state.waveTotal} 波 · ${state.currentCombo || "敌群"}来袭！`);
    }
  } else {
    state.waveDelay = 650;
  }
}
function roomCombatDone() {
  return state.enemies.length === 0 && state.spawnWarnings.length === 0 &&
    state.waveIndex >= state.wavePlan.length;
}

function spawnRoom() {
  state.eventRoom = null;
  state.eventPanelOpen = false;
  state.groundWeapons = [];
  state.lootPhase = false;
  state.pendingSettlement = null;
  state.enemies = [];
  state.projectiles = [];
  state.effects = [];
  state.spawnWarnings = [];
  state.wavePlan = [];
  state.waveIndex = 0;
  state.waveTotal = 0;
  state.waveDelay = 650;
  state.roomCleared = false;
  state.roomStartedAt = now();
  setupLockedDoors();
  setupObstacles(state.currentRoom.type);
  const roomType = state.currentRoom.type;
  if (roomType !== "normal" && roomType !== "elite") state.roomModifier = null;
  if (roomType === "event" || roomType === "treasure") return;
  if (roomType === "boss") {
    spawnBoss();
    state.waveTotal = 1;
    state.waveIndex = 1;
    state.nextRoomCurse = 1;
    return;
  }
  state.roomModifier = state.currentRoom.modifier || null;
  state.roomModifierTimer = state.roomModifier === "bounty" ? 75000 : 0;
  state.roomTrapTimer = 2600;
  state.roomStartedAtMs = now();
  state.wavePlan = buildWavePlan(roomType);
  state.waveTotal = state.wavePlan.length;
  state.waveIndex = 1;
  queueWave(state.wavePlan[0]);
  const mod = state.roomModifier ? ROOM_MODIFIERS[state.roomModifier] : null;
  showToast(`${chapterLabel()} · ${state.currentRoom.name}：${state.currentCombo}来袭，共 ${state.waveTotal} 波，门已锁定${mod ? ` · ${mod.icon} ${mod.desc}` : ""}`);
  state.nextRoomCurse = 1;
}

function spawnBoss() {
  const chapter = chapterIndexForRoom();
  if (!state.bossOrder?.length) state.bossOrder = pickBossOrder();
  const bossType = BOSS_TYPES.find(b => b.id === state.bossOrder[chapter]) || BOSS_TYPES[chapter];
  // 章节化数值：血量随章提升但不膨胀到打不动；伤害封顶，不秒杀满血玩家
  const hp = Math.round((620 + chapter * 380 + bossType.r * 4) * (chapter === 2 ? 1.12 : 1));
  state.enemies.push({
    x: W / 2,
    y: 170,
    r: bossType.r,
    hp,
    maxHp: hp,
    speed: Math.min(1.18, bossType.speed + chapter * 0.07),
    damage: 17 + chapter * 4.5,
    chapter,
    finalBoss: state.room >= TOTAL_ROOMS,
    phase: 1,
    phaseTransitionUntil: 0,
    pendingBossAttack: null,
    aiMode: "approach",
    aiTimer: 0,
    dashX: 0, dashY: 0, dashSpeed: 0,
    telegraph: 0,
    touchTimer: 0,
    shootTimer: 1400,
    burstTimer: 2600,
    specialTimer: 4200,
    type: "boss",
    kind: "boss",
    id: bossType.id,
    name: bossType.name,
    color: bossType.color,
    accent: bossType.accent,
    shape: bossType.shape,
    pattern: bossType.pattern,
    elite: true,
    boss: true,
    faceX: -1, faceY: 0,
    awakeAt: now() + 800,
    flashUntil: 0
  });
  showToast(state.room >= TOTAL_ROOMS
    ? `⚠ 最终 Boss ${bossType.name} 出现了，击败它通关！`
    : `⚠ 第${chapter + 1}章 Boss ${bossType.name} 出现了，门已锁定！`);
}

function startGame() {
  if (!state.meta.unlocked.includes(state.selectedHero.id)) return;
  state.running = true;
  state.paused = false;
  state.player = makePlayer(state.selectedHero);
  state.room = 1;
  state.xp = 0;
  state.level = 1;
  state.score = 0;
  state.upgradesPending = false;
  state.roomChoicePending = false;
  state.inRun = true;
  state.finished = false;
  state.lootChoicesPending = false;
  state.currentRoom = { type: "normal", name: "普通战斗" };
  state.runStartedAt = now();
  state.bossOrder = pickBossOrder(); // 每章从专属池抽 1 个，一局不重复
  state.chapterIntroPending = false;
  state.chapterIntroShownFor = 0;
  state.victoryPending = false;
  state.overlayMode = "game";
  if (menuBtn) menuBtn.classList.add("hidden");
  state.inventory = [];
  state.lootedThisReward = false;
  state.nextRoomCurse = 1;
  state.seenEvents = [];
  state.eventRoom = null;
  state.eventPanelOpen = false;
  state.runBuffs = [];
  state.shake = 0;
  state.groundWeapons = [];
  state.pickups = [];
  state.pendingTalentChoices = 0;
  state.talentAdvanceRoom = false;
  state.enemySlowUntil = 0;
  state.petTimer = 0;
  state.weaponWisps = [];
  state.damageNumbers = [];
  state.lootPhase = false;
  state.pendingSettlement = null;
  state.doorPhase = false;
  state.pendingExit = false;
  placePlayerAtEntry();
  spawnRoom();
  overlay.classList.add("hidden");
  sidePanel.classList.add("hidden");
  renderHeroes();
  renderUpgradeChoices([]);
  renderRoomChoices([]);
  renderItems();
  renderTalents();
  syncUi();
}

function showOverlay(title, text, button = "继续") {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlayBtn.textContent = button;
  if (menuBtn) menuBtn.classList.toggle("hidden", !["victory", "death"].includes(state.overlayMode));
  overlay.classList.remove("hidden");
  syncUi();
}

function settleMeta() {
  state.meta.highScore = Math.max(state.meta.highScore || 0, state.score);
  if (state.meta.highScore >= 600) unlockHero("guardian");
  if (state.meta.highScore >= 1000) unlockHero("alchemist");
  if (state.meta.highScore >= 1400) unlockHero("gunner");
  if (state.meta.highScore >= 1800) unlockHero("warlock");
  if (state.meta.highScore >= 2200) unlockHero("engineer");
  if (state.meta.highScore >= 2600) unlockHero("sister");
  saveMeta();
}

function victory() {
  if (state.finished || !state.player) return;
  const p = state.player;
  state.score += Math.round(1000 * (p.scoreBonus || 1)); // 通关奖励
  const clearMs = state.runStartedAt ? now() - state.runStartedAt : 0;
  state.meta.victories = (state.meta.victories || 0) + 1;
  if (clearMs > 0 && (!state.meta.bestClearMs || clearMs < state.meta.bestClearMs)) state.meta.bestClearMs = Math.round(clearMs);
  state.finished = true;
  state.inRun = false;
  state.running = false;
  state.upgradesPending = false;
  state.roomChoicePending = false;
  state.lootChoicesPending = false;
  state.lootPhase = false;
  state.pendingSettlement = null;
  state.doorPhase = false;
  state.pendingExit = false;
  state.eventPanelOpen = false;
  state.chapterIntroPending = false;
  state.victoryPending = false;
  state.spawnWarnings = [];
  state.wavePlan = [];
  state.groundWeapons = [];
  state.projectiles = state.projectiles.filter(pr => pr.owner === "player");
  renderUpgradeChoices([]);
  renderRoomChoices([]);
  renderItems();
  settleMeta();
  renderHeroes();
  state.overlayMode = "victory";
  const talents = Object.entries(p.talents || {}).filter(([, n]) => n > 0)
    .map(([id, n]) => `${TALENT_BY_ID[id]?.icon || ""}${TALENT_BY_ID[id]?.name || id}${n > 1 ? "×" + n : ""}`).join("、") || "无";
  const weapons = p.weapons.filter(Boolean).map(id => `${getWeapon(id).icon} ${getWeapon(id).name}`).join(" / ");
  burst(p.x, p.y, "#f3c969", 60);
  sfx("upgrade");
  showOverlay(
    "🏆 通关！地牢六影",
    `你打通了 3 章 15 房，击败最终 Boss！\n用时 ${formatRunTime(clearMs)}（最佳 ${formatRunTime(state.meta.bestClearMs)}）· 击杀 ${p.kills || 0} · 等级 Lv.${state.level}\n武器：${weapons}\n天赋：${talents}\n装备 ${state.inventory.length} 件 · 得分 ${state.score} · 最高分 ${state.meta.highScore} · 累计通关 ${state.meta.victories} 次\n再来一局换个职业/流派，或返回主菜单。`,
    "再来一局"
  );
}

function returnToMenu() {
  state.running = false;
  state.paused = false;
  state.inRun = false;
  state.finished = false;
  state.room = 1;
  state.xp = 0;
  state.level = 1;
  state.score = 0;
  state.upgradesPending = false;
  state.roomChoicePending = false;
  state.lootChoicesPending = false;
  state.lootPhase = false;
  state.pendingSettlement = null;
  state.doorPhase = false;
  state.pendingExit = false;
  state.chapterIntroPending = false;
  state.victoryPending = false;
  state.currentRoom = { type: "normal", name: "普通战斗" };
  state.inventory = [];
  state.enemies = [];
  state.projectiles = [];
  state.effects = [];
  state.spawnWarnings = [];
  state.wavePlan = [];
  state.groundWeapons = [];
  state.player = makePlayer(state.selectedHero);
  state.overlayMode = "menu";
  renderUpgradeChoices([]);
  renderRoomChoices([]);
  renderItems();
  renderTalents();
  renderHeroes();
  showOverlay(
    "地牢六影",
    "选择角色后开始闯关。一局 3 章共 15 房，每章末尾迎战 Boss；击杀得经验，升级时天赋三选一叠流派，打完第 3 章 Boss 即可通关。",
    "开始游戏"
  );
}

function gameOver() {
  if (state.finished) return;
  const p = state.player;
  if (p && p.hp <= 0 && state.inRun && talentStacks("undying_shadow", p) && !p.reviveUsed) {
    p.reviveUsed = true;
    p.hp = Math.max(1, Math.round(p.maxHp * 0.35));
    p.invuln = Math.max(p.invuln || 0, 2500);
    state.projectiles = state.projectiles.filter(pr => pr.owner === "player");
    burst(p.x, p.y, "#b878ff", 36);
    showToast("🖤 不灭影心触发，你复活了！");
    sfx("upgrade");
    return;
  }
  state.finished = true;
  state.inRun = false;
  state.running = false;
  state.upgradesPending = false;
  state.roomChoicePending = false;
  state.lootChoicesPending = false;
  state.lootPhase = false;
  state.pendingSettlement = null;
  state.doorPhase = false;
  state.pendingExit = false;
  state.spawnWarnings = [];
  state.wavePlan = [];
  state.groundWeapons = [];
  renderUpgradeChoices([]);
  renderRoomChoices([]);
  renderItems();
  settleMeta();
  renderHeroes();
  state.overlayMode = "death";
  showOverlay(
    "闯关失败",
    `你抵达${chapterLabel()}（总进度 ${clamp(state.room, 1, TOTAL_ROOMS)}/${TOTAL_ROOMS} 房），击败 ${state.player.kills} 名敌人，得分 ${state.score}。最高分 ${state.meta.highScore}。选择角色后可以再次挑战。`,
    "重新开始"
  );
}

function normalize(dx, dy) {
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

function getAimVector() {
  const p = state.player;
  if (!p) return { x: 1, y: 0 };
  if (state.touch.autoAim && state.enemies.length) {
    const target = state.enemies
      .filter(enemy => enemy.hp > 0)
      .sort((a, b) => dist(p, a) - dist(p, b))[0];
    if (target) return normalize(target.x - p.x, target.y - p.y);
  }
  const aim = normalize(state.mouse.x - p.x, state.mouse.y - p.y);
  if (Math.abs(aim.x) + Math.abs(aim.y) > 0.01) return aim;
  return normalize(p.dirX || 1, p.dirY || 0);
}

function attack() {
  const p = state.player;
  if (!p || !state.running || state.upgradesPending || state.paused || state.finished) return;
  const t = now();
  const weapon = currentWeapon(p);
  if (t < (p.weaponSwitchUntil || 0)) return;
  if (t - p.lastAttack < getWeaponCooldown(p)) return;
  p.lastAttack = t;
  p.cooldown = getWeaponCooldown(p);

  const aim = getAimVector();
  p.dirX = aim.x;
  p.dirY = aim.y;

  let attackMult = talentDamageMult(p);
  if (now() < (p.empoweredUntil || 0)) { attackMult *= p.empoweredMult || 1; p.empoweredUntil = 0; }
  const base = p.damage * weapon.damage * attackMult;
  const extraProjectiles = gearExtraProjectiles(p); // 天赋双生弹道 + 装备双联弹仓，总上限 +3
  const meleeRangeScale = 1 + 0.12 * extraProjectiles;
  const common = { owner: "player", age: 0, color: weapon.color, weaponId: weapon.id };
  const angle = Math.atan2(aim.y, aim.x);

  const weaponHitOpts = { element: weapon.element || null, healPerHit: weapon.healPerHit || 0 };
  if (weapon.mode === "dual") {
    for (const off of [-0.42, 0.42]) {
      const a = angle + off;
      state.effects.push({ ...common, type: "greatsword", x: p.x, y: p.y, dx: Math.cos(a), dy: Math.sin(a), r: weapon.range * meleeRangeScale, life: 170, damage: base * p.areaBonus, knock: weapon.knock || 10, hit: new Set(), hitOpts: weaponHitOpts });
    }
  } else if (weapon.mode === "spear") {
    state.effects.push({ ...common, type: "stab", arcWidth: 0.86, x: p.x, y: p.y, dx: aim.x, dy: aim.y, r: weapon.range * meleeRangeScale, life: 140, damage: base, knock: weapon.knock || 22, hit: new Set(), hitOpts: weaponHitOpts });
  } else if (weapon.mode === "chainsaw") {
    state.effects.push({ ...common, type: "greatsword", arcWidth: -0.1, x: p.x, y: p.y, dx: aim.x, dy: aim.y, r: weapon.range * meleeRangeScale, life: 110, damage: base * p.areaBonus, knock: weapon.knock || 4, hit: new Set(), hitOpts: weaponHitOpts });
  } else if (weapon.mode === "bash" || weapon.mode === "healring") {
    if (weapon.guardMs) p.guardUntil = Math.max(p.guardUntil || 0, t + weapon.guardMs);
    state.effects.push({ ...common, type: "ring", x: p.x, y: p.y, r: weapon.range * p.areaBonus * meleeRangeScale, life: 200, damage: base * p.areaBonus, knock: weapon.knock || 16, hit: new Set(), hitOpts: weaponHitOpts });
  } else if (weapon.mode === "laser") {
    const beams = 1 + extraProjectiles;
    const beamDamage = base * p.projectileBonus * Math.pow(0.85, extraProjectiles);
    for (let i = 0; i < beams; i++) {
      const off = (i - (beams - 1) / 2) * 24;
      const ox = p.x - aim.y * off, oy = p.y + aim.x * off;
      state.effects.push({ ...common, type: "beam", x: ox, y: oy, dx: aim.x, dy: aim.y, r: weapon.range || 540, life: 150, age: 0, damage: beamDamage, hit: new Set() });
      for (const enemy of state.enemies) {
        if (enemy.hp <= 0) continue;
        const rx = enemy.x - ox, ry = enemy.y - oy;
        const along = rx * aim.x + ry * aim.y;
        const perp = Math.abs(rx * -aim.y + ry * aim.x);
        if (along > 0 && along < (weapon.range || 540) && perp < 24 + enemy.r) {
          hitEnemy(enemy, beamDamage, aim.x * 8, aim.y * 8, weaponHitOpts);
        }
      }
    }
  } else if (weapon.mode === "summon") {
    if (!state.weaponWisps) state.weaponWisps = [];
    state.weaponWisps = state.weaponWisps.filter(w => now() < w.until);
    if (state.weaponWisps.length < 3) {
      state.weaponWisps.push({ until: now() + 8000, timer: 250, seed: Math.random() * Math.PI * 2 });
      showToast(`影火精灵 ${state.weaponWisps.length}/3`);
    }
    const pellets = (weapon.pellets || 3) + extraProjectiles;
    for (let i = 0; i < pellets; i++) {
      const a = angle + (i - (pellets - 1) / 2) * (weapon.spread || 0.3);
      state.projectiles.push({ ...common, type: "leech", x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20,
        vx: Math.cos(a) * weapon.speed, vy: Math.sin(a) * weapon.speed, r: 8, life: 1200,
        damage: base * p.projectileBonus * Math.pow(0.85, extraProjectiles),
        pierce: gearPierce(p), bounce: 0, homing: true, hitOpts: weaponHitOpts });
    }
  } else if (weapon.mode === "arc") {
    state.effects.push({ ...common, type: "greatsword", x: p.x, y: p.y, dx: aim.x, dy: aim.y, r: weapon.range * meleeRangeScale, life: 210, damage: base * p.areaBonus, knock: weapon.knock || 26, hit: new Set(), hitOpts: weaponHitOpts });
  } else if (weapon.mode === "dash") {
    moveEntity(p, aim.x * 34, aim.y * 34);
    p.invuln = Math.max(p.invuln, 220);
    state.effects.push({ ...common, type: "stab", x: p.x, y: p.y, dx: aim.x, dy: aim.y, r: weapon.range * meleeRangeScale, life: 105, damage: base, hit: new Set(), hitOpts: weaponHitOpts });
  } else if (weapon.mode === "ring") {
    state.effects.push({ ...common, type: "ring", x: p.x, y: p.y, r: weapon.range * p.areaBonus * meleeRangeScale, life: 190, damage: base * p.areaBonus, hit: new Set(), hitOpts: weaponHitOpts });
  } else {
    const typeByMode = { arrow: "arrow", orb: "orb", spread: "spark", pistol: "spark", rifle: "spark", sniper: "arrow", homing: "leech", mine: "mine", boomerang: "boomerang", bomb: "bomb", rocket: "bomb", fog: "orb", rift: "orb" };
    const pellets = (weapon.pellets || 1) + extraProjectiles;
    const pelletDamageScale = Math.pow(0.85, extraProjectiles);
    for (let i = 0; i < pellets; i++) {
      const spreadStep = weapon.pellets > 1 ? (weapon.spread || 0.2) : Math.max(weapon.spread || 0, extraProjectiles ? 0.14 : 0);
      const offset = pellets > 1 ? (i - (pellets - 1) / 2) * spreadStep
        : (weapon.spread ? (Math.random() - 0.5) * 2 * weapon.spread : 0);
      const a = angle + offset;
      const lifeByMode = { arrow: 840, orb: 920, spread: 760, pistol: 720, rifle: 680, sniper: 1100, homing: 1400, mine: 780, boomerang: 1500, bomb: 900, rocket: 1100, fog: 760, rift: 1000 };
      state.projectiles.push({
        ...common,
        type: typeByMode[weapon.mode] || "spark",
        x: p.x + Math.cos(a) * 20,
        y: p.y + Math.sin(a) * 20,
        startX: p.x, startY: p.y,
        vx: Math.cos(a) * weapon.speed,
        vy: Math.sin(a) * weapon.speed,
        r: weapon.mode === "sniper" ? 6 : weapon.mode === "rocket" || weapon.mode === "rift" ? 11 : weapon.mode === "bomb" || weapon.mode === "fog" ? 10 : weapon.mode === "orb" || weapon.mode === "homing" ? 8 : weapon.mode === "mine" || weapon.mode === "boomerang" ? 9 : 5,
        life: lifeByMode[weapon.mode] || 800,
        damage: base * p.projectileBonus * pelletDamageScale,
        pierce: (weapon.pierce || 0) + gearPierce(p),
        bounce: ["mine","homing","boomerang","bomb","rocket","fog","rift"].includes(weapon.mode) ? 0 : talentStacks("wall_echo", p),
        explode: weapon.explode ? weapon.explode * p.areaBonus : undefined,
        fire: !!weapon.fire,
        leech: weapon.leech || 0,
        homing: weapon.mode === "homing",
        hitOpts: weaponHitOpts,
        returning: false
      });
    }
  }
  burst(p.x + aim.x * 24, p.y + aim.y * 24, weapon.color, 8);
}

// ---------- 双武器槽：切换 / 掉落 / 拾取 ----------
function switchWeapon(index = null) {
  const p = state.player;
  if (!p || state.finished) return false;
  if (!p.weapons[1]) { showToast("只有一个武器，捡一把新的填入空槽"); return false; }
  const t = now();
  if (t - (p.lastWeaponSwitch || 0) < 300) return false;
  const next = index === null ? 1 - p.activeWeapon : clamp(index, 0, 1);
  if (next === p.activeWeapon || !p.weapons[next]) return false;
  p.activeWeapon = next;
  p.lastWeaponSwitch = t;
  p.weaponSwitchUntil = t + 180;
  p.cooldown = getWeaponCooldown(p);
  const weapon = currentWeapon(p);
  showToast(`${weapon.icon} ${weapon.name}`);
  burst(p.x, p.y, weapon.color, 12);
  const shock = talentStacks("switch_shock", p);
  if (shock && state.running && !state.finished) {
    areaDamage(p.x, p.y, 90 + 20 * (shock - 1), p.damage * talentDamageMult(p) * 0.7, false, { noCrit: true, noElement: true });
  }
  updateWeaponHud(true);
  return true;
}

function dropWeaponOnGround(weaponId, x, y, readyDelay = 0) {
  const drop = {
    weaponId,
    x: clamp(x, WALL + 40, W - WALL - 40),
    y: clamp(y, WALL + 46, H - WALL - 40),
    readyAt: now() + readyDelay,
    bobSeed: Math.random() * Math.PI * 2
  };
  state.groundWeapons.push(drop);
  return drop;
}

function rollWeaponId(source) {
  const p = state.player;
  const owned = new Set([...(p?.weapons || []).filter(Boolean), ...state.groundWeapons.map(d => d.weaponId)]);
  let pool = WEAPONS.filter(w => !owned.has(w.id));
  if (source === "boss") pool = pool.filter(w => w.quality === "epic" || w.quality === "legendary");
  if (source === "treasure") pool = pool.filter(w => w.quality !== "common");
  if (!pool.length) pool = WEAPONS.filter(w => !owned.has(w.id));
  if (!pool.length) pool = [...WEAPONS];
  const qualityBoost = { normal: 1, elite: 1.8, treasure: 1.6, boss: 3.2 }[source] || 1;
  // 章节权重：前期多普通/稀有，后期史诗/传说概率提升（纯局内掉落）
  const chapter = chapterIndexForRoom();
  const chapterQualityMult = [
    { common: 1.4, rare: 1, epic: 0.55, legendary: 0.35 },
    { common: 1, rare: 1.15, epic: 1.1, legendary: 0.8 },
    { common: 0.65, rare: 1, epic: 1.7, legendary: 1.8 }
  ][chapter] || {};
  const weighted = pool.map(w => {
    let weight = WEAPON_QUALITIES[w.quality].weight * (chapterQualityMult[w.quality] || 1);
    if (w.quality === "epic") weight *= qualityBoost;
    if (w.quality === "legendary") weight *= qualityBoost * qualityBoost;
    if (source === "boss" && w.quality === "common") weight *= 0.25;
    return { w, weight };
  });
  let roll = Math.random() * weighted.reduce((sum, item) => sum + item.weight, 0);
  for (const item of weighted) {
    roll -= item.weight;
    if (roll <= 0) return item.w.id;
  }
  return weighted[weighted.length - 1].w.id;
}

// 返回是否掉落了武器（清房/宝藏据此进入拾取阶段）
function maybeDropWeapon(source, x = W / 2, y = H / 2) {
  const p = state.player;
  const chance = {
    normal: 0.45 + (p?.luck || 0),
    elite: 1,
    treasure: 1,
    boss: 1
  }[source] ?? 0.3;
  if (Math.random() >= chance) return false;
  const weaponId = rollWeaponId(source);
  dropWeaponOnGround(weaponId, x + (Math.random() - 0.5) * 120, y + (Math.random() - 0.5) * 80);
  const weapon = getWeapon(weaponId);
  showToast(`武器掉落：${weapon.icon} ${weapon.name}（${WEAPON_QUALITIES[weapon.quality].name}）`);
  return true;
}

function nearestGroundWeapon(maxDist = 96) {
  const p = state.player;
  if (!p) return null;
  let best = null;
  let bestDist = maxDist;
  for (const drop of state.groundWeapons) {
    if (now() < drop.readyAt) continue;
    const d = dist(p, drop);
    if (d < bestDist) { bestDist = d; best = drop; }
  }
  return best;
}

function pickupWeapon() {
  const p = state.player;
  if (!p || state.finished || state.paused) return false;
  const drop = nearestGroundWeapon();
  if (!drop) return false;
  const weapon = getWeapon(drop.weaponId);
  state.groundWeapons = state.groundWeapons.filter(item => item !== drop);
  if (!p.weapons[1]) {
    p.weapons[1] = drop.weaponId;
    p.activeWeapon = 1;
    showToast(`拾取 ${weapon.icon} ${weapon.name}，已切换`);
  } else {
    const oldId = p.weapons[p.activeWeapon];
    p.weapons[p.activeWeapon] = drop.weaponId;
    dropWeaponOnGround(oldId, p.x, p.y + 34, 900);
    showToast(`拾取 ${weapon.icon} ${weapon.name}，旧武器掉在地上`);
  }
  p.lastWeaponSwitch = now();
  p.weaponSwitchUntil = now() + 180;
  p.cooldown = getWeaponCooldown(p);
  burst(p.x, p.y, WEAPON_QUALITIES[weapon.quality].color, 20);
  sfx("pickup");
  updateWeaponHud(true);
  updatePickupPrompt(true);
  return true;
}

function enterLootPhase(settlement, bannerText) {
  state.lootPhase = true;
  state.pendingSettlement = settlement;
  state.running = true;
  state.projectiles = state.projectiles.filter(pr => pr.owner === "player");
  if (lootBannerText) lootBannerText.textContent = bannerText;
  syncUi();
}

function finishLootPhase() {
  if (!state.lootPhase) return;
  const settlement = state.pendingSettlement;
  state.lootPhase = false;
  state.pendingSettlement = null;
  state.groundWeapons = []; // 未拾取的武器留在本房间
  document.body.classList.remove("near-weapon");
  if (pickupPrompt) pickupPrompt.classList.add("hidden");
  if (settlement === "treasure") showTreasureChoices();
  else finalizeCompleteRoom();
  syncUi();
}

function useSkill() {
  const p = state.player;
  if (!p || !state.running || state.upgradesPending || state.paused) return;
  const skill = HERO_SKILLS[p.hero.id];
  const t = now();
  const cooldown = skill.cooldown * (p.skillCooldownBonus || 1);
  if (!skill || t - p.lastSkill < cooldown) return;
  p.lastSkill = t;

  const aim = getAimVector();
  const angle = Math.atan2(aim.y, aim.x);
  const common = { owner: "player", age: 0 };
  const base = p.damage * talentDamageMult(p);

  if (p.hero.id === "knight") {
    for (const offset of [-0.42, 0, 0.42]) {
      state.effects.push({ ...common, type: "greatsword", x: p.x, y: p.y, dx: Math.cos(angle + offset), dy: Math.sin(angle + offset), r: 112, life: 260, damage: base * 1.45 * p.areaBonus, knock: 42, hit: new Set() });
    }
  }
  if (p.hero.id === "archer") {
    for (let i = -3; i <= 3; i++) {
      const a = angle + i * 0.14;
      state.projectiles.push({ ...common, type: "arrow", x: p.x + Math.cos(a) * 22, y: p.y + Math.sin(a) * 22, vx: Math.cos(a) * 9.2, vy: Math.sin(a) * 9.2, r: 5, life: 980, damage: base * 0.82 * p.projectileBonus, pierce: 2 });
    }
  }
  if (p.hero.id === "mage") {
    areaDamage(p.x, p.y, 132 * p.areaBonus, base * 1.55 * p.areaBonus);
    state.effects.push({ type: "frostBloom", x: p.x, y: p.y, r: 120, life: 520, age: 0, color: p.hero.color, pattern: "star" });
  }
  if (p.hero.id === "rogue") {
    moveEntity(p, aim.x * 82, aim.y * 82);
    p.invuln = Math.max(p.invuln, 850);
    for (const offset of [-0.3, 0.3]) {
      state.effects.push({ ...common, type: "stab", x: p.x, y: p.y, dx: Math.cos(angle + offset), dy: Math.sin(angle + offset), r: 72, life: 160, damage: base * 1.25, hit: new Set() });
    }
  }
  if (p.hero.id === "guardian") {
    p.guardUntil = Math.max(p.guardUntil, t + 2600);
    state.effects.push({ ...common, type: "ring", x: p.x, y: p.y, r: 118, life: 330, damage: base * 1.15 * p.areaBonus, hit: new Set() });
  }
  if (p.hero.id === "alchemist") {
    for (const offset of [-0.45, 0, 0.45]) {
      const a = angle + offset;
      state.projectiles.push({ ...common, type: "bomb", x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, vx: Math.cos(a) * 4.8, vy: Math.sin(a) * 4.8, r: 8, life: 680, damage: base * 0.9 * p.projectileBonus, explode: 86 * p.areaBonus, fire: true });
    }
  }
  if (p.hero.id === "gunner") {
    for (let i = -4; i <= 4; i++) {
      const a = angle + i * 0.11;
      state.projectiles.push({ ...common, type: "spark", x: p.x + Math.cos(a) * 22, y: p.y + Math.sin(a) * 22, vx: Math.cos(a) * 8.8, vy: Math.sin(a) * 8.8, r: 5, life: 820, damage: base * 0.62 * p.projectileBonus, pierce: 0 });
    }
  }
  if (p.hero.id === "warlock") {
    p.hp = Math.max(1, p.hp - 8);
    p.lifeStealBuff = 0.09;
    p.lifeStealBuffUntil = t + 5000;
    areaDamage(p.x, p.y, 112 * p.areaBonus, base * 1.35 * p.areaBonus);
    state.effects.push({ type: "bloodRitual", x: p.x, y: p.y, r: 96, life: 760, age: 0, color: p.hero.color, pattern: "triple" });
  }
  if (p.hero.id === "engineer") {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      state.projectiles.push({ ...common, type: "mine", x: p.x + Math.cos(a) * 30, y: p.y + Math.sin(a) * 30, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6, r: 9, life: 950, damage: base * 0.78 * p.projectileBonus, explode: 72 * p.areaBonus, fire: true });
    }
  }
  if (p.hero.id === "sister") {
    p.hp = Math.min(p.maxHp, p.hp + 28);
    p.guardUntil = Math.max(p.guardUntil, t + 1800);
    state.effects.push({ ...common, type: "ring", x: p.x, y: p.y, r: 132, life: 420, damage: base * 0.95 * p.areaBonus, hit: new Set() });
  }
  burst(p.x, p.y, p.hero.color, 22);
}

function useDefenseAction() {
  const p = state.player;
  if (!p || !state.running || state.upgradesPending || state.paused) return;
  const t = now();
  if (t - p.lastGuard < 900 * (p.gearDodgeCdMult || 1)) return; // 疾风4件：闪避/格挡冷却 -25%
  p.lastGuard = t;
  const aim = normalize(p.dirX || state.mouse.x - p.x, p.dirY || state.mouse.y - p.y);
  const dodgeIds = new Set(["archer", "mage", "rogue", "alchemist", "gunner"]);
  const dodgeEmber = talentStacks("dodge_ember", p);
  if (dodgeEmber) { p.empoweredUntil = t + 3000; p.empoweredMult = 1.35 + 0.15 * (dodgeEmber - 1); }
  if (talentStacks("time_rift", p) && t - (p.lastTimeStop || -99999) >= 6000) {
    p.lastTimeStop = t;
    state.enemySlowUntil = t + 1200;
    burst(p.x, p.y, "#8fd7ff", 24);
    showToast("🕳️ 时停裂隙：敌人减速！");
  }
  if (dodgeIds.has(p.hero.id)) {
    const distance = p.hero.id === "mage" ? 78 : p.hero.id === "rogue" ? 92 : 62;
    moveEntity(p, aim.x * distance, aim.y * distance);
    p.invuln = Math.max(p.invuln, p.hero.id === "rogue" ? 720 : 520);
    burst(p.x, p.y, p.hero.color, 14);
  } else {
    p.guardUntil = Math.max(p.guardUntil, t + (p.hero.id === "guardian" ? 1250 : 900));
    p.invuln = Math.max(p.invuln, 180);
    burst(p.x, p.y, p.hero.color, 10);
  }
}

function hitEnemy(enemy, amount, knockX = 0, knockY = 0, opts = {}) {
  if (!enemy || enemy.hp <= 0 || enemy.deadCounted) return;
  const p = state.player;
  let isCrit = false;
  if (!opts.noCrit && p && Math.random() < effectiveCritChance(p)) {
    isCrit = true;
    amount *= 1 + (p.critDamage || 0.6) + (p.gearCritDamage || 0);
  }
  // 影盾重卫：正面命中只吃 35% 伤害，绕后/范围技（无击退方向）全额
  let finalAmount = amount;
  const knockLen = Math.hypot(knockX, knockY);
  if (enemy.kind === "shield" && knockLen > 0.5) {
    const dot = (knockX / knockLen) * (enemy.faceX || 0) + (knockY / knockLen) * (enemy.faceY || 0);
    if (dot < -0.3) {
      finalAmount = amount * 0.35;
      burst(enemy.x + (enemy.faceX || 0) * enemy.r, enemy.y + (enemy.faceY || 0) * enemy.r, "#8fd7ff", 6);
    }
  }
  // 精英护盾词缀：护盾先吸收
  if (enemy.shieldHp > 0) {
    const absorbed = Math.min(enemy.shieldHp, finalAmount);
    enemy.shieldHp -= absorbed;
    finalAmount -= absorbed;
    if (absorbed >= 1) {
      state.damageNumbers.push({ x: enemy.x, y: enemy.y - enemy.r - 20, vy: -0.7, life: 520, age: 0, text: `盾-${Math.round(absorbed)}`, color: "#8fd7ff", size: 14 });
    }
    if (finalAmount <= 0) { enemy.flashUntil = now() + 60; sfx("hit"); return; }
  }
  const dealt = Math.max(0, Math.min(enemy.hp, finalAmount));
  enemy.hp -= finalAmount;
  if (enemy.kind === "assassin") { enemy.stealthUntil = 0; enemy.revealedUntil = now() + 1600; }
  sfx(enemy.hp <= 0 ? "kill" : "hit");
  enemy.flashUntil = now() + 90;
  if (dealt >= 1) {
    state.damageNumbers.push({
      x: enemy.x + (Math.random() - 0.5) * 18,
      y: enemy.y - enemy.r - 8,
      vy: -0.9,
      life: 620, age: 0,
      text: (isCrit ? "暴击 " : "") + String(Math.round(dealt)),
      color: isCrit ? "#ffd166" : dealt >= 60 ? "#ffb14a" : "#fff0ba",
      size: isCrit ? 26 : dealt >= 60 ? 24 : 16
    });
    if (state.damageNumbers.length > 48) state.damageNumbers.shift();
  }
  const knockScale = enemy.kind === "shield" || enemy.boss ? 0.25 : 1;
  moveEntity(enemy, knockX * knockScale, knockY * knockScale);
  state.shake = Math.max(state.shake, 5);
  burst(enemy.x, enemy.y, enemy.color, 7);
  const lifeStealRate = Math.min(0.25, (state.player?.lifeSteal || 0) + (now() < (state.player?.lifeStealBuffUntil || 0) ? (state.player.lifeStealBuff || 0) : 0));
  if (lifeStealRate > 0 && dealt > 0) {
    const heal = dealt * lifeStealRate;
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + heal);
    if (heal >= 1) burst(state.player.x, state.player.y, "#d96a8a", 4);
  }
  if (opts.healPerHit && p && dealt > 0) {
    p.hp = Math.min(p.maxHp, p.hp + opts.healPerHit);
    burst(p.x, p.y, "#8fe3b0", 4);
  }
  // 武器自带元素（与天赋元素取较强者，不叠乘失控）
  if (opts.element && p && enemy.hp > 0) {
    const elemMult = 1 + (p.gearElementPower || 0); // 四象套/四象棱镜强化元素武器与元素天赋
    if (opts.element === "fire") { enemy.burnUntil = now() + 3000; enemy.burnDps = Math.max(enemy.burnDps || 0, p.damage * 0.14 * elemMult); }
    if (opts.element === "frost") { enemy.slowUntil = now() + 2000; enemy.slowFactor = Math.min(enemy.slowFactor || 1, Math.max(0.4, 0.62 - 0.1 * (p.gearElementPower || 0))); }
    if (opts.element === "poison") { enemy.poisonUntil = now() + 4000; enemy.poisonDps = Math.max(enemy.poisonDps || 0, p.damage * 0.12 * elemMult); }
    if (opts.element === "lightning" && dealt > 0 && !opts.noChain) {
      const target = state.enemies.filter(e => e !== enemy && e.hp > 0 && dist(enemy, e) < 190)
        .sort((a,b)=>dist(enemy,a)-dist(enemy,b))[0];
      if (target) { burst(target.x, target.y, "#8fd7ff", 10); hitEnemy(target, dealt * 0.35 * elemMult, 0, 0, { noCrit: true, noElement: true, noChain: true }); }
    }
  }
  if (!opts.noElement && p && enemy.hp > 0) {
    const elemMult = 1 + (p.gearElementPower || 0);
    const burn = talentStacks("ember_brand", p);
    if (burn) { enemy.burnUntil = now() + 3000; enemy.burnDps = Math.max(enemy.burnDps || 0, p.damage * 0.16 * burn * elemMult); }
    const frost = talentStacks("frost_bind", p);
    if (frost) { enemy.slowUntil = now() + 2000; enemy.slowFactor = Math.max(0.4, 0.72 - 0.09 * frost - 0.08 * (p.gearElementPower || 0)); }
    const venom = talentStacks("venom_sac", p);
    if (venom) { enemy.poisonUntil = now() + 4000; enemy.poisonDps = Math.max(enemy.poisonDps || 0, p.damage * 0.13 * venom * elemMult); }
    const chain = talentStacks("arc_chain", p);
    if (chain && dealt > 0) {
      const target = state.enemies.filter(e => e !== enemy && e.hp > 0 && dist(enemy, e) < 190)
        .sort((a,b)=>dist(enemy,a)-dist(enemy,b))[0];
      if (target) {
        burst(target.x, target.y, "#8fd7ff", 10);
        hitEnemy(target, dealt * (0.3 + 0.1 * chain) * (1 + (p.gearElementPower || 0)), 0, 0, { noCrit: true, noElement: true });
      }
    }
  }
  if (isCrit && talentStacks("star_crit_burst", p) && !opts.noExplosion) {
    areaDamage(enemy.x, enemy.y, 72, p.damage * talentDamageMult(p) * 0.55, false, { noCrit: true, noElement: true });
  }
  if (enemy.hp <= 0) {
    enemy.deadCounted = true;
    state.score += Math.round((enemy.boss ? 250 : enemy.elite ? 60 : 25) * (state.player.scoreBonus || 1));
    gainXp(enemy.boss ? 45 : enemy.elite ? 18 : 10);
    state.player.kills += 1;
    if (enemy.elite || enemy.boss) state.hitstopUntil = now() + (enemy.boss ? 70 : 45);
    // 分裂词缀：死亡分裂成两只小追猎影兽，必须清掉才算清房
    if (enemy.affix === "splitter" && !enemy.boss) {
      for (const off of [-34, 34]) {
        const mini = makeEnemy("chaser", enemy.x + off, enemy.y + (Math.random() - 0.5) * 30, { mini: true, hpScale: 0.8 });
        mini.awakeAt = now() + 350;
        state.enemies.push(mini);
      }
      showToast("分裂精英裂成了两只小影兽！");
    }
    const bloodpack = talentStacks("kill_bloodpack", p);
    if (bloodpack && Math.random() < 0.08 + 0.06 * bloodpack) {
      state.pickups.push({ x: enemy.x, y: enemy.y, r: 13, heal: 6 + 4 * bloodpack, age: 0, life: 12000 });
    }
    // 精英怪死亡有概率直接掉武器（战斗中即可拾取）
    if (enemy.elite && !enemy.boss && Math.random() < 0.35 + (state.player.luck || 0)) {
      dropWeaponOnGround(rollWeaponId("elite"), enemy.x, enemy.y);
      showToast("精英掉落了武器！");
    }
  }
}

function burst(x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 0.8 + Math.random() * 2.2;
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 280 + Math.random() * 220,
      age: 0,
      color
    });
  }
}

function areaDamage(x, y, radius, damage, fire = false, opts = {}) {
  state.effects.push({ type: fire ? "fire" : "nova", x, y, r: radius, life: fire ? 1400 : 230, age: 0, damage, tick: 0, hit: new Set(), hitOpts: opts });
  burst(x, y, fire ? "#ff8a3d" : "#c993ff", 16);
}

function updateTalentSystems(dt) {
  const p = state.player;
  if (!p) return;
  // 元素持续伤害（不暴击、不再触发元素，避免连锁失控）
  for (const enemy of [...state.enemies]) {
    if (enemy.hp <= 0) continue;
    enemy.statusTick = (enemy.statusTick || 0) - dt;
    if (enemy.statusTick <= 0) {
      enemy.statusTick = 500;
      let dot = 0;
      if (now() < (enemy.burnUntil || 0)) dot += (enemy.burnDps || 0) * 0.5;
      if (now() < (enemy.poisonUntil || 0)) dot += (enemy.poisonDps || 0) * 0.5;
      if (dot > 0) hitEnemy(enemy, dot, 0, 0, { noCrit: true, noElement: true });
    }
  }
  // 血包拾取
  for (const pickup of state.pickups) {
    pickup.age += dt;
    if (dist(p, pickup) < pickup.r + p.r + 8 && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + pickup.heal);
      pickup.age = pickup.life + 1;
      burst(p.x, p.y, "#ff8fa3", 12);
      showToast(`🩹 血包回复 ${pickup.heal} 生命`);
      sfx("pickup");
    }
  }
  state.pickups = state.pickups.filter(pk => pk.age <= pk.life);
  // 唤影灯笼的影火精灵（局内召唤，限时、最多 3 只）
  if (state.weaponWisps?.length) {
    state.weaponWisps = state.weaponWisps.filter(w => now() < w.until);
    for (const wisp of state.weaponWisps) {
      wisp.timer -= dt;
      if (wisp.timer <= 0 && state.enemies.some(e => e.hp > 0)) {
        wisp.timer = 700 / (1 + Math.min(0.5, (p.gearSummonPower || 0) * 0.35));
        const a = now() / 600 + wisp.seed;
        const px = p.x + Math.cos(a) * 54, py = p.y + Math.sin(a) * 38;
        const target = state.enemies.filter(e => e.hp > 0).sort((x,y)=>dist(p,x)-dist(p,y))[0];
        if (target) {
          const dir = normalize(target.x - px, target.y - py);
          state.projectiles.push({ owner:"player", type:"leech", x:px, y:py, vx:dir.x*7.2, vy:dir.y*7.2, r:7,
            life:1100, age:0, damage:p.damage * talentDamageMult(p) * 0.5 * (1 + (p.gearSummonPower || 0)), pierce:0, color:"#b878ff", homing:true,
            hitOpts:{ noCrit:true, noElement:true } });
        }
      }
    }
  }
  // 影分身哨卫：环绕并自动射击
  if (p.petCount > 0 && state.enemies.some(e => e.hp > 0)) {
    state.petTimer -= dt;
    if (state.petTimer <= 0) {
      state.petTimer = 900 / (1 + Math.min(0.5, (p.gearSummonPower || 0) * 0.35));
      for (let i = 0; i < p.petCount; i++) {
        const a = now() / 700 + i * Math.PI;
        const px = p.x + Math.cos(a) * 46, py = p.y + Math.sin(a) * 34;
        const target = state.enemies.filter(e => e.hp > 0).sort((x,y)=>dist(p,x)-dist(p,y))[0];
        if (!target) break;
        const dir = normalize(target.x - px, target.y - py);
        state.projectiles.push({ owner:"player", type:"spark", x:px, y:py, vx:dir.x*7.5, vy:dir.y*7.5, r:5,
          life:900, age:0, damage:p.damage * talentDamageMult(p) * 0.35 * (1 + (p.gearSummonPower || 0)), pierce:0, color:"#b878ff",
          hitOpts:{ noCrit:true, noElement:true } });
      }
    }
  }
}

function update(dt) {
  if (!state.running || state.paused || state.upgradesPending || state.finished) return;
  const p = state.player;
  const sec = dt / 16.67;
  p.frame += dt;
  p.invuln = Math.max(0, p.invuln - dt);
  state.shake = Math.max(0, state.shake - dt * 0.04);

  let mx = 0;
  let my = 0;
  if (state.keys.has("KeyW") || state.keys.has("ArrowUp")) my -= 1;
  if (state.keys.has("KeyS") || state.keys.has("ArrowDown")) my += 1;
  if (state.keys.has("KeyA") || state.keys.has("ArrowLeft")) mx -= 1;
  if (state.keys.has("KeyD") || state.keys.has("ArrowRight")) mx += 1;
  let move = normalize(mx, my);
  let moveScale = (mx || my) ? 1 : 0;
  if (state.joy.magnitude > 0.12) {
    move = { x: state.joy.x, y: state.joy.y };
    moveScale = Math.min(1, state.joy.magnitude);
  }
  if (moveScale > 0) {
    const buffSpeed = activeRunBuffs().reduce((m, b) => m * (b.speedMult || 1), 1);
    const speedScale = moveScale * buffSpeed * (isDefending() ? 0.62 : 1);
    moveEntity(p, move.x * p.speed * sec * speedScale, move.y * p.speed * sec * speedScale, state.doorPhase);
    p.dirX = move.x;
    p.dirY = move.y;
  }
  if (checkDoorEntry()) return;
  if (state.mouse.down) attack();

  updateTalentSystems(dt);
  updateWaves(dt);
  // 房间修正：影刺周期预警喷发 / 悬赏倒计时（纯局内）
  if (state.roomModifier === "bounty" && state.roomModifierTimer > 0) state.roomModifierTimer = Math.max(0, state.roomModifierTimer - dt);
  if (state.roomModifier === "traps" && !state.doorPhase && !state.lootPhase) {
    state.roomTrapTimer -= dt;
    if (state.roomTrapTimer <= 0) {
      state.roomTrapTimer = 3400;
      for (let i = 0; i < 3; i++) {
        const tx = i === 0 ? p.x : WALL + 140 + Math.random() * (W - WALL * 2 - 280);
        const ty = i === 0 ? p.y : WALL + 110 + Math.random() * (H - WALL * 2 - 220);
        state.effects.push({ type: "groundAoE", x: tx, y: ty, r: 62, life: 1250, triggerAt: 900, triggered: false,
          damage: 9 + state.room * 0.8, age: 0, color: "#9bd06a" });
      }
      sfx("warn");
    }
  }

  for (const enemy of [...state.enemies]) {
    if (enemy.hp <= 0) continue;
    const toP = normalize(p.x - enemy.x, p.y - enemy.y);
    enemy.faceX = toP.x; enemy.faceY = toP.y;
    if (now() >= (enemy.awakeAt || 0)) {
      updateEnemyMovement(enemy, toP, dt, sec);
      updateEnemyAttack(enemy, toP, dt);
      if (state.finished) return;
    }
    enemy.touchTimer = Math.max(0, enemy.touchTimer - dt);
    if (dist(enemy, p) < enemy.r + p.r && enemy.touchTimer <= 0 && p.invuln <= 0 && now() >= (enemy.awakeAt || 0)) {
      const reduction = getDamageReduction();
      let touchDamage = enemy.damage;
      if (enemy.kind === "charger" && enemy.aiMode === "dash") touchDamage *= 1.5;
      if (enemy.kind === "assassin" && enemy.aiMode === "dash") touchDamage *= 1.35;
      if (enemy.boss && enemy.aiMode === "bossDash") touchDamage *= 1.15;
      if (enemy.affix === "frenzy" && enemy.hp < enemy.maxHp * 0.4) touchDamage *= 1.3;
      p.hp = Math.max(0, p.hp - touchDamage * (1 - reduction) * (1 + (p.curseDamageTaken || 0)));
      p.invuln = 620;
      enemy.touchTimer = 760;
      moveEntity(enemy, -toP.x * 26, -toP.y * 26);
      state.shake = 9;
      state.hurtFlashUntil = now() + 220;
      sfx("hurt");
      burst(p.x, p.y, "#ffffff", 10);
      if (p.hp <= 0) { gameOver(); return; }
    }
  }
  // 敌人互相分离，避免叠成一团
  for (let i = 0; i < state.enemies.length; i++) {
    for (let j = i + 1; j < state.enemies.length; j++) {
      const a = state.enemies[i], b = state.enemies[j];
      const d = dist(a, b), min = a.r + b.r + 4;
      if (d > 0.01 && d < min) {
        const push = (min - d) / 2;
        const dir = normalize(b.x - a.x, b.y - a.y);
        if (!a.boss) moveEntity(a, -dir.x * push, -dir.y * push);
        if (!b.boss) moveEntity(b, dir.x * push, dir.y * push);
      }
    }
  }

  updateProjectiles(dt);
  if (state.finished) return;
  updateEventRoom(dt);
  if (state.finished) return;
  updateEffects(dt);
  if (state.finished) return;
  updateParticles(dt);
  state.enemies = state.enemies.filter(enemy => enemy.hp > 0);
  updatePickupPrompt();

  if (state.running && p.hp > 0 && !state.lootPhase && !state.doorPhase && !state.pendingExit &&
      state.currentRoom.type !== "treasure" && state.currentRoom.type !== "event" && roomCombatDone()) {
    completeRoom();
  }
}

function updateEnemyMovement(enemy, toP, dt, sec) {
  const p = state.player;
  const d = dist(enemy, p);
  let vx = 0, vy = 0;
  const frenzy = enemy.affix === "frenzy" && enemy.hp < enemy.maxHp * 0.4 ? 1.35 : 1;
  let speed = enemy.speed * frenzy * (1 + (p?.curseEnemySpeed || 0)); // 逆风铃诅咒：敌人移速提升
  if (now() < (enemy.slowUntil || 0)) speed *= enemy.slowFactor || 0.65;
  if (now() < (state.enemySlowUntil || 0)) speed *= 0.55;
  enemy.telegraph = Math.max(0, (enemy.telegraph || 0) - dt);

  if (enemy.boss && enemy.aiMode === "bossDash") {
    enemy.aiTimer -= dt;
    vx = enemy.dashX * (enemy.dashSpeed || 5);
    vy = enemy.dashY * (enemy.dashSpeed || 5);
    burst(enemy.x, enemy.y, enemy.color, 2);
    if (enemy.aiTimer <= 0) enemy.aiMode = "approach";
  } else if (enemy.boss && (now() < (enemy.phaseTransitionUntil || 0) || enemy.pendingBossAttack)) {
    vx = toP.x * speed * 0.18; vy = toP.y * speed * 0.18; // 预警/阶段转换时明显减速，给走位窗口
  } else if (enemy.boss || enemy.kind === "chaser" || enemy.kind === "shield" || !enemy.kind || enemy.type === "grunt") {
    vx = toP.x * speed; vy = toP.y * speed;
  } else if (enemy.kind === "bomber") {
    // 爆囊影鬼：快速贴近，距离够近开始引线（闪烁+膨胀预警），引线烧完自爆；提前击杀可拆弹
    if (enemy.aiMode === "fuse") {
      enemy.telegraph = Math.max(enemy.telegraph, 80);
      vx = toP.x * speed * 0.35; vy = toP.y * speed * 0.35;
    } else {
      vx = toP.x * speed; vy = toP.y * speed;
      if (d < 96) { enemy.aiMode = "fuse"; enemy.aiTimer = 720; enemy.telegraph = 720; sfx("warn"); }
    }
  } else if (enemy.kind === "assassin") {
    // 隐影刺客：绕侧接近 → 隐身（半透明）→ 显形预警线 → 突刺；被打中会现形
    enemy.stealthCooldown = Math.max(0, (enemy.stealthCooldown || 0) - dt);
    enemy.aiTimer -= dt;
    if (enemy.aiMode === "windup") {
      enemy.telegraph = Math.max(enemy.telegraph, 80);
      if (enemy.aiTimer <= 0) { enemy.aiMode = "dash"; enemy.aiTimer = 300; enemy.revealedUntil = now() + 900; sfx("warn"); }
    } else if (enemy.aiMode === "dash") {
      vx = enemy.dashX * 8.2; vy = enemy.dashY * 8.2;
      burst(enemy.x, enemy.y, enemy.baseColor || enemy.color, 2);
      if (enemy.aiTimer <= 0) { enemy.aiMode = "recover"; enemy.aiTimer = 800; enemy.stealthCooldown = 2400; }
    } else if (enemy.aiMode === "recover") {
      vx = -toP.x * speed * 0.5; vy = -toP.y * speed * 0.5;
      if (enemy.aiTimer <= 0) enemy.aiMode = "approach";
    } else {
      const orbit = d > 230 ? 0.85 : 0.25;
      vx = toP.x * speed * orbit + -toP.y * speed * 0.8 * enemy.strafeDir;
      vy = toP.y * speed * orbit + toP.x * speed * 0.8 * enemy.strafeDir;
      if (enemy.stealthCooldown <= 0 && now() > (enemy.revealedUntil || 0)) {
        enemy.stealthUntil = now() + 1500;
        enemy.stealthCooldown = 4200;
      }
      if (d < 300 && d > 80 && enemy.stealthCooldown > 2600 && now() > (enemy.stealthUntil || 0)) {
        enemy.aiMode = "windup"; enemy.aiTimer = 560;
        enemy.dashX = toP.x; enemy.dashY = toP.y; enemy.telegraph = 560;
        enemy.stealthUntil = 0; enemy.revealedUntil = now() + 1200;
      }
    }
  } else if (enemy.kind === "shooter" || enemy.kind === "scatter" || enemy.kind === "summoner" || enemy.kind === "healer") {
    const want = enemy.kind === "summoner" ? 350 : enemy.kind === "healer" ? 360 : enemy.kind === "scatter" ? 300 : 340;
    enemy.strafeTimer -= dt;
    if (enemy.strafeTimer <= 0) { enemy.strafeTimer = 1300 + Math.random() * 1000; enemy.strafeDir *= -1; }
    const radial = d < want - 50 ? -1 : d > want + 60 ? 1 : 0;
    vx = toP.x * speed * radial + -toP.y * speed * 0.55 * enemy.strafeDir;
    vy = toP.y * speed * radial + toP.x * speed * 0.55 * enemy.strafeDir;
  } else if (enemy.kind === "charger") {
    enemy.dashCooldown = Math.max(0, enemy.dashCooldown - dt);
    enemy.aiTimer -= dt;
    if (enemy.aiMode === "windup") {
      enemy.telegraph = Math.max(enemy.telegraph, 60);
      if (enemy.aiTimer <= 0) { enemy.aiMode = "dash"; enemy.aiTimer = 340; sfx("warn"); }
    } else if (enemy.aiMode === "dash") {
      vx = enemy.dashX * 7.4; vy = enemy.dashY * 7.4;
      burst(enemy.x, enemy.y, enemy.baseColor || enemy.color, 2);
      if (enemy.aiTimer <= 0) { enemy.aiMode = "recover"; enemy.aiTimer = 720; enemy.dashCooldown = 1900; }
    } else if (enemy.aiMode === "recover") {
      vx = toP.x * speed * 0.35; vy = toP.y * speed * 0.35;
      if (enemy.aiTimer <= 0) enemy.aiMode = "approach";
    } else {
      vx = toP.x * speed; vy = toP.y * speed;
      if (d < 310 && d > 90 && enemy.dashCooldown <= 0) {
        enemy.aiMode = "windup";
        enemy.aiTimer = 620;
        enemy.dashX = toP.x; enemy.dashY = toP.y;
        enemy.telegraph = 620;
      }
    }
  }
  if (enemy.affix === "swift" && Math.random() < 0.3) burst(enemy.x, enemy.y, "#8fd7ff", 1);
  moveEntity(enemy, vx * sec, vy * sec);
}

function updateEnemyAttack(enemy, toP, dt) {
  enemy.shootTimer = Math.max(0, (enemy.shootTimer || 0) - dt);
  if (enemy.boss) {
    // 阶段变化：半血进入二阶段，短暂停手 + 明确提示，之后招式间隔缩短但仍留窗口
    if (enemy.phase === 1 && enemy.hp <= enemy.maxHp * 0.5) {
      enemy.phase = 2;
      enemy.phaseTransitionUntil = now() + 950;
      enemy.pendingBossAttack = null;
      enemy.burstTimer = Math.max(enemy.burstTimer, 1500);
      enemy.specialTimer = Math.max(enemy.specialTimer, 2400);
      enemy.shootTimer = Math.max(enemy.shootTimer, 1100);
      enemy.speed *= 1.12;
      state.effects.push({ type: "warning", x: enemy.x, y: enemy.y, r: enemy.r * 3.6, life: 950, age: 0, color: "#ff4f6d", pattern: enemy.pattern });
      burst(enemy.x, enemy.y, "#ff4f6d", 42);
      state.shake = Math.max(state.shake, 8);
      showToast(`⚠ ${enemy.name} 进入二阶段，招式加快！`);
      sfx("warn");
      return;
    }
    if (now() < (enemy.phaseTransitionUntil || 0)) return;
    // 大招预警：先锁定方向并亮预警圈 0.65/0.85 秒，再释放；预警期间不放其他攻击
    if (enemy.pendingBossAttack) {
      enemy.telegraph = Math.max(enemy.telegraph || 0, 80);
      if (now() >= enemy.pendingBossAttack.at) {
        const pending = enemy.pendingBossAttack;
        enemy.pendingBossAttack = null;
        if (pending.kind === "special") bossSpecialAttack(enemy, pending.toP);
        else bossBurstAttack(enemy, pending.toP);
        // 大招之间强制留走位窗口，不连发糊脸
        enemy.shootTimer = Math.max(enemy.shootTimer, 700);
        enemy.burstTimer = Math.max(enemy.burstTimer, 1100);
        enemy.specialTimer = Math.max(enemy.specialTimer, 1500);
      }
      return;
    }
    enemy.burstTimer = Math.max(0, enemy.burstTimer - dt);
    enemy.specialTimer = Math.max(0, enemy.specialTimer - dt);
    const phase2 = enemy.phase === 2;
    if (enemy.specialTimer <= 0) {
      enemy.specialTimer = (phase2 ? 3600 : 4300) + Math.random() * 900;
      enemy.pendingBossAttack = { kind: "special", at: now() + 850, toP: { ...toP } };
      enemy.telegraph = 850;
      state.effects.push({ type: "warning", x: enemy.x, y: enemy.y, r: enemy.r * 3.4, life: 850, age: 0, color: "#ff4f6d", pattern: enemy.pattern });
      sfx("warn");
      return;
    }
    if (enemy.burstTimer <= 0) {
      enemy.burstTimer = (phase2 ? 2100 : 2500) + Math.random() * 650;
      enemy.pendingBossAttack = { kind: "burst", at: now() + 650, toP: { ...toP } };
      enemy.telegraph = 650;
      state.effects.push({ type: "warning", x: enemy.x, y: enemy.y, r: enemy.r * 3.0, life: 650, age: 0, color: "#ffb14a", pattern: enemy.pattern });
      sfx("warn");
      return;
    }
    if (enemy.shootTimer <= 0) {
      enemy.shootTimer = phase2 ? 880 : 1020;
      bossBasicAttack(enemy, toP);
    }
    return;
  }
  if (enemy.kind === "bomber") {
    if (enemy.aiMode === "fuse") {
      enemy.aiTimer -= dt;
      if (enemy.aiTimer <= 0 && enemy.hp > 0) {
        // 自爆：范围伤害有 0.72 秒引线预警，走位/闪避可躲；不计击杀奖励
        enemy.hp = 0; enemy.deadCounted = true;
        burst(enemy.x, enemy.y, "#ff8a3d", 36);
        state.effects.push({ type: "warning", x: enemy.x, y: enemy.y, r: 96, life: 320, age: 0, color: "#ff8a3d" });
        state.shake = Math.max(state.shake, 10);
        sfx("hurt");
        const p = state.player;
        if (p && p.invuln <= 0 && dist(enemy, p) < 96 + p.r) {
          p.hp = Math.max(0, p.hp - enemy.damage * 1.6 * (1 - getDamageReduction()) * (1 + (p.curseDamageTaken || 0)));
          p.invuln = 650; state.hurtFlashUntil = now() + 220;
          if (p.hp <= 0) gameOver();
        }
      }
    }
  } else if (enemy.kind === "healer") {
    enemy.healTimer = Math.max(0, (enemy.healTimer || 0) - dt);
    if (enemy.healTimer <= 650) enemy.telegraph = Math.max(enemy.telegraph || 0, 80);
    if (enemy.healTimer <= 0) {
      enemy.healTimer = 2900;
      // 治疗最残的友军（不治 Boss、不治自己），绿色连线明确提示集火优先级
      const target = state.enemies.filter(e => e !== enemy && !e.boss && e.hp > 0 && e.hp < e.maxHp * 0.92)
        .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (target) {
        const heal = Math.round(target.maxHp * 0.14);
        target.hp = Math.min(target.maxHp, target.hp + heal);
        state.effects.push({ type: "healBeam", x: enemy.x, y: enemy.y, x2: target.x, y2: target.y, r: 0, life: 520, age: 0, color: "#7fe8b0" });
        state.damageNumbers.push({ x: target.x, y: target.y - target.r - 14, vy: -0.8, life: 700, age: 0, text: `+${heal}`, color: "#7fe8b0", size: 17 });
        burst(target.x, target.y, "#7fe8b0", 12);
        sfx("pickup");
      }
    }
  } else if (enemy.kind === "shooter") {
    if (enemy.shootTimer <= 380) enemy.telegraph = Math.max(enemy.telegraph || 0, 80);
    if (enemy.shootTimer <= 0) {
      enemy.shootTimer = (2150 + Math.random() * 450) * (state.roomModifier === "barrage" ? 0.8 : 1);
      fireEnemyShot(enemy, toP.x * 3.3, toP.y * 3.3, { type: "enemyShot", r: 6, damageScale: 0.72, life: 2400, color: "#ff5fd2" });
      sfx("shoot");
    }
  } else if (enemy.kind === "scatter") {
    if (enemy.shootTimer <= 420) enemy.telegraph = Math.max(enemy.telegraph || 0, 80);
    if (enemy.shootTimer <= 0) {
      enemy.shootTimer = (2650 + Math.random() * 500) * (state.roomModifier === "barrage" ? 0.8 : 1);
      const a = Math.atan2(toP.y, toP.x);
      for (const off of [-0.24, 0, 0.24]) {
        fireEnemyShot(enemy, Math.cos(a + off) * 3.0, Math.sin(a + off) * 3.0, { type: "enemyShot", r: 6, damageScale: 0.58, life: 2200, color: "#ffb14a" });
      }
      sfx("shoot");
    }
  } else if (enemy.kind === "summoner") {
    enemy.summonTimer = Math.max(0, (enemy.summonTimer || 0) - dt);
    if (enemy.summonTimer <= 650) enemy.telegraph = Math.max(enemy.telegraph || 0, 80);
    if (enemy.summonTimer <= 0) {
      enemy.summonTimer = 4600;
      const aliveMinions = state.enemies.filter(e => !e.boss && e.hp > 0).length + state.spawnWarnings.length;
      if (enemy.summonsLeft > 0 && aliveMinions < 10) {
        const count = Math.min(2, enemy.summonsLeft);
        enemy.summonsLeft -= count;
        for (let i = 0; i < count; i++) {
          state.spawnWarnings.push({
            kind: "chaser", elite: false,
            x: clamp(enemy.x + (i === 0 ? -64 : 64), WALL + 40, W - WALL - 40),
            y: clamp(enemy.y + 44, WALL + 40, H - WALL - 40),
            age: 0, delay: 650
          });
        }
        showToast("唤影祭司召唤了小影兽！");
        sfx("warn");
      }
    }
  }
}

function bossBasicAttack(enemy, toP) {
  const a = Math.atan2(toP.y, toP.x);
  const pattern = enemy.pattern;
  if (pattern === "triple" || pattern === "fan") {
    [-0.18, 0, 0.18].forEach(offset => fireEnemyShot(enemy, Math.cos(a + offset) * 4.1, Math.sin(a + offset) * 4.1, { r: 7, damageScale: 0.55, life: 1900 }));
    return;
  }
  if (pattern === "cross") {
    [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(offset => fireEnemyShot(enemy, Math.cos(offset) * 3.6, Math.sin(offset) * 3.6, { r: 6, damageScale: 0.48, life: 1900 }));
    return;
  }
  if (pattern === "star") {
    [-0.38, 0, 0.38].forEach(offset => fireEnemyShot(enemy, Math.cos(a + offset) * 4.2, Math.sin(a + offset) * 4.2, { r: 6, damageScale: 0.52, life: 2000 }));
    return;
  }
  fireEnemyShot(enemy, toP.x * 3.9, toP.y * 3.9, { type: "bossShot", r: enemy.pattern === "eruption" ? 10 : 8, damageScale: 0.62, life: 2200 });
}

function bossBurstAttack(enemy, toP) {
  const t = now() / 700;
  const a = Math.atan2(toP.y, toP.x);
  if (enemy.pattern === "radial") fireRadial(enemy, 12, 2.9, t, { r: 6, damageScale: 0.52 });
  if (enemy.pattern === "triple") [-0.42, -0.18, 0.18, 0.42].forEach(offset => fireEnemyShot(enemy, Math.cos(a + offset) * 4.4, Math.sin(a + offset) * 4.4, { r: 7, damageScale: 0.62 }));
  if (enemy.pattern === "mines") fireRadial(enemy, 8, 2.0, t, { r: 11, damageScale: 0.48, life: 3200, type: "bossMine" });
  if (enemy.pattern === "cross") [0, Math.PI / 4, Math.PI / 2, Math.PI * 0.75, Math.PI, Math.PI * 1.25, Math.PI * 1.5, Math.PI * 1.75].forEach(angle => fireEnemyShot(enemy, Math.cos(angle) * 4.0, Math.sin(angle) * 4.0, { r: 8, damageScale: 0.56 }));
  if (enemy.pattern === "summon") {
    spawnBossMinion(enemy);
    fireRadial(enemy, 10, 2.8, t, { r: 6, damageScale: 0.46 });
  }
  if (enemy.pattern === "spiral") fireRadial(enemy, 8, 3.3, t * 1.7, { r: 6, damageScale: 0.54 });
  if (enemy.pattern === "fan") [-0.68, -0.42, -0.2, 0, 0.2, 0.42, 0.68].forEach(offset => fireEnemyShot(enemy, Math.cos(a + offset) * 4.5, Math.sin(a + offset) * 4.5, { r: 5, damageScale: 0.48, life: 1600 }));
  if (enemy.pattern === "eruption") {
    fireRadial(enemy, 10, 2.3, t, { r: 10, damageScale: 0.58, type: "bossMine" });
    state.effects.push({ type: "warning", x: state.player.x, y: state.player.y, r: 80, life: 520, age: 0, color: enemy.color, pattern: enemy.pattern });
  }
  if (enemy.pattern === "star") fireRadial(enemy, 9, 3.8, t, { r: 7, damageScale: 0.58 });
  if (enemy.pattern === "void") {
    fireRadial(enemy, 12, 2.8, t, { r: 7, damageScale: 0.52 });
    fireEnemyShot(enemy, toP.x * 5.2, toP.y * 5.2, { r: 10, damageScale: 0.72, life: 1400, type: "voidRay" });
  }
  if (Math.random() < 0.32) bossGroundAoE(enemy, state.player.x, state.player.y, enemy.pattern === "eruption" ? 108 : 78);
  if (Math.random() < 0.22 && state.enemies.filter(e => !e.boss).length < 4) spawnBossMinion(enemy);
  state.effects.push({ type: "warning", x: enemy.x, y: enemy.y, r: enemy.r * 3.2, life: 380, age: 0, color: enemy.color, pattern: enemy.pattern });
}

function bossSpecialAttack(enemy, toP) {
  const t = now() / 500;
  const p = state.player;
  if (enemy.pattern === "radial") {
    bossCharge(enemy, toP, 95);
    fireRadial(enemy, 8, 4.0, t, { r: 9, damageScale: 0.72, type: "boneShard" });
    state.effects.push({ type: "bonePrison", x: p.x, y: p.y, r: 76, life: 780, age: 0, color: enemy.color, pattern: enemy.pattern });
  }
  if (enemy.pattern === "triple") {
    bossCharge(enemy, toP, 125);
    for (let i = -1; i <= 1; i++) {
      const a = Math.atan2(toP.y, toP.x) + i * 0.5;
      fireEnemyShot(enemy, Math.cos(a) * 5.3, Math.sin(a) * 5.3, { r: 10, damageScale: 0.76, type: "bloodLance", life: 1500 });
    }
    state.effects.push({ type: "bloodRitual", x: enemy.x, y: enemy.y, r: 110, life: 720, age: 0, color: enemy.color, pattern: enemy.pattern });
  }
  if (enemy.pattern === "mines") {
    bossGroundAoE(enemy, p.x, p.y, 98, 880);
    for (let i = 0; i < 5; i++) {
      const a = t + i * Math.PI * 0.4;
      fireEnemyShot(enemy, Math.cos(a) * 1.4, Math.sin(a) * 1.4, { r: 13, damageScale: 0.6, life: 3800, type: "bossMine" });
    }
    state.effects.push({ type: "mawPulse", x: enemy.x, y: enemy.y, r: 120, life: 700, age: 0, color: enemy.color, pattern: enemy.pattern });
  }
  if (enemy.pattern === "cross") {
    bossCharge(enemy, toP, 82);
    [0, Math.PI / 2].forEach(axis => {
      [-1, 1].forEach(side => fireEnemyShot(enemy, Math.cos(axis) * side * 5.0, Math.sin(axis) * side * 5.0, { r: 11, damageScale: 0.76, type: "gearBlade", life: 1800 }));
    });
    state.effects.push({ type: "gearSpin", x: enemy.x, y: enemy.y, r: 100, life: 700, age: 0, color: enemy.color, pattern: enemy.pattern });
  }
  if (enemy.pattern === "summon") {
    spawnBossMinion(enemy);
    spawnBossMinion(enemy);
    fireRadial(enemy, 12, 2.7, t, { r: 6, damageScale: 0.45, type: "poisonSeed" });
    state.effects.push({ type: "hiveCloud", x: enemy.x, y: enemy.y, r: 130, life: 900, age: 0, color: enemy.color, pattern: enemy.pattern });
  }
  if (enemy.pattern === "spiral") {
    bossCharge(enemy, toP, 130);
    fireRadial(enemy, 16, 2.55, t, { r: 5, damageScale: 0.4, type: "stormBolt" });
    state.effects.push({ type: "stormEye", x: enemy.x, y: enemy.y, r: 120, life: 850, age: 0, color: enemy.color, pattern: enemy.pattern });
  }
  if (enemy.pattern === "fan") {
    bossCharge(enemy, toP, 150);
    const a = Math.atan2(toP.y, toP.x);
    for (let i = -4; i <= 4; i++) fireEnemyShot(enemy, Math.cos(a + i * 0.16) * 5.1, Math.sin(a + i * 0.16) * 5.1, { r: 6, damageScale: 0.55, type: "mirrorKnife", life: 1300 });
    state.effects.push({ type: "mirrorFlash", x: enemy.x, y: enemy.y, r: 95, life: 620, age: 0, color: enemy.color, pattern: enemy.pattern });
  }
  if (enemy.pattern === "eruption") {
    bossGroundAoE(enemy, p.x, p.y, 112, 720);
    state.effects.push({ type: "lavaMark", x: p.x, y: p.y, r: 95, life: 760, age: 0, color: enemy.color, pattern: enemy.pattern });
    fireRadial(enemy, 10, 3.2, t, { r: 10, damageScale: 0.58, type: "lavaRock" });
  }
  if (enemy.pattern === "star") {
    bossGroundAoE(enemy, p.x, p.y, 88, 700);
    fireRadial(enemy, 5, 4.7, t, { r: 10, damageScale: 0.72, type: "iceStar" });
    fireRadial(enemy, 10, 2.6, t + Math.PI / 5, { r: 5, damageScale: 0.38, type: "iceShard" });
    state.effects.push({ type: "frostBloom", x: enemy.x, y: enemy.y, r: 116, life: 760, age: 0, color: enemy.color, pattern: enemy.pattern });
  }
  if (enemy.pattern === "void") {
    bossCharge(enemy, toP, 105);
    fireRadial(enemy, 14, 2.4, t, { r: 6, damageScale: 0.45, type: "voidOrb" });
    fireEnemyShot(enemy, toP.x * 5.6, toP.y * 5.6, { r: 12, damageScale: 0.82, life: 1350, type: "voidRay" });
    state.effects.push({ type: "voidRift", x: enemy.x, y: enemy.y, r: 135, life: 860, age: 0, color: enemy.color, pattern: enemy.pattern });
  }
}

function isDefending() {
  const p = state.player;
  if (!p) return false;
  const blockIds = new Set(["knight", "guardian", "warlock", "engineer", "sister"]);
  return p.guardUntil > now() || (blockIds.has(p.hero.id) && (state.keys.has("ShiftLeft") || state.keys.has("ShiftRight")));
}

function getDamageReduction() {
  const p = state.player;
  if (!p) return 0;
  const buffDefense = activeRunBuffs().reduce((sum, b) => sum + (b.defenseAdd || 0), 0);
  const passive = clamp((p.defense || 0) + buffDefense, 0, 0.6);
  if (p.guardUntil > now()) return Math.min(0.9, passive + 0.28);
  if (isDefending()) return Math.min(0.85, passive + 0.15);
  return passive;
}

function explodeProjectile(pr) {
  if (!pr.explode || pr.exploded) return;
  pr.exploded = true;
  areaDamage(pr.x, pr.y, pr.explode, pr.damage, pr.fire, pr.hitOpts || {});
}

function updateProjectiles(dt) {
  for (const pr of state.projectiles) {
    if (state.finished) break;
    pr.age += dt;
    if (pr.owner === "player" && pr.homing) {
      const target = state.enemies.filter(e => e.hp > 0).sort((a, b) => dist(pr, a) - dist(pr, b))[0];
      if (target) {
        const speed = Math.hypot(pr.vx, pr.vy) || 5.4;
        const cur = Math.atan2(pr.vy, pr.vx);
        let diff = Math.atan2(target.y - pr.y, target.x - pr.x) - cur;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const turn = clamp(diff, -0.14, 0.14) * (dt / 16.67);
        pr.vx = Math.cos(cur + turn) * speed;
        pr.vy = Math.sin(cur + turn) * speed;
      }
    }
    if (pr.owner === "player" && pr.type === "boomerang") {
      const p = state.player;
      if (!pr.returning && (pr.age > pr.life * 0.42 || Math.hypot(pr.x - pr.startX, pr.y - pr.startY) > 360)) {
        pr.returning = true;
        pr.hitEnemies = new Set(); // 返回途中可再次命中
      }
      if (pr.returning && p) {
        const toP = normalize(p.x - pr.x, p.y - pr.y);
        pr.vx = toP.x * 8.2;
        pr.vy = toP.y * 8.2;
        if (dist(pr, p) < 30) pr.age = pr.life + 1;
      }
    }
    pr.x += pr.vx * (dt / 16.67);
    pr.y += pr.vy * (dt / 16.67);
    if (pr.type === "bomb") pr.vy += 0.045 * (dt / 16.67);

    if (pr.owner === "enemy") {
      const p = state.player;
      if (pr.x < WALL + pr.r * 0.5 || pr.x > W - WALL - pr.r * 0.5 ||
          pr.y < WALL + pr.r * 0.5 || pr.y > H - WALL - pr.r * 0.5 ||
          circleHitsObstacle(pr.x, pr.y, pr.r * 0.7)) {
        burst(pr.x, pr.y, "#ff5fd2", 5);
        pr.age = pr.life + 1;
        continue;
      }
      if (p && p.invuln <= 0 && dist(pr, p) < pr.r + p.r) {
        const reduction = getDamageReduction();
        p.hp = Math.max(0, p.hp - pr.damage * (1 - reduction) * (1 + (p.curseDamageTaken || 0)));
        p.invuln = 520;
        pr.age = pr.life + 1;
        state.hurtFlashUntil = now() + 220;
        sfx("hurt");
        burst(p.x, p.y, "#ffffff", 10);
        if (p.hp <= 0) gameOver();
      }
      continue;
    }

    if (!pr.hitEnemies) pr.hitEnemies = new Set();
    for (const enemy of state.enemies) {
      if (enemy.hp > 0 && !pr.hitEnemies.has(enemy) && dist(pr, enemy) < pr.r + enemy.r) {
        pr.hitEnemies.add(enemy);
        hitEnemy(enemy, pr.damage, pr.vx * 1.4, pr.vy * 1.4, pr.hitOpts || {});
        if (pr.leech) state.player.hp = Math.min(state.player.maxHp, state.player.hp + pr.leech);
        if (pr.explode) {
          explodeProjectile(pr);
          pr.age = pr.life + 1;
          break;
        }
        pr.pierce = (pr.pierce || 0) - 1;
        if (pr.pierce < 0) {
          pr.age = pr.life + 1;
          break;
        }
      }
    }
    if (pr.type === "mine" && pr.age > pr.life - 20) {
      explodeProjectile(pr);
      pr.age = pr.life + 1;
    }
    const hitWall = pr.x < WALL + pr.r * 0.5 || pr.x > W - WALL - pr.r * 0.5 ||
      pr.y < WALL + pr.r * 0.5 || pr.y > H - WALL - pr.r * 0.5 ||
      (pr.type !== "mine" && circleHitsObstacle(pr.x, pr.y, pr.r * 0.7));
    if (hitWall) {
      if (pr.bounce > 0 && pr.type !== "boomerang") {
        pr.bounce -= 1;
        if (pr.x < WALL + 18 || pr.x > W - WALL - 18) pr.vx = -pr.vx;
        if (pr.y < WALL + 18 || pr.y > H - WALL - 18) pr.vy = -pr.vy;
        if (circleHitsObstacle(pr.x, pr.y, pr.r * 0.7)) { pr.vx = -pr.vx; pr.vy = -pr.vy; }
        pr.x = clamp(pr.x, WALL + 18, W - WALL - 18);
        pr.y = clamp(pr.y, WALL + 18, H - WALL - 18);
        pr.hitEnemies = new Set();
        burst(pr.x, pr.y, "#8fd7ff", 6);
      } else if (pr.type === "boomerang" && !pr.returning) {
        pr.returning = true;
        pr.hitEnemies = new Set();
        pr.x = clamp(pr.x, WALL + 18, W - WALL - 18);
        pr.y = clamp(pr.y, WALL + 18, H - WALL - 18);
      } else if (pr.type !== "boomerang") {
        burst(pr.x, pr.y, pr.owner === "enemy" ? "#ff5fd2" : "#ffe7a8", 5);
        explodeProjectile(pr);
        pr.age = pr.life + 1;
      }
    }
  }
  state.projectiles = state.projectiles.filter(pr => pr.age <= pr.life);
}

function updateEffects(dt) {
  for (const ef of state.effects) {
    if (state.finished) break;
    ef.age += dt;
    if (ef.type === "arc" || ef.type === "greatsword" || ef.type === "stab" || ef.type === "bash") {
      for (const enemy of state.enemies) {
        if (ef.hit.has(enemy)) continue;
        const toE = normalize(enemy.x - ef.x, enemy.y - ef.y);
        const dot = toE.x * ef.dx + toE.y * ef.dy;
        const arcWidth = ef.arcWidth ?? (ef.type === "stab" ? 0.62 : ef.type === "greatsword" ? 0.08 : 0.28);
        if (dist(ef, enemy) < ef.r + enemy.r && dot > arcWidth) {
          ef.hit.add(enemy);
          hitEnemy(enemy, ef.damage, toE.x * (ef.knock || 18), toE.y * (ef.knock || 18), ef.hitOpts || {});
        }
      }
    }
    if (ef.type === "ring") {
      for (const enemy of state.enemies) {
        if (ef.hit.has(enemy)) continue;
        const toE = normalize(enemy.x - ef.x, enemy.y - ef.y);
        if (dist(ef, enemy) < ef.r + enemy.r) {
          ef.hit.add(enemy);
          hitEnemy(enemy, ef.damage, toE.x * (ef.knock || 16), toE.y * (ef.knock || 16), ef.hitOpts || {});
        }
      }
    }
    if (ef.type === "nova" || ef.type === "fire") {
      ef.tick -= dt;
      if (ef.tick <= 0) {
        ef.tick = ef.type === "fire" ? 210 : 9999;
        for (const enemy of state.enemies) {
          if (dist(ef, enemy) < ef.r + enemy.r && (ef.type === "fire" || !ef.hit.has(enemy))) {
            ef.hit.add(enemy);
            hitEnemy(enemy, ef.type === "fire" ? ef.damage * 0.32 : ef.damage * 0.9, 0, 0, ef.hitOpts || {});
          }
        }
      }
    }
    if (ef.type === "groundAoE" && !ef.triggered && ef.age >= ef.triggerAt) {
      ef.triggered = true;
      const p = state.player;
      if (p && p.invuln <= 0 && dist(ef, p) < ef.r + p.r) {
        const reduction = getDamageReduction();
        p.hp = Math.max(0, p.hp - ef.damage * (1 - reduction) * (1 + (p.curseDamageTaken || 0)));
        p.invuln = 650;
        state.hurtFlashUntil = now() + 220;
        sfx("hurt");
        burst(p.x, p.y, ef.color || "#ff4f6d", 16);
        if (p.hp <= 0) gameOver();
      }
      burst(ef.x, ef.y, ef.color || "#ff4f6d", 24);
    }
  }
  state.effects = state.effects.filter(ef => ef.age <= ef.life);
}

function updateParticles(dt) {
  for (const num of state.damageNumbers) {
    num.age += dt;
    num.y += num.vy * (dt / 16.67);
    num.vy *= 0.96;
  }
  state.damageNumbers = state.damageNumbers.filter(num => num.age <= num.life);
  for (const pt of state.particles) {
    pt.age += dt;
    pt.x += pt.vx * (dt / 16.67);
    pt.y += pt.vy * (dt / 16.67);
    pt.vx *= 0.98;
    pt.vy *= 0.98;
  }
  state.particles = state.particles.filter(pt => pt.age <= pt.life);
}

function completeRoom() {
  if (state.finished || !state.player || state.player.hp <= 0 || state.lootPhase || state.roomCleared) return;
  state.roomCleared = true;
  // 清房武器掉落：先进入拾取阶段，捡完（或放弃）再结算升级
  const source = state.currentRoom.type === "boss" ? "boss" : state.currentRoom.type === "elite" ? "elite" : "normal";
  if (maybeDropWeapon(source)) {
    enterLootPhase("room", "武器掉落！走近按 G / 点「拾」拾取，未拾取将留在本房间");
    return;
  }
  finalizeCompleteRoom();
}

function finalizeCompleteRoom() {
  if (state.finished || !state.player || state.player.hp <= 0) return;
  state.running = false;
  state.roomChoicePending = false;
  state.score += Math.round((100 + state.room * 20) * (state.player.scoreBonus || 1));
  if (state.roomModifier) {
    const bountyDone = state.roomModifier !== "bounty" || state.roomModifierTimer > 0;
    if (bountyDone) {
      state.score += Math.round(150 * (state.player.scoreBonus || 1));
      showToast(`${ROOM_MODIFIERS[state.roomModifier].icon} ${ROOM_MODIFIERS[state.roomModifier].name}完成，额外奖励已结算！`);
    } else {
      showToast("⏳ 悬赏超时，无额外奖励（无惩罚）");
    }
  }
  state.lootedThisReward = false;
  addLootChoices(getLootCount(), false);
  if (state.pendingTalentChoices > 0) {
    state.upgradesPending = true;
    state.talentAdvanceRoom = true;
    renderUpgradeChoices(getUpgradeChoices());
    showOverlay(
      `${chapterLabel()} 完成 · 升到 Lv.${state.level}`,
      "选择一项天赋构筑流派；有装备时先选一件或点「放弃装备」。结算完门会打开，走进一扇门进入下一房间。",
      "查看天赋"
    );
    return;
  }
  // 经验没满：不强行升级，直接结算开门
  state.upgradesPending = false;
  renderUpgradeChoices([]);
  state.room += 1;
  state.pendingExit = true;
  if (state.lootChoicesPending) {
    showOverlay(`${chapterLabel(state.room - 1)} 完成`, "经验未满，暂未升级。先选一件装备或点「放弃装备」，随后门会打开。", "查看装备");
  } else {
    openExitDoors(getRoomChoices());
  }
}

function getLootCount() {
  const type = state.currentRoom.type;
  const modifierBonus = state.roomModifier && (state.roomModifier !== "bounty" || state.roomModifierTimer > 0) ? 1 : 0;
  if (type === "boss") return state.player.extraBossLoot ? 3 : 2;
  if (type === "elite") return (Math.random() < 0.85 + state.player.luck ? 2 : 1) + modifierBonus;
  if (Math.random() < 0.35 + state.player.luck) return 1 + modifierBonus;
  return modifierBonus;
}

function lootItemWeight(item, p = state.player) {
  // 章节越深高品质概率越高；适度倾向已持有套装部件与当前构筑联动，保留随机性
  const chapter = chapterIndexForRoom();
  const rarityWeights = [
    { common: 55, rare: 32, legendary: 8, set: 3, cursed: 2, exclusive: 4, mythic: 0.5 },
    { common: 42, rare: 38, legendary: 13, set: 4, cursed: 3, exclusive: 5, mythic: 0.8 },
    { common: 30, rare: 42, legendary: 19, set: 5, cursed: 4, exclusive: 6, mythic: 1.2 }
  ][chapter] || {};
  let weight = rarityWeights[item.rarity] ?? 10;
  if (["legendary", "set", "cursed", "exclusive", "mythic"].includes(item.rarity)) weight *= 1 + (p?.luck || 0);
  const setId = gearSetIdOf(item);
  if (setId && p) {
    const have = gearSetCount(setId, p);
    if (have === 1) weight *= 4;        // 差 1 件触发 2 件套，强引导
    else if (have === 2) weight *= 4; // 朝 4 件套构筑
    else if (have === 3) weight *= 4.5;   // 差 1 件触发 4 件套
    else if (have >= 4) weight *= 0.6;  // 已集齐，降低重复套装权重
  }
  const tags = itemSynergyTags(item);
  if (p && ((tags.includes("crit") && talentStacks("crit_edge", p)) ||
      (tags.includes("elements") && (talentStacks("ember_brand", p) || talentStacks("frost_bind", p) || talentStacks("venom_sac", p) || talentStacks("arc_chain", p) || currentWeapon(p).element)) ||
      (tags.includes("summon") && (talentStacks("shadow_sentinel", p) || currentWeapon(p).mode === "summon")) ||
      (tags.includes("multishot") && talentStacks("twin_trajectory", p)) ||
      (tags.includes("pierce") && talentStacks("piercing_shadow", p))))
    weight *= 1.7; // 与当前天赋/武器联动的装备更容易出现
  if (item.rarity === "cursed" && p) {
    if (state.inventory.some(i => i.rarity === "cursed")) weight *= 1.8; // 诅咒流构筑引导
    if (p.hp < p.maxHp * 0.35) weight *= 0.7; // 残血时少推诅咒装备
  }
  return weight;
}
function getLootChoices(count, rarities = null) {
  const owned = new Set(state.inventory.map(item => item.id));
  const bag = PASSIVE_ITEMS
    .filter(item => !owned.has(item.id))
    .filter(item => !rarities || rarities.includes(item.rarity))
    .filter(item => !item.exclusive || item.exclusive === state.player.hero.id)
    .map(item => ({ item, weight: lootItemWeight(item) }));
  const choices = [];
  while (choices.length < count && bag.length) {
    let roll = Math.random() * bag.reduce((sum, x) => sum + x.weight, 0);
    let idx = 0;
    for (; idx < bag.length; idx++) { roll -= bag[idx].weight; if (roll <= 0) break; }
    choices.push(bag.splice(Math.min(idx, bag.length - 1), 1)[0].item);
  }
  return choices;
}

function addLootChoices(count, force = false, rarities = null) {
  const choices = getLootChoices(count, rarities);
  renderLootChoices(choices, force);
}

function getUpgradeChoices() {
  const p = state.player;
  const pool = TALENTS.filter(t => talentStacks(t.id, p) < t.max);
  const choices = [];
  const bag = [...pool];
  while (choices.length < 3 && bag.length) {
    const total = bag.reduce((sum,t)=>sum+TALENT_RARITIES[t.rarity].weight,0);
    let roll = Math.random() * total;
    let idx = 0;
    for (; idx < bag.length; idx++) { roll -= TALENT_RARITIES[bag[idx].rarity].weight; if (roll <= 0) break; }
    choices.push(bag.splice(Math.min(idx,bag.length-1),1)[0]);
  }
  return choices;
}

function presentPendingTalent() {
  if (state.pendingTalentChoices <= 0 || state.upgradesPending) return false;
  state.upgradesPending = true;
  state.running = false;
  renderUpgradeChoices(getUpgradeChoices());
  overlay.classList.add("hidden");
  showToast(`升到 Lv.${state.level}，选择一项天赋！`);
  syncUi();
  upgradeList.querySelector("button")?.focus({ preventScroll: true });
  return true;
}

function chooseUpgrade(talent) {
  if (state.lootChoicesPending) {
    showToast("先选一件装备，或点「放弃装备」再选天赋");
    return;
  }
  const p = state.player;
  if (!p.talents) p.talents = {};
  p.talents[talent.id] = Math.min(talent.max, (p.talents[talent.id] || 0) + 1);
  talent.apply(p);
  sfx("upgrade");
  showToast(`${talent.icon} 获得天赋「${talent.name}」${talent.max > 1 ? `（${p.talents[talent.id]}/${talent.max} 层）` : ""}`);
  state.pendingTalentChoices = Math.max(0, (state.pendingTalentChoices || 1) - 1);
  renderTalents();
  renderStats();
  if (state.pendingTalentChoices > 0) {
    renderUpgradeChoices(getUpgradeChoices());
    overlay.classList.add("hidden");
    syncUi();
    upgradeList.querySelector("button")?.focus({ preventScroll: true });
    return;
  }
  state.upgradesPending = false;
  renderUpgradeChoices([]);
  overlay.classList.add("hidden");
  if (state.talentAdvanceRoom) {
    state.talentAdvanceRoom = false;
    state.room += 1;
  }
  state.pendingExit = true;
  if (state.lootChoicesPending) { syncUi(); return; }
  openExitDoors(getRoomChoices());
}

function getRoomChoices() {
  if (state.room % ROOMS_PER_CHAPTER === 0) {
    return [{ type: "boss", ...ROOM_TYPES.boss,
      name: state.room >= TOTAL_ROOMS ? "最终 Boss 房" : `第${chapterIndexForRoom() + 1}章 Boss 房` }];
  }
  const pool = [
    { type: "normal", ...ROOM_TYPES.normal },
    { type: "elite", ...ROOM_TYPES.elite },
    { type: "event", ...ROOM_TYPES.event },
    { type: "treasure", ...ROOM_TYPES.treasure }
  ];
  const choices = pool.sort(() => Math.random() - 0.5).slice(0, 3);
  // 房间修正词缀（纯局内）：第 2 房起战斗房 35% 概率带修正，门标签预告，奖励提升
  for (const room of choices) {
    if ((room.type === "normal" || room.type === "elite") && state.room >= 2 && Math.random() < 0.35) {
      const ids = Object.keys(ROOM_MODIFIERS);
      room.modifier = ids[Math.floor(Math.random() * ids.length)];
      const mod = ROOM_MODIFIERS[room.modifier];
      room.name = `${room.name} · ${mod.icon}${mod.name}`;
      room.desc = `${room.desc} ${mod.desc}。`;
    }
  }
  return choices;
}

function expireLootChoices() {
  if (!state.lootChoicesPending) return;
  state.lootChoicesPending = false;
  state.lootedThisReward = true;
  renderItems();
  maybeOpenDoorsAfterLoot();
}

function chooseRoom(room) {
  if (state.lootChoicesPending) {
    expireLootChoices();
    showToast("未选的装备已放弃");
  }
  if (state.groundWeapons.length) showToast("未拾取的武器留在了上一房间");
  state.currentRoom = room;
  state.roomChoicePending = false;
  state.doorPhase = false;
  state.pendingExit = false;
  renderRoomChoices([]);
  overlay.classList.add("hidden");
  state.transitionUntil = now() + 380;
  sfx("door");
  placePlayerAtEntry();
  if (room.type === "event") {
    spawnRoom(); // 空房间：墙、锁定门、无敌人，中央是事件物件
    setupEventRoom();
    return;
  }
  if (room.type === "treasure") {
    spawnRoom();
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 20);
    if (maybeDropWeapon("treasure", W / 2, H / 2)) {
      enterLootPhase("treasure", "宝藏房武器！走近按 G / 点「拾」拾取，点「继续结算」放弃，门随后打开");
      return;
    }
    showTreasureChoices();
    return;
  }
  state.running = true;
  spawnRoom();
}

function showTreasureChoices() {
  gainXp(30);
  state.running = false;
  state.upgradesPending = false;
  state.roomChoicePending = true;
  state.room += 1;
  state.pendingExit = true;
  addLootChoices(2, true);
  showToast("宝箱打开！选一件装备或点「放弃装备」，随后门会打开");
  syncUi();
  maybeOpenDoorsAfterLoot();
}

function pickEvent() {
  const seen = new Set(state.seenEvents || []);
  let pool = EVENT_DEFS.filter(e => !seen.has(e.id));
  if (!pool.length) pool = [...EVENT_DEFS];
  const p = state.player;
  const weighted = pool.map(def => {
    let weight = def.weight;
    // 章节越深，挑战/诅咒/赌博类风险事件权重越高
    if (["挑战", "诅咒", "赌博"].includes(def.kind)) weight *= 1 + eventChapter() * 0.45;
    // 残血时更容易遇到回复类，分数高时更容易遇到商人
    if (p && p.hp < p.maxHp * 0.4 && ["quiet_spring", "wandering_healer"].includes(def.id)) weight *= 2;
    if (state.score >= 600 && def.id === "shadow_merchant") weight *= 1.6;
    return { def, weight };
  });
  let roll = Math.random() * weighted.reduce((sum, item) => sum + item.weight, 0);
  for (const item of weighted) {
    roll -= item.weight;
    if (roll <= 0) return item.def;
  }
  return weighted[weighted.length - 1].def;
}

function setupEventRoom(forcedId = null) {
  const def = forcedId ? EVENT_BY_ID[forcedId] : pickEvent();
  if (!state.seenEvents.includes(def.id)) state.seenEvents.push(def.id);
  state.currentRoom = { ...state.currentRoom, type: "event", name: `${def.icon} ${def.name}` };
  state.eventRoom = {
    def, id: def.id, x: W / 2, y: H / 2 - 24,
    phase: "idle", resolved: false, data: {}, challenge: null,
    traps: [], switches: [], startedAt: now()
  };
  if (def.id === "trap_corridor") {
    state.eventRoom.switches = [
      { x: 300, y: 170, lit: false }, { x: 980, y: 170, lit: false }, { x: 640, y: 470, lit: false }
    ];
    state.eventRoom.traps = [
      { x: 470, y: 320, r: 62, phase: 0 }, { x: 810, y: 320, r: 62, phase: 1.7 },
      { x: 640, y: 190, r: 54, phase: 3.1 }, { x: 640, y: 450, r: 54, phase: 4.4 }
    ];
  }
  state.running = true;
  state.roomChoicePending = false;
  showToast(`? 事件房「${def.name}」：走近按 G / 点「互」互动，不想参与可在面板里离开`);
  syncUi();
}

function nearEventObject(maxDist = 118) {
  const ev = state.eventRoom;
  if (!ev || ev.resolved || !state.player) return null;
  return dist(state.player, ev) < maxDist ? ev : null;
}

function openEventPanel(message = "") {
  const ev = state.eventRoom;
  if (!ev || ev.resolved) return false;
  state.eventPanelOpen = true;
  state.running = false;
  state.mouse.down = false;
  state.pickupPromptKey = "";
  pickupPrompt?.classList.add("hidden");
  document.body.classList.remove("near-weapon");
  renderEventPanel(message);
  syncUi();
  eventList?.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
  return true;
}

function closeEventPanel() {
  state.eventPanelOpen = false;
  if (eventList) eventList.innerHTML = "";
  if (state.inRun && !state.finished && state.eventRoom && !state.eventRoom.resolved) state.running = true;
  syncUi();
}

function renderEventPanel(message = "") {
  const ev = state.eventRoom;
  if (!ev || !eventList) return;
  const def = ev.def;
  if (eventDesc) {
    eventDesc.textContent = (message ? message + "\n" : "") +
      (ev.phase === "challenge" || ev.phase === "puzzle"
        ? "事件进行中。你可以继续，或放弃本次事件（无奖励，门会打开）。"
        : def.desc());
  }
  eventList.innerHTML = "";
  const addBtn = (label, desc, disabled, onClick, cls = "") => {
    const btn = document.createElement("button");
    btn.className = `item-card event-option ${cls}`;
    btn.disabled = !!disabled;
    btn.innerHTML = `<strong>${label}</strong><span>${desc}</span>`;
    btn.addEventListener("click", onClick);
    eventList.appendChild(btn);
    return btn;
  };
  if (ev.phase === "challenge" || ev.phase === "puzzle") {
    addBtn("继续事件", "关闭面板，回到房间继续", false, () => closeEventPanel());
    addBtn("放弃事件", "无奖励，清除敌人/机关，门打开进入下一房间", false, () => abandonEvent(), "abandon");
    return;
  }
  for (const opt of def.options()) {
    const btn = addBtn(opt.label, opt.desc, opt.disabled, () => chooseEventOption(opt));
    btn.dataset.eventOption = opt.id;
  }
  addBtn("离开，不参与", "不付出任何代价，门打开进入下一房间（少量经验）", false,
    () => finishEvent(`你转身离开「${def.name}」，什么也没发生。`, { xp: 10, score: 0 }), "abandon");
  addBtn("暂时关闭面板", "回到房间走动，之后可再走近互动", false, () => closeEventPanel());
}

function chooseEventOption(opt) {
  const ev = state.eventRoom;
  if (!ev || ev.resolved || opt.disabled) return;
  if (state.lootChoicesPending) {
    showToast("先选一件装备，或点「放弃装备」再继续");
    return;
  }
  const result = opt.apply();
  renderStats();
  if (typeof result === "string") { finishEvent(result); return; }
  if (!result || typeof result !== "object") { finishEvent("事件结束了。"); return; }
  if (result.keepOpen) { renderEventPanel(result.message || ""); syncUi(); return; }
  if (result.challenge) { startEventChallenge(result.challenge, result.message); return; }
  if (result.puzzle) { startEventPuzzle(result.message); return; }
  if (result.close) { closeEventPanel(); if (result.message) showToast(result.message); return; }
  finishEvent(result.message || "事件结束了。");
}

function startEventChallenge(cfg, message = "") {
  const ev = state.eventRoom;
  ev.phase = "challenge";
  ev.challenge = { ...cfg, deadline: cfg.timeLimit ? now() + cfg.timeLimit : 0, startedAt: now() };
  state.eventPanelOpen = false;
  if (eventList) eventList.innerHTML = "";
  state.wavePlan = cfg.waves;
  state.waveTotal = cfg.waves.length;
  state.waveIndex = 1;
  state.waveDelay = 650;
  queueWave(cfg.waves[0]);
  state.running = true;
  if (message) showToast(message);
  sfx("warn");
  syncUi();
}

function startEventPuzzle(message = "") {
  const ev = state.eventRoom;
  ev.phase = "puzzle";
  state.eventPanelOpen = false;
  if (eventList) eventList.innerHTML = "";
  state.running = true;
  if (message) showToast(message);
  syncUi();
}

function abandonEvent() {
  const ev = state.eventRoom;
  if (!ev || ev.resolved) return;
  state.enemies = [];
  state.spawnWarnings = [];
  state.wavePlan = [];
  state.projectiles = state.projectiles.filter(pr => pr.owner === "player");
  finishEvent(`你放弃了「${ev.def.name}」，房间恢复平静。`, { xp: 10, score: 0 });
}

function finishEvent(message, opts = {}) {
  const ev = state.eventRoom;
  if (!ev || ev.resolved || state.finished) return;
  ev.resolved = true;
  ev.phase = "done";
  ev.challenge = null;
  state.eventPanelOpen = false;
  if (eventList) eventList.innerHTML = "";
  gainXp(opts.xp ?? 30);
  state.score += Math.round((opts.score ?? 40) * (state.player.scoreBonus || 1));
  state.room += 1;
  state.running = false;
  state.roomChoicePending = true;
  state.pendingExit = true;
  const next = state.lootChoicesPending ? "先选装备或放弃，"
    : state.pendingTalentChoices > 0 ? "先选天赋，" : "";
  showOverlay(`${ev.def.icon} ${ev.def.name}`, `${message}\n点「继续」后${next}门会打开，走门进入下一房间。`, "继续");
  renderStats();
  syncUi();
}

function updateEventRoom(dt) {
  const ev = state.eventRoom;
  if (!ev || ev.resolved || state.finished) return;
  const p = state.player;
  if (ev.phase === "puzzle") {
    for (const sw of ev.switches) {
      if (!sw.lit && dist(p, sw) < 38) {
        sw.lit = true;
        burst(sw.x, sw.y, "#9bd06a", 18);
        sfx("pickup");
        const lit = ev.switches.filter(s => s.lit).length;
        showToast(`影灯点亮 ${lit}/${ev.switches.length}`);
        if (lit >= ev.switches.length) {
          addLootChoices(1, true);
          finishEvent("三盏影灯全亮，机关核心吐出装备选择！");
          return;
        }
      }
    }
    for (const trap of ev.traps) {
      const active = Math.sin(now() / 850 + trap.phase) > 0.25;
      trap.active = active;
      if (active && dist(p, trap) < trap.r && p.invuln <= 0) {
        const dmg = (8 + eventChapter() * 3) * (1 - getDamageReduction()) * (1 + (p.curseDamageTaken || 0));
        p.hp = Math.max(0, p.hp - dmg);
        p.invuln = 800;
        state.hurtFlashUntil = now() + 220;
        state.shake = 7;
        sfx("hurt");
        burst(p.x, p.y, "#ff4f6d", 12);
        if (p.hp <= 0) { gameOver(); return; }
      }
    }
  }
  if (ev.phase === "challenge" && ev.challenge) {
    const ch = ev.challenge;
    if (ch.deadline && now() > ch.deadline && !roomCombatDone()) {
      state.enemies = [];
      state.spawnWarnings = [];
      state.wavePlan = [];
      state.projectiles = state.projectiles.filter(pr => pr.owner === "player");
      finishEvent(ch.onFail ? ch.onFail() : "挑战超时，事件消散。", { xp: 0, score: 0 });
      return;
    }
    if (roomCombatDone()) {
      const message = ch.onSuccess ? ch.onSuccess() : "挑战完成！";
      finishEvent(message);
    }
  }
}

function interactOrPickup() {
  const ev = nearEventObject();
  if (ev && state.running && !state.paused && !state.finished) {
    // 挑战/机关中若脚边有武器，优先拾取；否则打开事件面板（可放弃）
    if ((ev.phase === "challenge" || ev.phase === "puzzle") && nearestGroundWeapon()) return pickupWeapon();
    return openEventPanel();
  }
  return pickupWeapon();
}

// ---------- 美术：程序化 Q 版精灵（预渲染离屏缓存） ----------
// 原来小兵是椭圆/方块/三角 + 两个眼睛、精英还统一变橙色，所以看起来只有一种；
// 职业是 64px 小 SVG、选择界面没头像。现在每个职业/小兵/Boss 都有自己的轮廓与
// 标志部件，首次绘制时预渲染到离屏 canvas 并缓存（含白色闪白版），每帧只贴图 +
// 少量动态叠加（摆动/翻转/预警光效），不重绘复杂路径，性能与旧版接近。
const ART_OUTLINE = "#1b1224";
const artSpriteCache = new Map();
function artMakeSprite(key, size, painter) {
  if (artSpriteCache.has(key)) return artSpriteCache.get(key);
  const c = document.createElement("canvas");
  c.width = size; c.height = size;
  const g = c.getContext("2d");
  g.scale(size / 128, size / 128);
  g.translate(64, 64);
  g.lineJoin = "round"; g.lineCap = "round";
  painter(g);
  const white = document.createElement("canvas");
  white.width = size; white.height = size;
  const wg = white.getContext("2d");
  wg.drawImage(c, 0, 0);
  wg.globalCompositeOperation = "source-in";
  wg.fillStyle = "#ffffff";
  wg.fillRect(0, 0, size, size);
  const sprite = { img: c, white };
  artSpriteCache.set(key, sprite);
  return sprite;
}
function artDraw(sprite, x, y, w, h, flip = 1, flash = false, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.drawImage(flash ? sprite.white : sprite.img, -w / 2, -h / 2, w, h);
  ctx.restore();
}
// 形状小工具（坐标系：128 单位，中心 0,0，脚底约 +36）
function aEll(g, x, y, rx, ry, fill, stroke = ART_OUTLINE, lw = 3) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function aCirc(g, x, y, r, fill, stroke = ART_OUTLINE, lw = 3) { aEll(g, x, y, r, r, fill, stroke, lw); }
function aRR(g, x, y, w, h, r, fill, stroke = ART_OUTLINE, lw = 3) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function aPoly(g, pts, fill, stroke = ART_OUTLINE, lw = 3) {
  g.beginPath();
  pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function aLine(g, x1, y1, x2, y2, color, lw = 4) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = color; g.lineWidth = lw; g.stroke();
}
function aCurve(g, pts, fill, stroke = ART_OUTLINE, lw = 3) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 2; i += 2) g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function aEyes(g, x, y, gap, r = 3.2, color = "#241426", angry = false) {
  for (const s of [-1, 1]) {
    aEll(g, x + s * gap, y, r * 0.82, r * 1.15, color, null);
    aCirc(g, x + s * gap + r * 0.3, y - r * 0.45, r * 0.34, "#fff", null);
    if (angry) aLine(g, x + s * gap - s * r * 1.5, y - r * 2.1, x + s * gap + s * r * 1.2, y - r * 1.15, ART_OUTLINE, 3);
  }
}
function aShade(g, color, x, y, rx, ry) { // 底部暗面，增加体积感
  g.save(); g.globalAlpha = 0.22; aEll(g, x, y, rx, ry, color, null); g.restore();
}
function aShine(g, x, y, rx, ry) {
  g.save(); g.globalAlpha = 0.35; aEll(g, x, y, rx, ry, "#ffffff", null); g.restore();
}

// ----- 职业配色与标志部件 -----
const HERO_ART = {
  knight:    { main: "#6fb7ff", dark: "#2c5f9e", light: "#dbeafe", skin: "#ffe3c2", hair: "#f3c969", cape: "#c94f5e", cloth: "#335e8f" },
  archer:    { main: "#6fd68a", dark: "#2c7a45", light: "#d8ffd8", skin: "#ffd9b0", hair: "#6b4a2b", cape: "#245c38", cloth: "#3f7a4a" },
  mage:      { main: "#b878ff", dark: "#6a3fb5", light: "#f0dcff", skin: "#ffe9d6", hair: "#e8e4ff", cape: "#4a2a7a", cloth: "#7a4fc9" },
  rogue:     { main: "#f08ac1", dark: "#8a3a63", light: "#ffe2f1", skin: "#ffd9c9", hair: "#2a1a33", cape: "#3a2340", cloth: "#5b3550" },
  guardian:  { main: "#f3c969", dark: "#9e742a", light: "#fff4bf", skin: "#f2c79b", hair: "#8a8f99", cape: "#8a5a2b", cloth: "#7a6238" },
  alchemist: { main: "#ff9a5f", dark: "#b85a2a", light: "#ffe4c9", skin: "#ffd9b0", hair: "#3fae8a", cape: "#7a4a2b", cloth: "#a86a3f" },
  gunner:    { main: "#8fd7ff", dark: "#3a7aa8", light: "#e6fbff", skin: "#e8b98a", hair: "#26303d", cape: "#2c4a63", cloth: "#466a85" },
  warlock:   { main: "#d96a8a", dark: "#7a2440", light: "#ffd4df", skin: "#f6e3e0", hair: "#571f33", cape: "#40182b", cloth: "#6e2c47" },
  engineer:  { main: "#9bd06a", dark: "#5b8a35", light: "#eaffd8", skin: "#ffd9b0", hair: "#4a3220", cape: "#4a5c33", cloth: "#6e7a45" },
  sister:    { main: "#fff0a8", dark: "#c9a84a", light: "#fffbe8", skin: "#ffe9d6", hair: "#f2d492", cape: "#e8e0f2", cloth: "#f2ead8" }
};
function paintHero(g, hero, step) {
  const c = HERO_ART[hero.id] || HERO_ART.knight;
  const bulky = hero.id === "guardian" || hero.id === "knight";
  const bw = bulky ? 21 : 17; // 身体半宽
  // 披风（身后，向左飘）
  aCurve(g, [[-6, -16], [-34, -8 + step * 3], [-30, 22 + step * 4], [-8, 26], [-4, 4], [-6, -16]], c.cape);
  aCurve(g, [[-8, -10], [-26, -2 + step * 3], [-22, 16], [-8, 18], [-6, 2], [-8, -10]], c.dark);
  // 背后标志物
  if (hero.id === "archer") { // 箭袋
    g.save(); g.translate(-17, -2); g.rotate(0.35);
    aRR(g, -6, -14, 12, 30, 5, "#6b4a2b");
    aLine(g, -3, -14, -5, -26, "#d8c9a8", 3); aLine(g, 3, -14, 5, -27, "#d8c9a8", 3);
    aPoly(g, [[-5, -26], [-10, -20], [-1, -19]], "#6fd68a"); aPoly(g, [[5, -27], [0, -21], [9, -20]], "#6fd68a");
    g.restore();
  }
  if (hero.id === "alchemist" || hero.id === "engineer") { // 背包 + 瓶/齿轮
    aRR(g, -27, -12, 16, 30, 6, c.dark);
    if (hero.id === "alchemist") { aCirc(g, -19, -18, 8, "#7ae5c9"); aRR(g, -22, -29, 6, 8, 2, "#8a5a2b"); aCirc(g, -21, -20, 2.4, "#fff", null); }
    else { g.save(); g.translate(-19, -17); g.fillStyle = "#c9c9c9"; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.fillRect(-2.5, -11, 5, 7); g.restore(); } aCirc(g, 0, 0, 7.5, "#a8a8a8"); aCirc(g, 0, 0, 3, "#5b5b5b", null); g.restore(); }
  }
  if (hero.id === "warlock") { // 小蝠翼
    for (const s of [-1, 1]) aCurve(g, [[s * 10, -8], [s * 34, -26], [s * 30, -6], [s * 36, 2], [s * 24, 6], [s * 12, 8], [s * 10, -8]], "#40182b");
  }
  if (hero.id === "mage" || hero.id === "sister") { // 长袍下摆
    aPoly(g, [[-bw, 8], [bw, 8], [bw + 7, 34], [-bw - 7, 34]], c.cloth);
    aLine(g, -bw - 4, 30, bw + 4, 30, c.main, 4);
  }
  // 腿与靴（两帧交替）
  for (const s of [-1, 1]) {
    const lx = s * 8 + step * s * 4, ly = 24 + (step * s > 0 ? -3 : 2);
    aRR(g, lx - 5, 14, 10, 14, 4, c.dark);
    aRR(g, lx - 6, ly, 14, 8, 3.5, "#3a2a20");
    aLine(g, lx - 6, ly + 2, lx + 8, ly + 2, c.main, 2.5);
  }
  // 身体
  aCurve(g, [[-bw, -8], [-bw - 3, 10], [-bw + 3, 24], [0, 27], [bw - 3, 24], [bw + 3, 10], [bw, -8], [0, -13], [-bw, -8]], c.cloth);
  aCurve(g, [[-bw + 3, -6], [-bw, 8], [-bw + 6, 20], [0, 22], [bw - 6, 20], [bw, 8], [bw - 3, -6], [0, -10], [-bw + 3, -6]], c.main);
  aShade(g, "#000", 0, 17, bw - 4, 8);
  aShine(g, -bw * 0.45, -2, 6, 10);
  // 腰带 + 徽记
  aRR(g, -bw + 2, 12, (bw - 2) * 2, 7, 3, "#3a2a20");
  aCirc(g, 0, 15.5, 5, c.light); aCirc(g, 0, 15.5, 2.6, c.dark, null);
  if (hero.id === "knight" || hero.id === "guardian") { // 胸甲纹 + 肩甲
    aLine(g, 0, -8, 0, 11, c.light, 3);
    for (const s of [-1, 1]) { aEll(g, s * (bw + 2), -6, 9, 8, c.light); aEll(g, s * (bw + 2), -8, 6, 4.5, "#fff", null); }
  }
  if (hero.id === "gunner") { // 弹药带
    for (let i = -2; i <= 2; i++) aRR(g, i * 7 - 2.5, 2 + Math.abs(i), 5, 9, 2, "#f3c969");
  }
  if (hero.id === "alchemist") { // 围裙 + 小瓶
    aRR(g, -11, -2, 22, 20, 5, "#f2e4c9");
    aCirc(g, -5, 8, 4.5, "#ff6a8a"); aCirc(g, 5, 10, 4, "#7ae5c9");
  }
  if (hero.id === "engineer") { aRR(g, -12, 0, 24, 8, 3, "#5b4a33"); aCirc(g, 0, 4, 3.4, "#ffd166", null); }
  if (hero.id === "sister") { aCirc(g, 0, 2, 6, "#f3c969"); aLine(g, 0, -2, 0, 7, "#9e742a", 3); }
  if (hero.id === "warlock") { aCirc(g, 0, 1, 5.5, "#ff4f6d"); aCirc(g, -1.5, -0.5, 1.8, "#fff", null); }
  if (hero.id === "rogue") { aPoly(g, [[-13, -4], [13, -4], [8, 6], [-8, 6]], c.dark); } // 围巾
  // 手臂（左臂在前侧，右臂持武器方向）
  aEll(g, -bw - 3, 6 + step * 2, 6.5, 9, c.dark);
  aCirc(g, -bw - 4, 14 + step * 2, 5, c.skin);
  aEll(g, bw + 3, 5 - step * 2, 6.5, 9, c.dark);
  aCirc(g, bw + 5, 12 - step * 2, 5, c.skin);
  if (hero.id === "guardian") { // 左手大盾
    aPoly(g, [[-34, -14], [-16, -18], [-15, 12], [-25, 26], [-34, 12]], "#c9a84a");
    aPoly(g, [[-31, -10], [-19, -13], [-18.5, 10], [-25, 20], [-31, 10]], "#f3c969");
    aCirc(g, -25, 0, 5, "#8a5a2b");
  }
  if (hero.id === "knight") { // 左手小圆盾
    aCirc(g, -27, 4, 13, "#dbeafe"); aCirc(g, -27, 4, 9, c.main, null); aCirc(g, -27, 4, 3.5, "#f3c969", null);
  }
  if (hero.id === "mage") { aRR(g, -30, 2, 13, 17, 2, "#6a3fb5"); aLine(g, -23.5, 3, -23.5, 18, "#f0dcff", 2.5); aCirc(g, -27, 8, 2.6, "#ffd166", null); }
  // 头
  aCirc(g, -15, -20, 5, c.skin); aCirc(g, 15, -20, 5, c.skin); // 耳朵
  aCirc(g, 0, -21, 17, c.skin);
  aShine(g, -6, -29, 7, 5);
  // 发型 / 头饰（职业第一识别点）
  if (hero.id === "knight") {
    aCurve(g, [[-17, -24], [-16, -42], [0, -46], [16, -42], [17, -24], [8, -30], [-8, -30], [-17, -24]], "#c9d8ea");
    aPoly(g, [[-3, -45], [3, -45], [10, -58], [2, -52], [-6, -58]], "#c94f5e"); // 红缨
    aLine(g, -17, -27, 17, -27, "#8fb7dd", 4);
  } else if (hero.id === "guardian") {
    aCurve(g, [[-18, -22], [-17, -42], [0, -47], [17, -42], [18, -22], [9, -29], [-9, -29], [-18, -22]], "#e8c97a");
    for (const s of [-1, 1]) aCurve(g, [[s * 15, -36], [s * 30, -44], [s * 27, -28], [s * 17, -26], [s * 15, -36]], "#f2ead8");
    aCurve(g, [[-11, -8], [-8, 4], [0, 9], [8, 4], [11, -8], [0, -4], [-11, -8]], "#c9ccd4"); // 胡子
  } else if (hero.id === "archer" || hero.id === "rogue") {
    aCurve(g, [[-18, -18], [-15, -40], [2, -46], [17, -38], [18, -16], [10, -28], [-4, -31], [-13, -25], [-18, -18]], hero.id === "archer" ? c.dark : "#6e3a5c");
    if (hero.id === "archer") aPoly(g, [[8, -42], [22, -54], [18, -38]], "#ffd166"); // 羽毛
    else { aRR(g, -15, -15, 30, 8, 4, "#3a2340"); aLine(g, -15, -15, 15, -15, "#f08ac1", 3); } // 面罩（眼睛在上方露出）
  } else if (hero.id === "mage") {
    aCurve(g, [[-19, -30], [-4, -34], [14, -62], [20, -34], [19, -29], [0, -25], [-19, -30]], c.dark);
    aEll(g, 0, -30, 21, 6, c.main);
    aCirc(g, 12, -52, 3, "#ffd166", null); aCirc(g, -6, -40, 2.4, "#fff", null); aCirc(g, 4, -34, 2, "#ffd166", null);
    aCurve(g, [[-16, -22], [-18, -4], [-12, -8], [-12, -24], [-16, -22]], c.hair);
    aCurve(g, [[16, -22], [18, -4], [12, -8], [12, -24], [16, -22]], c.hair);
  } else if (hero.id === "alchemist") {
    for (let i = -2; i <= 2; i++) aPoly(g, [[i * 7 - 5, -34], [i * 7, -50 - (2 - Math.abs(i)) * 3], [i * 7 + 5, -34]], c.hair);
    aLine(g, -17, -30, 17, -30, "#5b4a33", 5); // 护目镜带
    for (const s of [-1, 1]) { aCirc(g, s * 8, -30, 7, "#bfefff"); aCirc(g, s * 8 - 2, -32, 2.2, "#fff", null); }
  } else if (hero.id === "gunner") {
    aCurve(g, [[-17, -27], [-14, -42], [8, -45], [17, -36], [17, -27], [0, -32], [-17, -27]], c.dark);
    aPoly(g, [[8, -34], [30, -30], [29, -25], [10, -27]], c.main); // 帽檐
    aRR(g, -16, -29, 32, 6, 3, "#ffd166"); // 护目镜
  } else if (hero.id === "warlock") {
    aCurve(g, [[-18, -16], [-16, -42], [0, -48], [16, -42], [18, -16], [11, -30], [-11, -30], [-18, -16]], c.dark);
    for (const s of [-1, 1]) aCurve(g, [[s * 12, -40], [s * 24, -54], [s * 20, -36], [s * 13, -32], [s * 12, -40]], "#f2d4dc");
    aCirc(g, 0, -38, 4, "#ff4f6d");
  } else if (hero.id === "engineer") {
    aCurve(g, [[-17, -28], [-13, -43], [13, -43], [17, -28], [0, -33], [-17, -28]], "#c96a3f");
    aPoly(g, [[-17, -30], [17, -30], [20, -24], [-20, -24]], "#8a4a2b");
    aLine(g, -16, -36, 16, -36, "#5b4a33", 4);
    for (const s of [-1, 1]) aCirc(g, s * 8, -36, 5.5, "#ffe9a8");
  } else if (hero.id === "sister") {
    aCurve(g, [[-18, -14], [-17, -40], [0, -47], [17, -40], [18, -14], [12, -8], [12, -30], [-12, -30], [-12, -8], [-18, -14]], "#f7f2ff");
    aEll(g, 0, -52, 13, 4.5, null, "#f3c969", 3.5); // 光环
    aCirc(g, 0, -40, 4, "#f3c969");
    aCurve(g, [[-14, -24], [-15, -6], [-10, -10], [-10, -26], [-14, -24]], c.hair);
    aCurve(g, [[14, -24], [15, -6], [10, -10], [10, -26], [14, -24]], c.hair);
  }
  // 脸
  if (hero.id !== "alchemist") aEyes(g, 1, -19, 7, 3.4);
  g.save(); g.globalAlpha = 0.55;
  aEll(g, -11, -12, 4.5, 2.8, "#ff9db0", null); aEll(g, 13, -12, 4.5, 2.8, "#ff9db0", null);
  g.restore();
  g.beginPath(); g.arc(1, -13, 4, 0.25, Math.PI - 0.25);
  g.strokeStyle = "#8a4a3a"; g.lineWidth = 2.4; g.stroke();
}
function heroSprite(hero, step) {
  return artMakeSprite(`hero:${hero.id}:${step}`, 192, g => paintHero(g, hero, step));
}
function heroPortraitUrl(hero) {
  const key = `portrait:${hero.id}`;
  if (!artSpriteCache.has(key)) {
    const srcImg = heroSprite(hero, 1).img;
    const c = document.createElement("canvas"); c.width = 160; c.height = 160;
    // 裁掉精灵四周透明边距，让头像在卡片里足够大
    c.getContext("2d").drawImage(srcImg, 22, 6, 148, 148, 0, 0, 160, 160);
    const url = c.toDataURL();
    artSpriteCache.set(key, url);
  }
  return artSpriteCache.get(key);
}

// ----- 小兵：6 种完全不同的轮廓 -----
function paintEnemy(g, kind, step) {
  const spec = ENEMY_TYPES[kind] || ENEMY_TYPES.chaser;
  const col = spec.color;
  if (kind === "chaser") { // 红色小影兽：耳、獠牙、爪、尾巴
    aCurve(g, [[-18, 8], [-38, 2 + step * 5], [-40, -12], [-24, -4], [-18, 8]], "#8a2f3a"); // 尾巴
    for (const s of [-1, 1]) { // 脚爪
      const lx = s * 11 + step * s * 4;
      aEll(g, lx, 27, 9, 6, "#8a2f3a");
      for (let i = -1; i <= 1; i++) aPoly(g, [[lx + i * 6 - 2, 29], [lx + i * 6, 36], [lx + i * 6 + 3, 29]], "#fff3d8");
    }
    for (const s of [-1, 1]) aPoly(g, [[s * 12, -22], [s * 24, -42], [s * 26, -16]], "#8a2f3a"); // 尖耳
    for (const s of [-1, 1]) aPoly(g, [[s * 14, -24], [s * 21, -36], [s * 22, -19]], "#ffb3a0", null);
    aEll(g, 0, 0, 25, 26, col);
    aEll(g, 0, 12, 15, 13, "#ffb3a0", null); // 肚皮
    aShine(g, -9, -14, 8, 6);
    for (const s of [-1, 1]) { // 前爪
      aEll(g, s * 24, 10 - step * s * 3, 7, 10, "#c94f5e");
      for (let i = 0; i < 3; i++) aPoly(g, [[s * 28, 14 + i * 4], [s * 36, 17 + i * 4], [s * 27, 19 + i * 4]], "#fff3d8");
    }
    aEyes(g, 0, -8, 9, 4.2, "#2a0f16", true);
    aCurve(g, [[-10, 4], [0, 10], [10, 4], [6, 12], [-6, 12], [-10, 4]], "#5c1622"); // 嘴
    for (const s of [-1, 1]) aPoly(g, [[s * 7 - 3, 6], [s * 7, 15], [s * 7 + 3, 6]], "#fff");
    aPoly(g, [[0, 11], [-3, 17], [3, 17]], "#fff");
  } else if (kind === "shooter") { // 紫袍咒术师：尖帽、面具、法球杖、飘浮袍尾
    aCurve(g, [[-20, 34], [-14, 16], [-8, 32], [0, 18], [8, 33], [14, 16], [20, 34], [12, 8], [-12, 8], [-20, 34]], "#3a2560");
    aCurve(g, [[-19, -6], [-16, 20], [0, 26], [16, 20], [19, -6], [0, -14], [-19, -6]], "#5b3b8a");
    aLine(g, -14, 16, 14, 16, col, 4);
    aCirc(g, 0, 4, 5, "#d8b8ff"); aCirc(g, 0, 4, 2.4, "#fff", null);
    // 法杖（右侧）
    aLine(g, 24, 26, 30, -26, "#5b4a33", 5);
    aCirc(g, 31, -32, 10, col); aCirc(g, 27, -36, 3.4, "#fff", null);
    aEll(g, 22, 2, 6, 8, "#4a2f73"); aCirc(g, 24, 9, 4.6, "#e8d8ff");
    aEll(g, -21, 4, 6, 9, "#4a2f73");
    // 头 + 面具
    aCirc(g, 0, -20, 16, "#241636");
    aEll(g, 0, -19, 12.5, 13.5, "#f2e8ff");
    aEyes(g, 0, -22, 6.5, 3.6, "#7a2fd0");
    aPoly(g, [[-4, -10], [4, -10], [0, -4]], "#7a2fd0", null);
    aCurve(g, [[-18, -30], [-6, -36], [10, -64], [17, -34], [18, -29], [0, -24], [-18, -30]], "#3a2560");
    aEll(g, 0, -30, 20, 5.5, col);
    aCirc(g, 9, -54, 3.2, "#ffd166", null);
  } else if (kind === "scatter") { // 橙色炮手小鬼：三联炮管、护目镜、引线
    for (const s of [-1, 1]) { const lx = s * 10 + step * s * 4; aRR(g, lx - 6, 20, 12, 10, 4, "#5b3a20"); aRR(g, lx - 7, 28, 15, 7, 3, "#33241a"); }
    aEll(g, -4, 2, 24, 25, col);
    aEll(g, -4, 13, 14, 12, "#ffd9b0", null);
    aShine(g, -13, -11, 7, 6);
    for (const s of [-1, 1]) aPoly(g, [[-4 + s * 15, -16], [-4 + s * 30, -26], [-4 + s * 24, -6]], "#b85a2a"); // 尖耳
    // 三联炮（朝右）
    g.save(); g.translate(14, 2);
    for (const off of [-11, 0, 11]) {
      aRR(g, 0, off - 5, 30, 10, 4, "#4a4a55");
      aEll(g, 30, off, 4.5, 5, "#17171f");
      aLine(g, 6, off - 5, 6, off + 5, "#ffb14a", 3);
    }
    aRR(g, -8, -17, 14, 34, 6, "#6e6e7d");
    g.restore();
    aEll(g, -26, 8, 6, 9, "#b85a2a");
    // 脸 + 护目镜
    aLine(g, -24, -14, 14, -14, "#5b4a33", 5);
    for (const s of [-1, 1]) { aCirc(g, -5 + s * 8, -13, 7, "#bfefff"); aCirc(g, -7 + s * 8, -15, 2.2, "#fff", null); }
    aCurve(g, [[-13, 0], [-4, 5], [5, 0], [1, 8], [-9, 8], [-13, 0]], "#5c2a16");
    for (const s of [-1, 1]) aPoly(g, [[-4 + s * 6 - 2.5, 3], [-4 + s * 6, 10], [-4 + s * 6 + 2.5, 3]], "#fff");
    aCurve(g, [[-4, -24], [2, -38], [12, -40], [8, -30], [0, -26], [-4, -24]], "#8a8f99", null, 3); // 引线
    aCirc(g, 13, -41, 4.5, "#ffd166"); aCirc(g, 13, -41, 2, "#ff8a3d", null);
  } else if (kind === "charger") { // 黄色裂角兽：四足、巨角、鬃毛、鼻环
    aCurve(g, [[-30, -2], [-44, -14 + step * 4], [-42, 4], [-30, 8], [-30, -2]], "#8a6a2a"); // 尾巴
    for (const [lx, ph] of [[-20, 1], [-8, -1], [12, -1], [24, 1]]) { // 四蹄
      const off = step * ph * 4;
      aRR(g, lx - 5 + off, 12, 10, 16, 4, "#b88a35");
      aRR(g, lx - 6 + off, 26, 13, 7, 3, "#4a3520");
    }
    aEll(g, -4, 0, 32, 22, col); // 躯干
    aShade(g, "#000", -4, 12, 26, 9);
    aShine(g, -16, -11, 10, 5);
    for (let i = 0; i < 5; i++) aPoly(g, [[-26 + i * 9, -17], [-20 + i * 9, -30 - (i % 2) * 4], [-14 + i * 9, -16]], "#8a5a2b"); // 鬃毛
    // 头（朝右）
    aEll(g, 28, -4, 17, 16, "#ffd98a");
    aEll(g, 40, 3, 10, 8, "#f2b8a0"); // 口鼻
    aCirc(g, 37, 2, 2.2, "#8a4a3a", null); aCirc(g, 45, 2, 2.2, "#8a4a3a", null);
    g.beginPath(); g.arc(41, 9, 5, 0.2, Math.PI - 0.4); g.strokeStyle = "#c9c9c9"; g.lineWidth = 3; g.stroke(); // 鼻环
    for (const s of [-1, 1]) // 巨角
      aCurve(g, [[24, -16 + s * 3], [16, -38 + s * 2], [34, -44 + s * 2], [36, -30], [30, -18], [24, -16 + s * 3]], "#fff3d8");
    aEyes(g, 26, -10, 6, 3.6, "#2a1a0f", true);
    aPoly(g, [[34, 10], [37, 18], [40, 10]], "#fff"); // 獠牙
  } else if (kind === "shield") { // 蓝色盾卫：巨塔盾、头盔、粗腿
    for (const s of [-1, 1]) { const lx = s * 11 + step * s * 3; aRR(g, lx - 7, 18, 14, 13, 4, "#3a5a7a"); aRR(g, lx - 8, 29, 17, 8, 3, "#26303d"); }
    aCurve(g, [[-20, -10], [-22, 16], [0, 24], [14, 18], [14, -10], [0, -16], [-20, -10]], "#4a7aa8"); // 甲胄身
    aLine(g, -18, 8, 12, 8, "#f3c969", 4);
    // 头盔
    aCirc(g, -3, -24, 15, "#d8c9a8");
    aCurve(g, [[-19, -26], [-16, -44], [2, -48], [13, -40], [13, -26], [4, -33], [-12, -33], [-19, -26]], "#8fb7dd");
    aPoly(g, [[-5, -46], [1, -46], [8, -58], [0, -52], [-9, -57]], "#6fb7ff");
    aEyes(g, -2, -23, 6.5, 3.4, "#16324a", true);
    aLine(g, -8, -13, 4, -13, "#8a6a4a", 3);
    // 巨塔盾（朝右，正面）
    aPoly(g, [[14, -34], [40, -28], [40, 16], [27, 34], [14, 16]], "#5b8ab5");
    aPoly(g, [[19, -28], [35, -24], [35, 13], [27, 27], [19, 13]], col);
    aLine(g, 27, -24, 27, 24, "#dff3ff", 4);
    aLine(g, 19, -4, 35, -4, "#dff3ff", 4);
    aCirc(g, 27, -4, 6, "#f3c969"); aCirc(g, 27, -4, 2.8, "#9e742a", null);
    aEll(g, -23, 2, 7, 10, "#3a5a7a"); // 左臂
  } else if (kind === "bomber") { // 橙色爆囊影鬼：圆滚火药囊 + 引线火花 + 小短腿
    for (const s of [-1, 1]) { const lx = s * 10 + step * s * 5; aRR(g, lx - 6, 20, 12, 10, 4, "#7a3a1a"); aRR(g, lx - 7, 28, 15, 7, 3, "#3a2415"); }
    aEll(g, 0, 2, 27, 28, col);
    aEll(g, 0, 14, 16, 13, "#ffd9b0", null);
    aShine(g, -10, -12, 8, 6);
    aLine(g, -24, -6, 24, -6, "#7a3a1a", 5); // 囊带
    aLine(g, -22, 12, 22, 12, "#7a3a1a", 4);
    aCirc(g, 0, 2, 8, "#5c2a16"); aCirc(g, 0, 2, 4.5, "#ffd166", null); // 引爆核心
    for (const s of [-1, 1]) { aEll(g, s * 26, 8 - step * s * 4, 6, 9, "#c95a2a"); }
    aEyes(g, 0, -13, 9, 4.4, "#2a1208", true);
    aCurve(g, [[-9, -3], [0, 2], [9, -3], [5, 5], [-5, 5], [-9, -3]], "#5c2a16");
    aCurve(g, [[0, -26], [6, -40], [16, -42], [12, -32], [3, -28], [0, -26]], "#8a8f99", null, 3.5); // 引线
    aCirc(g, 17, -43, 5.5, "#ffd166"); aCirc(g, 17, -43, 2.6, "#ff5f3d", null); // 火花
    aPoly(g, [[-14, -24], [-24, -38], [-8, -34]], "#c95a2a"); aPoly(g, [[14, -24], [24, -38], [8, -34]], "#c95a2a");
  } else if (kind === "healer") { // 青绿影灯医者：斗篷 + 提灯 + 十字徽记，漂浮
    aCurve(g, [[-20, 34], [-14, 15], [-8, 32], [0, 17], [8, 33], [14, 15], [20, 34], [12, 7], [-12, 7], [-20, 34]], "#1f4a38");
    aCurve(g, [[-19, -7], [-16, 20], [0, 26], [16, 20], [19, -7], [0, -14], [-19, -7]], "#2f7a58");
    aLine(g, -14, 15, 14, 15, "#d8ffe8", 4);
    aRR(g, -4, -2, 8, 18, 3, "#eafff2"); aRR(g, -9, 3, 18, 8, 3, "#eafff2"); // 胸前十字
    // 提灯（右侧）
    aLine(g, 21, 2, 29, -12, "#5b4a33", 4);
    aRR(g, 21, -12, 17, 22, 5, "#3a4a42");
    aCirc(g, 29.5, -1, 6.5, "#b8ffd8"); aCirc(g, 27, -4, 2.2, "#fff", null);
    aLine(g, 29.5, -12, 29.5, 10, "#d8ffe8", 2.5);
    aEll(g, 20, 4, 6, 8, "#256048"); aCirc(g, 22, 11, 4.4, "#d8f2e2");
    aEll(g, -21, 3, 6, 9, "#256048");
    aCirc(g, 0, -21, 15.5, "#d8f2e2");
    aCurve(g, [[-17, -27], [-10, -44], [4, -47], [16, -38], [16, -26], [0, -31], [-17, -27]], "#1f4a38"); // 兜帽
    aEyes(g, 0, -21, 6.5, 3.6, "#1f4a38");
    aEll(g, -9, -14, 4, 2.6, "#ffb3c9", null); aEll(g, 9, -14, 4, 2.6, "#ffb3c9", null);
    aCurve(g, [[-4, -13], [0, -10], [4, -13], [2, -8], [-2, -8], [-4, -13]], "#2f7a58", null, 2.5);
  } else if (kind === "assassin") { // 紫影刺客：兜帽面罩 + 双匕 + 破碎披风
    aCurve(g, [[-10, -12], [-38, 10 + step * 4], [-30, 34], [-12, 20], [-8, -2], [-10, -12]], "#2a1f4a"); // 破披风
    for (const s of [-1, 1]) { const lx = s * 9 + step * s * 6; aRR(g, lx - 5, 18, 10, 12, 4, "#241636"); aRR(g, lx - 6, 28, 14, 6, 3, "#140d24"); }
    aCurve(g, [[-17, -8], [-15, 18], [0, 25], [15, 18], [17, -8], [0, -14], [-17, -8]], "#45307a");
    aLine(g, -14, 8, 14, 8, "#d8b8ff", 4);
    aPoly(g, [[0, -4], [7, 6], [0, 16], [-7, 6]], "#9a7bff"); // 胸前影晶
    for (const s of [-1, 1]) { // 双匕
      aEll(g, s * 20, 4 - step * s * 3, 6, 9, "#33245c");
      aLine(g, s * 24, 8 - step * s * 3, s * 40, -4 - step * s * 3, "#e8f6ff", 5);
      aPoly(g, [[s * 40, -4 - step * s * 3], [s * 34, -10 - step * s * 3], [s * 33, 1 - step * s * 3]], "#fff");
      aLine(g, s * 23, 3 - step * s * 3, s * 27, 12 - step * s * 3, "#f3c969", 4);
    }
    aCirc(g, 0, -22, 15, "#e8ddff");
    aCurve(g, [[-16, -26], [-12, -46], [6, -49], [16, -38], [15, -25], [0, -31], [-16, -26]], "#241636"); // 兜帽
    aRR(g, -13, -18, 26, 11, 5, "#33245c"); // 面罩
    aEyes(g, 0, -25, 6.5, 3.4, "#5b2fd0", true);
    aLine(g, -8, -12, 8, -12, "#9a7bff", 3);
  } else { // summoner 绿色祭司：高帽、骷髅面具、法杖、魂火
    aCurve(g, [[-21, 34], [-15, 15], [-8, 32], [0, 17], [8, 33], [15, 15], [21, 34], [13, 7], [-13, 7], [-21, 34]], "#2c4a26");
    aCurve(g, [[-20, -8], [-17, 20], [0, 27], [17, 20], [20, -8], [0, -15], [-20, -8]], "#477a3a");
    aLine(g, -15, 15, 15, 15, "#d8e8a8", 4);
    aCirc(g, 0, 5, 5.5, "#eaffd8"); aCirc(g, -2, 3, 1.8, "#2c4a26", null); aCirc(g, 2, 3, 1.8, "#2c4a26", null);
    // 法杖
    aLine(g, 25, 28, 31, -30, "#5b4a33", 5);
    aCirc(g, 32, -38, 9, "#f2ead8"); // 骷髅头杖首
    aCirc(g, 29, -39, 2.6, "#2c4a26", null); aCirc(g, 36, -39, 2.6, "#2c4a26", null);
    aLine(g, 28, -31, 36, -31, "#2c4a26", 2.5);
    aCirc(g, 32, -52, 5, "#9be56a"); aCirc(g, 30, -54, 1.8, "#fff", null); // 魂火
    aEll(g, 22, 0, 6, 8, "#38602e"); aCirc(g, 24, 7, 4.6, "#d8e8c9");
    aEll(g, -22, 2, 6, 9, "#38602e");
    // 骷髅面具 + 高帽
    aEll(g, 0, -21, 14, 16, "#f2ead8");
    aEll(g, -6, -24, 4.5, 5.5, "#1d2c18", null); aEll(g, 6, -24, 4.5, 5.5, "#1d2c18", null);
    aCirc(g, -6, -24, 1.8, "#9be56a", null); aCirc(g, 6, -24, 1.8, "#9be56a", null);
    aPoly(g, [[-3, -15], [3, -15], [0, -9]], "#1d2c18", null);
    for (let i = -2; i <= 2; i++) aLine(g, i * 4, -7, i * 4, -2, "#8a7a5c", 2.4);
    aPoly(g, [[-14, -34], [-10, -62], [0, -56], [10, -62], [14, -34], [0, -29]], "#38602e");
    aLine(g, -13, -36, 13, -36, "#d8e8a8", 4);
    aCirc(g, 0, -47, 4.5, "#9be56a");
  }
}
function enemySprite(kind, step) {
  return artMakeSprite(`enemy:${kind}:${step}`, 192, g => paintEnemy(g, kind, step));
}

// ----- Boss：10 个独立剪影 -----
function paintBoss(g, boss) {
  const col = boss.color, acc = boss.accent;
  const id = boss.id;
  if (id === "bone_king") { // 骨塔守卫：骷髅王 + 王冠 + 肋骨 + 披风
    aCurve(g, [[-16, -18], [-42, 6], [-36, 42], [-12, 30], [-10, -6], [-16, -18]], "#4a3a55");
    aCurve(g, [[16, -18], [42, 6], [36, 42], [12, 30], [10, -6], [16, -18]], "#4a3a55");
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(0, 2 + i * 10, 24 - i * 2, 8, 0, 0.15, Math.PI - 0.15); g.strokeStyle = "#f0e4c0"; g.lineWidth = 5; g.stroke(); }
    aLine(g, 0, -14, 0, 42, "#d8c9a8", 6);
    for (const s of [-1, 1]) { aLine(g, s * 20, -8, s * 38, 18, "#f0e4c0", 7); aCirc(g, s * 39, 20, 6, "#f0e4c0"); }
    aLine(g, 38, 20, 52, -22, "#c9d8ea", 6); aPoly(g, [[52, -22], [44, -34], [58, -32]], "#e8f6ff"); // 骨剑
    aEll(g, 0, -30, 21, 23, "#f6efdb");
    aEll(g, -8, -32, 6, 7.5, "#241a30", null); aEll(g, 8, -32, 6, 7.5, "#241a30", null);
    aCirc(g, -8, -32, 2.6, "#ff4f6d", null); aCirc(g, 8, -32, 2.6, "#ff4f6d", null);
    aPoly(g, [[-3, -20], [3, -20], [0, -13]], "#241a30", null);
    for (let i = -3; i <= 3; i++) aLine(g, i * 4.5, -10, i * 4.5, -3, "#8a7a5c", 2.6);
    for (let i = -2; i <= 2; i++) aPoly(g, [[i * 11 - 6, -50], [i * 11, -70 - (2 - Math.abs(i)) * 5], [i * 11 + 6, -50]], "#f3c969");
    aRR(g, -24, -54, 48, 9, 4, "#e8b84a"); aCirc(g, 0, -49, 4.5, "#ff4f6d");
  } else if (id === "crimson_witch") { // 猩红巫王：大巫师帽 + 魔角 + 礼裙 + 血球杖
    aCurve(g, [[-14, -6], [-38, 40], [38, 40], [14, -6], [0, -12], [-14, -6]], "#7a1435");
    aCurve(g, [[-10, 2], [-26, 36], [26, 36], [10, 2], [0, -4], [-10, 2]], col);
    aLine(g, -30, 34, 30, 34, "#ffd4df", 4);
    aLine(g, 26, 30, 38, -34, "#5b2a3a", 6);
    aCirc(g, 40, -44, 13, "#ff2f57"); aCirc(g, 35, -49, 4, "#fff", null);
    aEll(g, 24, -2, 7, 11, "#a82a4a"); aCirc(g, 27, 8, 5.5, "#ffd9d9");
    aEll(g, -24, 0, 7, 11, "#a82a4a");
    aCirc(g, 0, -28, 18, "#ffe3e3");
    for (const s of [-1, 1]) aCurve(g, [[s * 14, -38], [s * 34, -56], [s * 30, -34], [s * 16, -28], [s * 14, -38]], "#571f33");
    aCurve(g, [[-20, -40], [-6, -46], [16, -76], [24, -44], [20, -38], [0, -33], [-20, -40]], "#571f33");
    aEll(g, 0, -40, 24, 6.5, col);
    aCirc(g, 13, -66, 4, "#ffd166", null);
    aEyes(g, 0, -29, 7.5, 3.8, "#7a1435", true);
    aEll(g, 0, -17, 5, 3.4, "#c94f5e", null);
    aCirc(g, 0, -8, 6, "#ff2f57"); aCirc(g, -2, -10, 2, "#fff", null);
  } else if (id === "well_maw") { // 深井吞噬者：巨口 + 触手 + 独眼触角
    for (const [x, ph] of [[-34, 1], [-18, -1], [18, -1], [34, 1]])
      aCurve(g, [[x, 24], [x + ph * 14, 38], [x + ph * 4, 52], [x - ph * 8, 40], [x - 6, 26], [x, 24]], acc);
    aEll(g, 0, 2, 44, 38, col);
    aShade(g, "#000", 0, 22, 36, 14); aShine(g, -18, -20, 13, 8);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; aCirc(g, Math.cos(a) * 34, Math.sin(a) * 27 - 2, 4.5, acc, null); }
    aEll(g, 0, 12, 32, 19, "#0a2028"); // 巨口
    for (let i = -4; i <= 4; i++) {
      aPoly(g, [[i * 7 - 3.5, -2], [i * 7, 10], [i * 7 + 3.5, -2]], "#eafffb");
      aPoly(g, [[i * 7 - 3, 26], [i * 7, 15], [i * 7 + 3, 26]], "#eafffb");
    }
    aEll(g, 0, 22, 15, 6, "#c94f7a", null);
    for (const s of [-1, 1]) { // 眼柄
      aLine(g, s * 15, -28, s * 29, -52, acc, 11);
      aCirc(g, s * 31, -57, 10, "#eafffb"); aCirc(g, s * 31, -57, 5, "#0a2028", null); aCirc(g, s * 28, -60, 2, "#fff", null);
    }
  } else if (id === "clockwork_saint") { // 钟械圣徒：齿轮身 + 钟面 + 发条钥匙
    g.save(); g.translate(0, 2); g.fillStyle = acc;
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.fillRect(-6, -52, 12, 16); g.restore(); }
    g.restore();
    aCirc(g, 0, 2, 42, col);
    aCirc(g, 0, 2, 33, "#fff6dd");
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; aLine(g, Math.cos(a) * 27, 2 + Math.sin(a) * 27, Math.cos(a) * 31, 2 + Math.sin(a) * 31, "#8b5f2a", 3.5); }
    aLine(g, 0, 2, 0, -20, "#3a2a16", 5); aLine(g, 0, 2, 16, 10, "#3a2a16", 5);
    aCirc(g, 0, 2, 6, "#8b5f2a");
    aEyes(g, 0, -12, 10, 3.6, "#5b3f16");
    aEll(g, 0, 20, 7, 4.5, "#8b5f2a", null);
    aLine(g, 40, -24, 56, -38, "#8b5f2a", 6); // 发条钥匙
    aEll(g, 60, -44, 9, 6, null, "#c9a84a", 5); aEll(g, 50, -50, 7, 5, null, "#c9a84a", 5);
    for (const s of [-1, 1]) { aLine(g, s * 38, 16, s * 54, 30, acc, 8); aCirc(g, s * 55, 31, 7, col); }
    aEll(g, 0, -52, 16, 5, null, "#ffe7a8", 4); // 圣环
  } else if (id === "plague_hive") { // 瘟疫虫巢：蜂巢囊 + 翅膀 + 小虫
    for (const s of [-1, 1]) {
      aCurve(g, [[s * 22, -22], [s * 58, -48], [s * 52, -14], [s * 30, -6], [s * 22, -22]], "rgba(220,255,220,0.75)");
      aCurve(g, [[s * 24, 2], [s * 54, -6], [s * 44, 18], [s * 26, 14], [s * 24, 2]], "rgba(190,240,190,0.6)");
    }
    aEll(g, 0, 6, 36, 42, col);
    for (let rI = 0; rI < 4; rI++) for (let cI = -2; cI <= 2; cI++)
      if (Math.abs(cI) < 3 - Math.abs(rI - 1.5) * 0.6) aCirc(g, cI * 14 + (rI % 2) * 7, -16 + rI * 15, 6.5, acc, null);
    aShade(g, "#000", 0, 34, 28, 12);
    aCirc(g, 0, -34, 17, "#c9e89a");
    aEyes(g, 0, -37, 7.5, 4.4, "#243d16", true);
    aCurve(g, [[-9, -24], [0, -18], [9, -24], [5, -15], [-5, -15], [-9, -24]], "#315026");
    for (const s of [-1, 1]) { aLine(g, s * 8, -48, s * 20, -64, "#315026", 4); aCirc(g, s * 21, -65, 4.5, col); }
    for (const [x, y] of [[-46, 26], [46, 22], [-38, -34], [40, -38]]) { // 小虫
      aEll(g, x, y, 8, 6.5, "#7ab54a"); aCirc(g, x + 6, y - 2, 4, "#315026");
      aEll(g, x - 2, y - 8, 7, 3.5, "rgba(255,255,255,0.8)", null);
    }
    for (const s of [-1, 1]) aLine(g, s * 30, 30, s * 44, 44, acc, 7);
  } else if (id === "storm_eye") { // 暴风独眼：巨眼 + 雷翼 + 闪电角
    for (const s of [-1, 1]) {
      aCurve(g, [[s * 26, -8], [s * 62, -38], [s * 56, -4], [s * 64, 10], [s * 42, 14], [s * 28, 10], [s * 26, -8]], acc);
      aPoly(g, [[s * 18, -34], [s * 30, -58], [s * 24, -42], [s * 36, -44], [s * 20, -24]], "#ffd166"); // 闪电
    }
    aEll(g, 0, 0, 42, 34, "#eaf7ff");
    aCirc(g, 0, 0, 21, col); aCirc(g, 0, 0, 11, "#12283d"); aCirc(g, -6, -7, 4.5, "#fff", null);
    for (const s of [-1, 1]) aCurve(g, [[s * 38, -10], [s * 20, -34], [0, -36], [s * 10, -26], [s * 30, -18], [s * 38, -10]], acc); // 眼睑
    for (let i = -3; i <= 3; i++) aLine(g, i * 10, 30, i * 12, 44, acc, 4); // 睫毛触须
    aCurve(g, [[-16, 34], [0, 46], [16, 34], [8, 52], [-8, 52], [-16, 34]], "#5b8ab5"); // 云底
  } else if (id === "mirror_duelist") { // 镜面决斗者：菱形面具 + 细剑 + 碎镜披风
    aCurve(g, [[-12, -14], [-44, 18], [-30, 44], [-8, 24], [-6, -4], [-12, -14]], "#3a2560");
    for (const [x, y] of [[-34, 8], [-28, 30], [34, -6]]) aPoly(g, [[x, y - 12], [x + 8, y], [x, y + 12], [x - 8, y]], "#d8f4ff");
    aCurve(g, [[-18, -8], [-16, 26], [0, 38], [16, 26], [18, -8], [0, -15], [-18, -8]], acc);
    aCurve(g, [[-13, -4], [-11, 20], [0, 28], [11, 20], [13, -4], [0, -9], [-13, -4]], col);
    aLine(g, 0, -8, 0, 26, "#fff", 3);
    aLine(g, 20, 4, 52, -26, "#e8f6ff", 4.5); aPoly(g, [[52, -26], [44, -34], [58, -32]], "#fff"); // 细剑
    aLine(g, 16, 10, 24, 2, "#f3c969", 5);
    aEll(g, -22, 4, 6.5, 11, acc); aCirc(g, -23, 15, 5, "#f2e8ff");
    for (const s of [-1, 1]) aRR(g, s * 10 - 6, 34, 12, 9, 3.5, "#241636");
    aPoly(g, [[0, -56], [19, -30], [0, -6], [-19, -30]], "#eaf7ff"); // 菱形面具
    aPoly(g, [[0, -48], [12, -30], [0, -14], [-12, -30]], col, null);
    aEll(g, -6, -32, 3.4, 5, "#241636", null); aEll(g, 6, -32, 3.4, 5, "#241636", null);
    aCirc(g, -6, -32, 1.5, "#ff5fd2", null); aCirc(g, 6, -32, 1.5, "#ff5fd2", null);
    aPoly(g, [[0, -62], [7, -50], [-7, -50]], "#f3c969");
  } else if (id === "lava_golem") { // 熔炉巨像：岩石身 + 熔岩裂纹 + 巨拳
    for (const s of [-1, 1]) {
      aEll(g, s * 40, 16, 16, 20, "#6e4a3a"); // 巨拳
      for (let i = 0; i < 3; i++) aLine(g, s * 32, 6 + i * 9, s * 48, 4 + i * 9, "#3a241a", 3.5);
      aCurve(g, [[s * 26, -14], [s * 42, -4], [s * 40, 8], [s * 26, 6], [s * 26, -14]], "#7a5540"); // 手臂
      aRR(g, s * 15 - 10, 34, 20, 13, 5, "#4a3226"); // 脚
    }
    aCurve(g, [[-30, -24], [-36, 18], [-18, 42], [18, 42], [36, 18], [30, -24], [0, -34], [-30, -24]], "#7a5540");
    aCurve(g, [[-24, -18], [-27, 14], [-12, 34], [12, 34], [27, 14], [24, -18], [0, -26], [-24, -18]], "#8f6650");
    // 熔岩裂纹
    g.strokeStyle = "#ffb14a"; g.lineWidth = 4;
    for (const pts of [[[-16, -8], [-8, 4], [-14, 18]], [[14, -12], [8, 2], [16, 16]], [[0, 12], [-4, 26], [2, 36]]]) {
      g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    }
    aCirc(g, 0, 8, 10, "#ff8a3d"); aCirc(g, 0, 8, 5.5, "#ffd166", null);
    aRR(g, -19, -52, 38, 30, 9, "#6e4a3a"); // 岩石头
    aEll(g, -8, -40, 5, 6, "#ffd166", null); aEll(g, 8, -40, 5, 6, "#ffd166", null);
    aLine(g, -14, -48, -3, -44, "#3a241a", 4); aLine(g, 14, -48, 3, -44, "#3a241a", 4);
    aRR(g, -10, -30, 20, 6, 3, "#3a241a");
    for (let i = -2; i <= 2; i++) aPoly(g, [[i * 8 - 4, -52], [i * 8, -64 - (2 - Math.abs(i)) * 3], [i * 8 + 4, -52]], "#5b3f30");
  } else if (id === "frost_queen") { // 霜冠女王：冰晶冠 + 礼裙 + 冰杖
    aCurve(g, [[-13, -8], [-40, 42], [40, 42], [13, -8], [0, -14], [-13, -8]], "#4b83a6");
    aCurve(g, [[-9, 0], [-28, 38], [28, 38], [9, 0], [0, -5], [-9, 0]], col);
    for (const x of [-20, 0, 20]) aPoly(g, [[x - 6, 40], [x, 22], [x + 6, 40]], "#eaf7ff", null);
    aLine(g, 25, 32, 37, -36, "#8fb7dd", 6);
    aPoly(g, [[37, -58], [46, -40], [37, -26], [28, -40]], "#b6e7ff");
    aCirc(g, 37, -41, 4, "#fff", null);
    aEll(g, 23, -4, 7, 11, "#7ab5d6"); aCirc(g, 26, 6, 5.5, "#ffe9e9");
    aEll(g, -23, -2, 7, 11, "#7ab5d6");
    aCirc(g, 0, -29, 18, "#ffeef2");
    aCurve(g, [[-18, -26], [-19, 2], [-12, -4], [-12, -32], [-18, -26]], "#dff3ff");
    aCurve(g, [[18, -26], [19, 2], [12, -4], [12, -32], [18, -26]], "#dff3ff");
    for (let i = -2; i <= 2; i++) aPoly(g, [[i * 10 - 5, -44], [i * 10, -68 - (2 - Math.abs(i)) * 6], [i * 10 + 5, -44]], "#b6e7ff");
    aRR(g, -22, -48, 44, 8, 4, "#8fd7ff"); aCirc(g, 0, -44, 4.5, "#fff");
    aEyes(g, 0, -30, 7.5, 3.8, "#2c5f8a");
    g.save(); g.globalAlpha = 0.6; aEll(g, -11, -21, 4.5, 2.8, "#ffb3c9", null); aEll(g, 11, -21, 4.5, 2.8, "#ffb3c9", null); g.restore();
    aEll(g, 0, -17, 4.5, 3, "#e56a8a", null);
    aCirc(g, 0, -9, 5.5, "#8fd7ff");
  } else { // void_dragon 虚空古龙：龙翼 + 龙角 + 尾巴 + 腹甲
    aCurve(g, [[24, 26], [52, 40], [58, 24], [40, 14], [28, 18], [24, 26]], acc); // 尾巴
    aPoly(g, [[56, 22], [68, 12], [64, 32]], col);
    for (const s of [-1, 1]) // 翼
      aCurve(g, [[s * 18, -16], [s * 62, -52], [s * 56, -16], [s * 66, -2], [s * 44, 4], [s * 24, 6], [s * 18, -16]], acc);
    for (const s of [-1, 1]) { const lx = s * 16; aRR(g, lx - 7, 26, 14, 14, 5, "#4a2a6e"); for (let i = 0; i < 3; i++) aPoly(g, [[lx - 6 + i * 6, 38], [lx - 3 + i * 6, 46], [lx + i * 6, 38]], "#f2e8ff"); }
    aEll(g, 0, 4, 30, 34, "#6a3fb5");
    aEll(g, 0, 14, 18, 24, "#d8b8ff", null); // 腹甲
    for (let i = 0; i < 4; i++) aLine(g, -14, 0 + i * 10, 14, 0 + i * 10, "#8a5fc9", 3);
    aShine(g, -14, -16, 8, 12);
    for (const s of [-1, 1]) { aEll(g, s * 30, 8, 8, 13, "#5b3596"); for (let i = 0; i < 3; i++) aPoly(g, [[s * 35, 16 + i * 5], [s * 44, 19 + i * 5], [s * 34, 21 + i * 5]], "#f2e8ff"); }
    // 龙头
    aEll(g, 6, -34, 21, 18, "#7a4fc9");
    aEll(g, 22, -27, 13, 10, "#8a5fc9"); // 口鼻
    aCirc(g, 28, -30, 2.4, "#2a123d", null);
    for (let i = 0; i < 3; i++) aPoly(g, [[14 + i * 8, -19], [17 + i * 8, -11], [20 + i * 8, -19]], "#fff");
    for (const s of [-1, 1]) aCurve(g, [[s * 8 - 2, -48], [s * 20, -70], [s * 24, -48], [s * 12, -40], [s * 8 - 2, -48]], "#f2e8ff");
    aEyes(g, 4, -38, 8, 4, "#ff5fd2", true);
    for (let i = 0; i < 4; i++) aPoly(g, [[-16 + i * 3, -18 + i * 12], [-26, -12 + i * 12], [-14, -6 + i * 12]], col); // 背棘
    aCirc(g, 0, -12, 6, "#ff5fd2"); aCirc(g, -2, -14, 2, "#fff", null);
  }
}
function bossSprite(boss) {
  return artMakeSprite(`boss:${boss.id}`, 320, g => paintBoss(g, boss));
}

// ----- 手持武器（矢量绘制，替代 emoji） -----
function paintWeaponShape(g, weapon) {
  const col = weapon.color || "#ffd166";
  g.lineJoin = "round"; g.lineCap = "round";
  const paintKey = ["iron_scattergun","shadow_dragon_breath","gale_smg","arc_coil_gun","frost_shortbow","piercing_charge_bow","frost_crystal_staff"].includes(weapon.id) ? weapon.id : weapon.mode;
  switch (paintKey) {
    case "arc": // 大剑
      aLine(g, -6, 4, 4, -2, "#5b4a33", 6);
      aPoly(g, [[2, -6], [34, -16], [42, -8], [12, 4]], "#dbeafe");
      aLine(g, 8, -3, 36, -11, col, 3);
      aLine(g, 0, -8, 8, 6, "#f3c969", 5);
      break;
    case "dash": // 短刃
      aLine(g, -6, 4, 2, 0, "#3a2340", 6);
      aPoly(g, [[2, -4], [28, -10], [34, -4], [8, 4]], "#f2e8ff");
      aLine(g, 8, -2, 28, -6, col, 3);
      break;
    case "arrow": // 弓
      g.beginPath(); g.arc(4, 0, 24, -1.25, 1.25); g.strokeStyle = "#8a5a2b"; g.lineWidth = 5; g.stroke();
      aLine(g, 11, -22, 11, 22, "#e8e0c9", 2);
      aLine(g, 4, 0, 34, 0, "#d8c9a8", 3.5);
      aPoly(g, [[34, -4], [44, 0], [34, 4]], "#e8f6ff");
      aPoly(g, [[4, -5], [-4, 0], [4, 5]], col);
      break;
    case "pistol": case "rifle": case "sniper": case "spread": { // 铳
      const len = weapon.mode === "pistol" ? 24 : weapon.mode === "spread" ? 30 : weapon.mode === "sniper" ? 46 : 38;
      aRR(g, -8, -4, len, 9, 3.5, "#4a4a55");
      aRR(g, -8, -7, len * 0.55, 5, 2.5, col);
      aPoly(g, [[-8, 4], [2, 4], [0, 16], [-9, 15]], "#5b4a33");
      if (weapon.mode === "spread") { aRR(g, len - 14, -9, 12, 5, 2.5, "#6e6e7d"); aRR(g, len - 14, 5, 12, 5, 2.5, "#6e6e7d"); }
      if (weapon.mode === "sniper") { aCirc(g, 12, -11, 5, "#8fd7ff"); aLine(g, len - 4, 5, len + 4, 13, "#4a4a55", 4); }
      if (weapon.mode === "rifle") aRR(g, 6, 5, 7, 12, 3, "#6e6e7d");
      aEll(g, len - 8, 0.5, 3.5, 4.5, "#17171f");
      break;
    }
    case "orb": case "homing": // 法杖
      aLine(g, -10, 14, 18, -14, "#5b4a33", 5.5);
      aCirc(g, 24, -20, 11, col); aCirc(g, 20, -24, 3.6, "#fff", null);
      aEll(g, 24, -20, 15, 6, null, "#ffd166", 3);
      break;
    case "mine": // 雷匣
      aRR(g, -12, -12, 28, 24, 6, "#5b6e45");
      aLine(g, -12, 0, 16, 0, "#ffd166", 4);
      aCirc(g, 2, 0, 6, "#ff6a5e"); aCirc(g, 0, -2, 2, "#fff", null);
      aLine(g, 2, -12, 8, -22, "#8a8f99", 3.5); aCirc(g, 9, -23, 4, "#ffd166");
      break;
    case "ring": // 圣铃
      aLine(g, -8, 12, 10, -8, "#8a6a2a", 5.5);
      aCurve(g, [[8, -20], [22, -20], [26, -2], [30, 4], [6, 4], [10, -2], [8, -20]], "#f3c969");
      aCirc(g, 18, 9, 5, "#c94f5e");
      aEll(g, 18, -12, 13, 5, null, "#fff0a8", 3);
      break;
    case "boomerang": // 飞轮
      g.save(); g.rotate(0.5);
      aEll(g, 8, 0, 20, 9, col);
      aEll(g, 8, 0, 12, 4.5, "#7a4a16", null);
      aCirc(g, 8, 0, 4.5, "#fff3d8");
      g.restore();
      break;
    case "dual": // 双影短剑
      for (const sgn of [-1, 1]) {
        aLine(g, -8, sgn * 10, 0, sgn * 6, "#3a2340", 5);
        aPoly(g, [[0, sgn * 2], [30, sgn * 12], [36, sgn * 16], [8, sgn * 10]], "#f2e8ff");
        aLine(g, 6, sgn * 7, 30, sgn * 13, col, 3);
      }
      break;
    case "spear": // 影纹长枪
      aLine(g, -16, 6, 26, -4, "#5b4a33", 5);
      aPoly(g, [[24, -10], [46, -6], [26, 2]], "#dbeafe");
      aLine(g, 28, -5, 42, -6, col, 3);
      aPoly(g, [[16, -12], [24, -4], [14, -2]], col);
      break;
    case "chainsaw": // 影齿链锯
      aRR(g, -12, -8, 20, 16, 5, "#4a4a55");
      aRR(g, 6, -6, 34, 12, 6, "#c9c9d4");
      for (let i = 0; i < 6; i++) aPoly(g, [[10 + i * 5, -6], [13 + i * 5, -12], [16 + i * 5, -6]], "#e8f6ff");
      for (let i = 0; i < 6; i++) aPoly(g, [[10 + i * 5, 6], [13 + i * 5, 12], [16 + i * 5, 6]], "#e8f6ff");
      aCirc(g, -4, 0, 5, col);
      break;
    case "bash": // 影盾重锤
      aPoly(g, [[2, -20], [24, -16], [28, 8], [14, 22], [2, 12]], "#3d5a80");
      aPoly(g, [[7, -14], [20, -11], [22, 6], [13, 15], [7, 8]], col);
      aCirc(g, 14, 0, 5, "#fff3d8");
      aLine(g, -10, 12, 4, 2, "#5b4a33", 6);
      break;
    case "laser": // 影光射线
      aRR(g, -10, -7, 34, 14, 5, "#3a2340");
      aRR(g, -6, -11, 22, 6, 3, col);
      aCirc(g, 28, 0, 8, col); aCirc(g, 28, 0, 3.5, "#fff", null);
      aPoly(g, [[-8, 6], [2, 6], [0, 18], [-9, 17]], "#5b4a33");
      break;
    case "summon": // 唤影灯笼
      aLine(g, -6, -24, 8, -12, "#5b4a33", 4);
      aEll(g, 10, 2, 16, 19, "#7a4a9e");
      aEll(g, 10, 2, 9, 13, col);
      aCirc(g, 10, 0, 5, "#fff3d8", null);
      aLine(g, 10, 21, 10, 30, "#f3c969", 4);
      break;
    case "healring": // 回春影铃
      aLine(g, -8, 12, 10, -8, "#5b7a4a", 5.5);
      aCurve(g, [[8, -20], [22, -20], [26, -2], [30, 4], [6, 4], [10, -2], [8, -20]], "#bfe8c9");
      aLine(g, 18, -14, 18, -2, "#3fae6a", 4); aLine(g, 12, -8, 24, -8, "#3fae6a", 4);
      aCirc(g, 18, 9, 5, "#8fe3b0");
      break;
    case "bomb": // 烬火投弹
      aCirc(g, 8, 2, 15, "#3a3a44");
      aCirc(g, 3, -3, 4, "#8a8f99", null);
      aLine(g, 14, -10, 20, -20, "#8a6a2a", 4);
      aPoly(g, [[20, -26], [24, -18], [16, -18]], "#ff8a3d");
      aCirc(g, 8, 2, 6, col);
      break;
    case "rocket": // 影筒火箭
      aRR(g, -14, -10, 42, 20, 8, "#5a3a3a");
      aRR(g, -14, -13, 26, 7, 3, col);
      aEll(g, 28, 0, 6, 9, "#17171f");
      aPoly(g, [[-14, 8], [-4, 8], [-2, 20], [-13, 19]], "#5b4a33");
      aPoly(g, [[16, -16], [24, -10], [14, -9]], "#ff8a3d");
      break;
    case "fog": // 毒雾喷壶
      aRR(g, -10, -12, 22, 26, 7, "#4a6e3a");
      aCirc(g, 1, 2, 7, col); aCirc(g, -1, 0, 2.5, "#fff", null);
      aPoly(g, [[12, -6], [30, -12], [32, 2], [14, 4]], "#6e8a55");
      aCirc(g, 34, -8, 5, col); aCirc(g, 38, 2, 4, col);
      break;
    case "rift": // 虚空裂隙炮
      aRR(g, -12, -9, 38, 18, 7, "#2a123d");
      aEll(g, 28, 0, 10, 13, col);
      aEll(g, 28, 0, 5, 8, "#06020d", null);
      aCirc(g, 2, -13, 4, col); aCirc(g, 14, 13, 3, "#d96aff");
      aPoly(g, [[-10, 8], [0, 8], [-2, 19], [-11, 18]], "#3a2340");
      break;
    case "iron_scattergun": case "shadow_dragon_breath": {
        aRR(g, -8, -8, 36, 16, 5, "#4a4a55"); aRR(g, -8, -12, 24, 6, 3, col);
        aEll(g, 28, 0, 5, 8, "#17171f");
        aPoly(g, [[-8, 7], [2, 7], [0, 18], [-9, 17]], "#5b4a33");
        if (weapon.id === "shadow_dragon_breath") { aPoly(g, [[20, -16], [28, -8], [16, -7]], "#ff8a3d"); aCirc(g, 4, 0, 4, "#ff6a5e"); }
      break; }
    case "gale_smg": {
        aRR(g, -8, -5, 34, 10, 4, "#4a4a55"); aRR(g, -8, -9, 20, 5, 2.5, col);
        aRR(g, 8, 5, 6, 14, 3, "#6e6e7d"); aEll(g, 26, 0, 3.5, 4.5, "#17171f");
        aPoly(g, [[-8, 4], [0, 4], [-2, 15], [-9, 14]], "#5b4a33");
      break; }
    case "arc_coil_gun": {
        aRR(g, -8, -5, 30, 10, 4, "#3d5a80");
        for (let i = 0; i < 3; i++) aEll(g, 4 + i * 8, 0, 3.5, 9, null, col, 3);
        aCirc(g, 28, 0, 4, "#fff", null);
        aPoly(g, [[-8, 4], [0, 4], [-2, 15], [-9, 14]], "#5b4a33");
      break; }
    case "frost_shortbow": case "piercing_charge_bow": {
        g.beginPath(); g.arc(4, 0, weapon.id === "piercing_charge_bow" ? 28 : 22, -1.25, 1.25);
        g.strokeStyle = weapon.id === "piercing_charge_bow" ? "#8a6a2a" : "#5a7a8a"; g.lineWidth = 5; g.stroke();
        aLine(g, 11, -22, 11, 22, "#e8e0c9", 2);
        aLine(g, 2, 0, 38, 0, "#d8c9a8", 3.5);
        aPoly(g, [[38, -5], [48, 0], [38, 5]], col);
      break; }
    case "frost_crystal_staff": {
        aLine(g, -10, 14, 16, -12, "#5a7a8a", 5.5);
        aPoly(g, [[24, -30], [32, -16], [24, -6], [16, -16]], col);
        aLine(g, 24, -28, 24, -9, "#fff", 2.5);
      break; }
    default:
      aCirc(g, 10, 0, 12, col);
  }
}
const weaponSpriteCache = new Map();
function weaponSprite(weapon) {
  if (!weaponSpriteCache.has(weapon.id)) {
    const c = document.createElement("canvas");
    c.width = 192; c.height = 128;
    const g = c.getContext("2d");
    g.scale(2, 2); g.translate(34, 32);
    paintWeaponShape(g, weapon);
    weaponSpriteCache.set(weapon.id, c);
  }
  return weaponSpriteCache.get(weapon.id);
}

function draw() {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawRoom();
  drawGroundWeapons();
  drawPickups();
  drawEffects();
  drawProjectiles();
  drawEnemies();
  if (state.player) { drawPlayer(); drawHeldWeapon(); drawPets(); drawWeaponWisps(); }
  drawParticles();
  drawDamageNumbers();
  drawHud();
  if (now() < state.hurtFlashUntil) {
    ctx.fillStyle = `rgba(229,72,77,${0.22 * clamp((state.hurtFlashUntil - now()) / 220, 0, 1)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (now() < state.transitionUntil) {
    ctx.fillStyle = `rgba(0,0,0,${0.75 * clamp((state.transitionUntil - now()) / 380, 0, 1)})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

function drawPickups() {
  for (const pk of state.pickups || []) {
    const bob = Math.sin(now()/240 + pk.x) * 3;
    ctx.save();
    ctx.fillStyle = "rgba(12,9,16,0.85)";
    ctx.beginPath(); ctx.arc(pk.x, pk.y + bob, 15, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "#ff8fa3"; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = "17px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("🩹", pk.x, pk.y + bob + 1);
    ctx.restore();
  }
}
function drawPets() {
  const p = state.player;
  if (!p?.petCount) return;
  for (let i = 0; i < p.petCount; i++) {
    const a = now() / 700 + i * Math.PI;
    const x = p.x + Math.cos(a) * 50, y = p.y - 14 + Math.sin(a) * 34;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath(); ctx.ellipse(x, y + 24, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.88;
    artDraw(heroSprite(p.hero, i % 2 ? 1 : -1), x, y, 46, 46, Math.cos(a) < 0 ? -1 : 1, false, 0.88);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#b878ff";
    ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
function drawWeaponWisps() {
  const p = state.player;
  if (!p || !state.weaponWisps?.length) return;
  for (const wisp of state.weaponWisps) {
    if (now() >= wisp.until) continue;
    const a = now() / 600 + wisp.seed;
    const x = p.x + Math.cos(a) * 54, y = p.y - 10 + Math.sin(a) * 38;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath(); ctx.ellipse(x, y + 18, 11, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = "#b878ff"; ctx.shadowBlur = 14;
    ctx.fillStyle = "#b878ff";
    ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f4d7ff";
    ctx.beginPath(); ctx.arc(x - 3, y - 4, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2a123d";
    ctx.fillRect(x - 5, y - 2, 3, 4); ctx.fillRect(x + 3, y - 2, 3, 4);
    ctx.restore();
  }
}
function drawGroundWeapons() {
  for (const drop of state.groundWeapons) {
    const weapon = getWeapon(drop.weaponId);
    const quality = WEAPON_QUALITIES[weapon.quality];
    const bob = Math.sin(now() / 280 + drop.bobSeed) * 4;
    const near = state.player && dist(state.player, drop) < 96 && now() >= drop.readyAt;
    ctx.save();
    const glow = ctx.createRadialGradient(drop.x, drop.y, 4, drop.x, drop.y, near ? 58 : 44);
    glow.addColorStop(0, `${quality.color}88`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(drop.x, drop.y, near ? 58 : 44, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = quality.color;
    ctx.lineWidth = near ? 3.5 : 2.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(drop.x, drop.y, 30 + Math.sin(now() / 200 + drop.bobSeed) * 2.5, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(12,9,16,0.82)";
    ctx.beginPath(); ctx.arc(drop.x, drop.y + bob, 23, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = quality.color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(drop.x, drop.y + bob, 23, 0, Math.PI * 2); ctx.stroke();
    ctx.save();
    ctx.translate(drop.x, drop.y + bob);
    ctx.rotate(-0.5 + Math.sin(now() / 400 + drop.bobSeed) * 0.12);
    ctx.drawImage(weaponSprite(weapon), -34, -23, 68, 46);
    ctx.restore();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const label = `${weapon.name} · ${quality.name}`;
    ctx.font = "900 15px Courier New";
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = "rgba(7,5,12,0.85)";
    ctx.fillRect(drop.x - w / 2, drop.y + 34, w, 24);
    ctx.strokeStyle = quality.color; ctx.lineWidth = 1.5;
    ctx.strokeRect(drop.x - w / 2, drop.y + 34, w, 24);
    ctx.fillStyle = quality.color;
    ctx.fillText(label, drop.x, drop.y + 47);
    ctx.restore();
  }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
}

function drawHeldWeapon() {
  const p = state.player;
  if (!p || state.finished) return;
  const weapon = currentWeapon(p);
  const aim = Math.atan2(p.dirY || 0, p.dirX || 1);
  const age = now() - (p.lastAttack || 0);
  const swingT = clamp(age / 220, 0, 1);
  const melee = ["arc","dash","ring","boomerang","dual","spear","chainsaw","bash","healring"].includes(weapon.mode);
  const swing = age < 220 ? (melee ? Math.sin(swingT * Math.PI) * 1.15 - 0.55 : -Math.sin(swingT * Math.PI) * 0.14) : 0;
  const lunge = age < 220 && melee ? Math.sin(swingT * Math.PI) * 7 : 0;
  const recoil = age < 160 && !melee ? Math.sin(clamp(age/160,0,1) * Math.PI) * 4 : 0;
  const hx = p.x + Math.cos(aim) * (19 + lunge - recoil);
  const hy = p.y + 8 + Math.sin(aim) * 12;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(aim + swing);
  if (Math.cos(aim) < 0) ctx.scale(1, -1);
  ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
  ctx.drawImage(weaponSprite(weapon), -34, -32, 96, 64);
  ctx.restore();
  // 挥砍轨迹
  if (melee && age < 200) {
    ctx.save();
    ctx.globalAlpha = 0.4 * (1 - age / 200);
    ctx.strokeStyle = weapon.color; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(p.x, p.y, ["arc","dual","chainsaw"].includes(weapon.mode) ? 58 : 44, aim - 0.9 + swingT * 1.5, aim - 0.15 + swingT * 1.5);
    ctx.stroke();
    ctx.restore();
  }
}

function drawDamageNumbers() {
  ctx.save();
  ctx.textAlign = "center";
  for (const num of state.damageNumbers) {
    ctx.globalAlpha = clamp(1 - num.age / num.life, 0, 1);
    ctx.font = `900 ${num.size}px Courier New`;
    ctx.fillStyle = "#000";
    ctx.fillText(num.text, num.x + 1.5, num.y + 1.5);
    ctx.fillStyle = num.color;
    ctx.fillText(num.text, num.x, num.y);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
}

// ---------- 地图美术：三章主题地面/墙体/装饰（静态层离屏缓存） ----------
// 地面不再用网格：有机色块 + 泥土小径/地毯 + 不规则石板 + 主题装饰。
// 装饰用确定性种子生成，同一房间不闪烁；避开门、入口、掩体、事件核心区；
// 对比度低于战斗元素，不遮挡敌人/弹幕/拾取物。静态层只在房间变化时重绘一次。
function mapSeededRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function mapHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const mapArtCache = { key: "", canvas: null, torches: [], vignette: null, vignetteKey: "" };

function mapDecorBlocked(x, y, pad = 26) {
  // 门洞与入口通道
  if (x < WALL + 120 && Math.abs(y - H / 2) < 110) return true;              // 左入口
  if (x > W - WALL - 120 && Math.abs(y - H / 2) < 110) return true;          // 右门
  if (Math.abs(x - W / 2) < 120 && (y < WALL + 110 || y > H - WALL - 110)) return true; // 上/下门
  // 事件/宝藏核心区
  if ((state.currentRoom.type === "event" || state.currentRoom.type === "treasure") &&
      Math.hypot(x - W / 2, y - H / 2) < 165) return true;
  // Boss 出生点
  if (state.currentRoom.type === "boss" && Math.hypot(x - W / 2, y - 170) < 120) return true;
  // 掩体
  for (const o of state.obstacles) {
    if (x > o.x - pad && x < o.x + o.w + pad && y > o.y - pad && y < o.y + o.h + pad) return true;
  }
  return false;
}
function mapScatter(rng, count, pad = 26) {
  const pts = [];
  let guard = count * 30;
  while (pts.length < count && guard-- > 0) {
    const x = WALL + 36 + rng() * (W - WALL * 2 - 72);
    const y = WALL + 34 + rng() * (H - WALL * 2 - 68);
    if (mapDecorBlocked(x, y, pad)) continue;
    if (pts.some(p => Math.hypot(p.x - x, p.y - y) < 52)) continue;
    pts.push({ x, y });
  }
  return pts;
}
function mapBlob(g, rng, x, y, r, color, alpha) {
  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = color;
  g.beginPath();
  const n = 10;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.72 + rng() * 0.5);
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.62]);
  }
  g.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2);
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  g.closePath(); g.fill();
  g.restore();
}
function mapSlab(g, rng, x, y, w, h, theme) {
  // 不规则石板：多边形 + 顶面高光 + 底边阴影，不是方格
  const j = () => (rng() - 0.5) * 22;
  const pts = [[x + j(), y + j()], [x + w + j(), y + j()], [x + w + j(), y + h + j()], [x + j(), y + h + j()]];
  g.save();
  g.fillStyle = "rgba(0,0,0,0.35)";
  g.beginPath();
  pts.forEach(([px, py], i) => i ? g.lineTo(px, py + 5) : g.moveTo(px, py + 5));
  g.closePath(); g.fill();
  g.globalAlpha = 0.52;
  g.fillStyle = theme.stone;
  g.beginPath();
  pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py));
  g.closePath(); g.fill();
  g.globalAlpha = 0.65;
  g.strokeStyle = theme.stoneDark; g.lineWidth = 2.2; g.stroke();
  // 石面斑点
  g.globalAlpha = 0.28; g.fillStyle = theme.trim;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.arc(x + rng() * w, y + rng() * h, 1.6 + rng() * 2.6, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  g.globalAlpha = 0.35;
  g.strokeStyle = theme.trim; g.lineWidth = 2;
  g.beginPath(); g.moveTo(pts[0][0] + 4, pts[0][1] + 3); g.lineTo(pts[1][0] - 4, pts[1][1] + 3); g.stroke();
  g.restore();
}
function mapCrack(g, rng, x, y, len, color, glow) {
  g.save();
  if (glow) { g.shadowColor = color; g.shadowBlur = 7; }
  g.strokeStyle = color; g.lineWidth = glow ? 2.4 : 1.8; g.lineCap = "round";
  let px = x, py = y, a = rng() * Math.PI * 2;
  g.beginPath(); g.moveTo(px, py);
  const segs = 4 + Math.floor(rng() * 3);
  for (let i = 0; i < segs; i++) {
    a += (rng() - 0.5) * 1.1;
    px += Math.cos(a) * (len / segs); py += Math.sin(a) * (len / segs) * 0.6;
    g.lineTo(px, py);
    if (rng() < 0.45) { // 分叉
      const bx = px + Math.cos(a + 0.9) * len * 0.22, by = py + Math.sin(a + 0.9) * len * 0.14;
      g.moveTo(px, py); g.lineTo(bx, by); g.moveTo(px, py);
    }
  }
  g.stroke();
  g.restore();
}
function mapGrassTuft(g, rng, x, y, theme) {
  g.save();
  g.strokeStyle = theme.decorA; g.lineWidth = 2.4; g.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const dx = (rng() - 0.5) * 20, h = 12 + rng() * 16;
    g.beginPath(); g.moveTo(x + dx * 0.4, y);
    g.quadraticCurveTo(x + dx * 0.7, y - h * 0.6, x + dx, y - h); g.stroke();
  }
  if (rng() < 0.4) { g.fillStyle = "#e8d98a"; g.beginPath(); g.arc(x + (rng() - 0.5) * 16, y - 14, 2.6, 0, Math.PI * 2); g.fill(); }
  g.restore();
}
function mapMushrooms(g, rng, x, y) {
  g.save();
  for (let i = 0; i < 3; i++) {
    const mx = x + (rng() - 0.5) * 34, my = y + (rng() - 0.5) * 12, s = 0.7 + rng() * 0.7;
    g.fillStyle = "rgba(0,0,0,0.3)";
    g.beginPath(); g.ellipse(mx, my + 3, 10 * s, 3.5 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e8dcc8"; g.fillRect(mx - 2.6 * s, my - 9 * s, 5.2 * s, 10 * s);
    g.fillStyle = i ? "#7a9a5c" : "#b85c4a";
    g.beginPath(); g.arc(mx, my - 8 * s, 10 * s, Math.PI, 0); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.beginPath(); g.arc(mx - 3.4 * s, my - 13 * s, 1.9 * s, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(mx + 3.6 * s, my - 11 * s, 1.5 * s, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
function mapPuddle(g, rng, x, y, theme) {
  g.save();
  const rx = 42 + rng() * 46, ry = rx * 0.34;
  const grad = g.createRadialGradient(x, y, 4, x, y, rx);
  grad.addColorStop(0, theme.accent + "3d");
  grad.addColorStop(0.75, theme.accent + "1f");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 0.5; g.strokeStyle = "#ffffff"; g.lineWidth = 2; g.lineCap = "round";
  g.beginPath(); g.arc(x - rx * 0.25, y - ry * 0.2, rx * 0.34, Math.PI * 1.08, Math.PI * 1.55); g.stroke();
  g.restore();
}
function mapCrystal(g, rng, x, y, theme, big = false) {
  g.save();
  g.fillStyle = "rgba(0,0,0,0.35)";
  g.beginPath(); g.ellipse(x, y + 4, big ? 34 : 22, 7, 0, 0, Math.PI * 2); g.fill();
  const shards = big ? 5 : 3;
  for (let i = 0; i < shards; i++) {
    const dx = (i - (shards - 1) / 2) * (big ? 15 : 11) + (rng() - 0.5) * 6;
    const h = (big ? 52 : 34) * (0.65 + rng() * 0.6) * (i === Math.floor(shards / 2) ? 1.25 : 1);
    const w = big ? 11 : 8;
    g.fillStyle = theme.decorA;
    g.beginPath();
    g.moveTo(x + dx - w, y); g.lineTo(x + dx, y - h); g.lineTo(x + dx + w, y); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,0.55)";
    g.beginPath();
    g.moveTo(x + dx - w * 0.4, y); g.lineTo(x + dx, y - h); g.lineTo(x + dx + w * 0.25, y); g.closePath(); g.fill();
  }
  g.restore();
}
function mapBones(g, rng, x, y) {
  g.save();
  g.strokeStyle = "#d8d2c2"; g.lineWidth = 4; g.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const a = rng() * Math.PI, len = 20 + rng() * 16;
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len * 0.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    g.fillStyle = "#d8d2c2";
    g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x2, y2, 4, 0, Math.PI * 2); g.fill();
  }
  if (rng() < 0.6) { // 头骨
    g.fillStyle = "#e2dccb";
    g.beginPath(); g.arc(x + 16, y - 6, 9, 0, Math.PI * 2); g.fill();
    g.fillRect(x + 10, y, 12, 7);
    g.fillStyle = "#241a30";
    g.beginPath(); g.arc(x + 13, y - 7, 2.6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x + 20, y - 7, 2.6, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
function mapRubble(g, rng, x, y, theme) {
  g.save();
  for (let i = 0; i < 6; i++) {
    const rx = x + (rng() - 0.5) * 52, ry = y + (rng() - 0.5) * 20, s = 4 + rng() * 9;
    g.fillStyle = i % 2 ? theme.stone : theme.stoneDark;
    g.beginPath();
    g.moveTo(rx - s, ry); g.lineTo(rx - s * 0.3, ry - s * 0.8); g.lineTo(rx + s * 0.7, ry - s * 0.5); g.lineTo(rx + s, ry + s * 0.3);
    g.closePath(); g.fill();
    g.globalAlpha = 0.3; g.strokeStyle = theme.trim; g.lineWidth = 1.4; g.stroke(); g.globalAlpha = 1;
  }
  g.restore();
}
function mapTorchBase(g, x, y, theme, chapterIdx) {
  // 墙上火把/蜡烛/虚空火盆：底座静态，火焰光晕每帧动态闪烁
  g.save();
  g.fillStyle = "#2a1e16";
  g.fillRect(x - 3, y, 6, 20);
  g.fillStyle = "#57436f";
  g.beginPath(); g.moveTo(x - 9, y + 2); g.lineTo(x + 9, y + 2); g.lineTo(x + 5, y - 7); g.lineTo(x - 5, y - 7); g.closePath(); g.fill();
  g.fillStyle = theme.glow;
  g.beginPath(); g.ellipse(x, y - 12, 6, 10, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#fff3d6";
  g.beginPath(); g.ellipse(x, y - 10, 2.8, 5.5, 0, 0, Math.PI * 2); g.fill();
  g.restore();
  return { x, y: y - 12, color: theme.glow, chapterIdx };
}
function mapBanner(g, x, y, theme, chapterIdx, flip = false) {
  g.save();
  g.translate(x, y); if (flip) g.scale(1, -1);
  g.fillStyle = "#3a2c1c"; g.fillRect(-26, -3, 52, 5);
  g.fillStyle = theme.carpet;
  g.beginPath();
  g.moveTo(-20, 2); g.lineTo(20, 2); g.lineTo(20, 44); g.lineTo(0, 34); g.lineTo(-20, 44);
  g.closePath(); g.fill();
  g.strokeStyle = theme.trim; g.lineWidth = 2; g.stroke();
  g.fillStyle = theme.trim;
  g.font = "900 19px Courier New"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(chapterIdx === 0 ? "🌿" : chapterIdx === 1 ? "🔔" : "👁", 0, 20);
  g.restore();
}
function paintMapFloor(g, rng, theme, chapterIdx) {
  // 底色渐变（中心略亮、边缘压暗，突出战场）
  const grad = g.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 760);
  grad.addColorStop(0, theme.floorLight);
  grad.addColorStop(0.55, theme.floor);
  grad.addColorStop(1, theme.floorDeep);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  // 大面积有机色块（苔藓/雪尘/虚空雾），打破平色
  for (let i = 0; i < 26; i++) {
    const x = WALL + rng() * (W - WALL * 2), y = WALL + rng() * (H - WALL * 2);
    mapBlob(g, rng, x, y, 60 + rng() * 130, i % 3 ? theme.speckle : theme.floorDeep, 0.16 + rng() * 0.2);
  }
  // 小径 / 地毯：从左入口通向右门，并分叉到上/下门，引导动线
  g.save();
  g.lineCap = "round";
  const pathStroke = (pts, width, color, alpha) => {
    g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = width;
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); g.stroke();
    g.globalAlpha = 1;
  };
  const wob = () => (rng() - 0.5) * 46;
  if (chapterIdx === 0) {
    // 泥土小径
    pathStroke([[WALL, H / 2], [340, H / 2 + wob()], [640, H / 2 + wob()], [940, H / 2 + wob()], [W - WALL, H / 2]], 92, theme.path, 0.5);
    pathStroke([[640, H / 2], [640 + wob(), 330], [W / 2, WALL]], 62, theme.path, 0.38);
    pathStroke([[640, H / 2], [640 + wob(), 450], [W / 2, H - WALL]], 62, theme.path, 0.38);
    pathStroke([[WALL, H / 2], [340, H / 2 + wob()], [640, H / 2], [940, H / 2 + wob()], [W - WALL, H / 2]], 58, theme.pathEdge, 0.35);
  } else {
    // 地毯走廊（霜钟酒红 / 虚空紫红，金边）
    const carpet = (pts, width) => {
      pathStroke(pts, width + 14, theme.pathEdge, 0.85);
      pathStroke(pts, width, theme.carpet, 0.92);
      pathStroke(pts, width - 26, theme.path, 0.55);
    };
    carpet([[WALL, H / 2], [420, H / 2], [860, H / 2], [W - WALL, H / 2]], 84);
    carpet([[W / 2, H / 2], [W / 2, WALL]], 58);
    carpet([[W / 2, H / 2], [W / 2, H - WALL]], 58);
    // 地毯菱形纹
    g.fillStyle = theme.trim; g.globalAlpha = 0.5;
    for (let x = 190; x < W - 160; x += 92) {
      g.save(); g.translate(x, H / 2); g.rotate(Math.PI / 4); g.fillRect(-7, -7, 14, 14); g.restore();
    }
    g.globalAlpha = 1;
  }
  g.restore();
  // 不规则石板（随机散布，不成网格）
  for (const p of mapScatter(rng, chapterIdx === 0 ? 10 : 12, 40)) {
    mapSlab(g, rng, p.x - 34, p.y - 20, 48 + rng() * 52, 30 + rng() * 26, theme);
  }
  // 中央主题纹样（低对比，不抢战斗元素）
  g.save();
  if (chapterIdx === 1) {
    // 霜钟：地面齿轮钟面纹
    g.globalAlpha = 0.2; g.strokeStyle = theme.trim; g.lineWidth = 5;
    g.beginPath(); g.arc(W / 2, H / 2, 118, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 3;
    g.beginPath(); g.arc(W / 2, H / 2, 92, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.moveTo(W / 2 + Math.cos(a) * 92, H / 2 + Math.sin(a) * 92);
      g.lineTo(W / 2 + Math.cos(a) * 118, H / 2 + Math.sin(a) * 118);
      g.stroke();
    }
    g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(W / 2, H / 2 - 70); g.stroke();
    g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(W / 2 + 52, H / 2 + 30); g.stroke();
  } else if (chapterIdx === 2) {
    // 虚空王座：符文圈
    g.globalAlpha = 0.34; g.strokeStyle = theme.accent; g.lineWidth = 3;
    g.setLineDash([16, 10]);
    g.beginPath(); g.arc(W / 2, H / 2, 132, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 0.22;
    g.beginPath(); g.arc(W / 2, H / 2, 104, 0, Math.PI * 2); g.stroke();
    g.fillStyle = theme.trim; g.font = "900 17px Courier New"; g.textAlign = "center"; g.textBaseline = "middle";
    const runes = "✦☾♆✧☽✦♆☾✧☽✦♆";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.fillText(runes[i], W / 2 + Math.cos(a) * 118, H / 2 + Math.sin(a) * 118);
    }
  } else {
    // 影雾森林：年轮/树根圈
    g.globalAlpha = 0.18; g.strokeStyle = theme.decorB; g.lineWidth = 4;
    for (const r of [64, 92, 122]) {
      g.beginPath(); g.ellipse(W / 2, H / 2, r * 1.25, r * 0.78, 0.2, 0, Math.PI * 2); g.stroke();
    }
  }
  g.restore();
  // 裂纹（虚空章发光熔岩/虚空裂隙）
  for (const p of mapScatter(rng, chapterIdx === 2 ? 11 : 7, 30)) {
    mapCrack(g, rng, p.x, p.y, 60 + rng() * 90,
      chapterIdx === 2 ? "#ff8a5f" : "rgba(0,0,0,0.45)", chapterIdx === 2);
  }
  // 章节装饰散布
  if (chapterIdx === 0) {
    for (const p of mapScatter(rng, 16, 18)) mapGrassTuft(g, rng, p.x, p.y, theme);
    for (const p of mapScatter(rng, 5, 30)) mapMushrooms(g, rng, p.x, p.y);
    for (const p of mapScatter(rng, 3, 60)) mapPuddle(g, rng, p.x, p.y, theme);
    for (const p of mapScatter(rng, 4, 30)) mapRubble(g, rng, p.x, p.y, theme);
    for (const p of mapScatter(rng, 2, 40)) mapBones(g, rng, p.x, p.y);
    // 落叶
    g.save();
    for (let i = 0; i < 46; i++) {
      const x = WALL + 24 + rng() * (W - WALL * 2 - 48), y = WALL + 22 + rng() * (H - WALL * 2 - 44);
      g.globalAlpha = 0.35 + rng() * 0.4;
      g.fillStyle = ["#8a6f3a", "#6d7a3a", "#a05a3a"][i % 3];
      g.save(); g.translate(x, y); g.rotate(rng() * Math.PI);
      g.beginPath(); g.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
    g.restore();
  } else if (chapterIdx === 1) {
    // 雪堆（靠墙）、冰面、冰晶、碎石
    for (let i = 0; i < 14; i++) {
      const edge = i % 4;
      const x = edge === 2 ? WALL + 30 + rng() * 60 : edge === 3 ? W - WALL - 30 - rng() * 60 : WALL + 70 + rng() * (W - WALL * 2 - 140);
      const y = edge === 0 ? WALL + 26 + rng() * 44 : edge === 1 ? H - WALL - 26 - rng() * 44 : WALL + 60 + rng() * (H - WALL * 2 - 120);
      if (!mapDecorBlocked(x, y, 10)) mapBlob(g, rng, x, y, 32 + rng() * 44, "#d9ecf7", 0.08 + rng() * 0.1);
    }
    for (const p of mapScatter(rng, 4, 70)) mapPuddle(g, rng, p.x, p.y, theme);
    for (const p of mapScatter(rng, 6, 34)) mapCrystal(g, rng, p.x, p.y, theme);
    for (const p of mapScatter(rng, 4, 30)) mapRubble(g, rng, p.x, p.y, theme);
    // 雪点
    g.save(); g.fillStyle = "#ffffff";
    for (let i = 0; i < 60; i++) {
      g.globalAlpha = 0.1 + rng() * 0.3;
      g.beginPath();
      g.arc(WALL + rng() * (W - WALL * 2), WALL + rng() * (H - WALL * 2), 1.4 + rng() * 2.2, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  } else {
    for (const p of mapScatter(rng, 7, 34)) mapCrystal(g, rng, p.x, p.y, theme);
    for (const p of mapScatter(rng, 4, 30)) mapRubble(g, rng, p.x, p.y, theme);
    for (const p of mapScatter(rng, 3, 40)) mapBones(g, rng, p.x, p.y);
    // 星尘
    g.save();
    for (let i = 0; i < 80; i++) {
      g.globalAlpha = 0.15 + rng() * 0.5;
      g.fillStyle = i % 4 ? "#e8dcff" : theme.trim;
      const x = WALL + rng() * (W - WALL * 2), y = WALL + rng() * (H - WALL * 2), s = 1.2 + rng() * 2.4;
      g.beginPath();
      g.moveTo(x, y - s * 2); g.lineTo(x + s * 0.6, y); g.lineTo(x, y + s * 2); g.lineTo(x - s * 0.6, y);
      g.closePath(); g.fill();
    }
    g.restore();
  }
  // 细碎噪点（质感，避免平色）
  g.save();
  for (let i = 0; i < 420; i++) {
    g.globalAlpha = 0.05 + rng() * 0.12;
    g.fillStyle = rng() < 0.5 ? "#000000" : theme.trim;
    g.fillRect(WALL + rng() * (W - WALL * 2), WALL + rng() * (H - WALL * 2), 2.4, 2.4);
  }
  g.restore();
}
function paintMapWalls(g, rng, theme, chapterIdx) {
  const torches = [];
  // 墙体基底：外暗内亮的厚度感
  const wallSeg = (x, y, w, h, horiz) => {
    if (w <= 0 || h <= 0) return;
    const grad = horiz ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, theme.stoneDark);
    grad.addColorStop(0.55, theme.wall);
    grad.addColorStop(1, theme.wallLine);
    g.fillStyle = grad;
    g.fillRect(x, y, w, h);
  };
  wallSeg(0, 0, W / 2 - 56, WALL, true); wallSeg(W / 2 + 56, 0, W / 2 - 56, WALL, true);
  wallSeg(0, H - WALL, W / 2 - 56, WALL, true); wallSeg(W / 2 + 56, H - WALL, W / 2 - 56, WALL, true);
  wallSeg(0, 0, WALL, H / 2 - 56, false); wallSeg(0, H / 2 + 56, WALL, H / 2 - 56, false);
  wallSeg(W - WALL, 0, WALL, H / 2 - 56, false); wallSeg(W - WALL, H / 2 + 56, WALL, H / 2 - 56, false);
  // 不规则砖石：错缝、大小不一（不是均匀网格）
  g.save();
  g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 2;
  const brickRow = (x0, y0, len, horiz) => {
    let pos = 0;
    while (pos < len - 24) {
      const bw = 52 + rng() * 58;
      const bx = horiz ? x0 + pos : x0, by = horiz ? y0 : y0 + pos;
      const w = horiz ? Math.min(bw, len - pos) : WALL - 8;
      const h = horiz ? WALL - 8 : Math.min(bw, len - pos);
      g.globalAlpha = 0.16 + rng() * 0.22;
      g.fillStyle = rng() < 0.5 ? theme.stone : theme.floorDeep;
      g.fillRect(bx + 3, by + 4, w - 6, h - 8);
      g.globalAlpha = 1;
      g.strokeRect(bx + 3, by + 4, w - 6, h - 8);
      pos += bw;
    }
  };
  brickRow(0, 0, W / 2 - 56, true); brickRow(W / 2 + 56, 0, W / 2 - 56, true);
  brickRow(0, H - WALL, W / 2 - 56, true); brickRow(W / 2 + 56, H - WALL, W / 2 - 56, true);
  brickRow(0, 0, H / 2 - 56, false); brickRow(0, H / 2 + 56, H / 2 - 56, false);
  brickRow(W - WALL, 0, H / 2 - 56, false); brickRow(W - WALL, H / 2 + 56, H / 2 - 56, false);
  g.restore();
  // 墙面主题装饰：藤蔓 / 冰棱 / 虚空水晶簇 + 旗帜
  g.save();
  if (chapterIdx === 0) {
    g.strokeStyle = theme.decorA; g.lineWidth = 3; g.lineCap = "round";
    for (const vx of [150, 420, 860, 1130]) {
      let x = vx + (rng() - 0.5) * 30, y = 0;
      g.beginPath(); g.moveTo(x, y);
      while (y < WALL + 26 + rng() * 30) { y += 16; x += (rng() - 0.5) * 22; g.lineTo(x, y); }
      g.stroke();
      g.fillStyle = theme.decorA;
      for (let i = 0; i < 5; i++) {
        g.beginPath(); g.ellipse(vx + (rng() - 0.5) * 34, 14 + rng() * 52, 7, 4, rng() * 3, 0, Math.PI * 2); g.fill();
      }
    }
  } else if (chapterIdx === 1) {
    g.fillStyle = "rgba(191,230,255,0.85)";
    for (let x = 70; x < W - 60; x += 64 + rng() * 60) {
      if (Math.abs(x - W / 2) < 90) continue;
      const len = 16 + rng() * 26;
      g.beginPath(); g.moveTo(x - 6, 0); g.lineTo(x + 6, 0); g.lineTo(x, len); g.closePath(); g.fill();
      const len2 = 12 + rng() * 20;
      g.beginPath(); g.moveTo(x - 5, H); g.lineTo(x + 5, H); g.lineTo(x, H - len2); g.closePath(); g.fill();
    }
  } else {
    for (const cx of [120, 470, 810, 1160]) {
      if (Math.abs(cx - W / 2) < 120) continue;
      mapCrystal(g, rng, cx, WALL + 8, theme);
      mapCrystal(g, rng, cx + 40, H - WALL + 4, theme);
    }
  }
  g.restore();
  mapBanner(g, 300, 6, theme, chapterIdx);
  mapBanner(g, W - 300, 6, theme, chapterIdx);
  mapBanner(g, 300, H - 6, theme, chapterIdx, true);
  mapBanner(g, W - 300, H - 6, theme, chapterIdx, true);
  // 火把（避开门洞）：上下墙各 2、左右墙各 1
  torches.push(mapTorchBase(g, 190, WALL - 6, theme, chapterIdx));
  torches.push(mapTorchBase(g, W - 190, WALL - 6, theme, chapterIdx));
  torches.push(mapTorchBase(g, 190, H - WALL + 16, theme, chapterIdx));
  torches.push(mapTorchBase(g, W - 190, H - WALL + 16, theme, chapterIdx));
  torches.push(mapTorchBase(g, WALL - 4, 130, theme, chapterIdx));
  torches.push(mapTorchBase(g, W - WALL + 4, H - 130, theme, chapterIdx));
  // 内沿：主题色描边 + 墙脚阴影（厚度感）
  g.save();
  g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 10;
  g.strokeRect(WALL + 5, WALL + 5, W - WALL * 2 - 10, H - WALL * 2 - 10);
  g.strokeStyle = theme.accent; g.globalAlpha = 0.75; g.lineWidth = 3;
  g.strokeRect(WALL, WALL, W - WALL * 2, H - WALL * 2);
  g.globalAlpha = 0.35; g.strokeStyle = theme.trim; g.lineWidth = 1.6;
  g.strokeRect(WALL + 7, WALL + 7, W - WALL * 2 - 14, H - WALL * 2 - 14);
  g.restore();
  // 四角立柱（视觉锚点，不影响碰撞）
  for (const [cx, cy] of [[WALL / 2, WALL / 2], [W - WALL / 2, WALL / 2], [WALL / 2, H - WALL / 2], [W - WALL / 2, H - WALL / 2]]) {
    g.save();
    g.fillStyle = theme.stoneDark;
    g.beginPath(); g.arc(cx, cy, 30, 0, Math.PI * 2); g.fill();
    g.fillStyle = theme.stone;
    g.beginPath(); g.arc(cx, cy, 23, 0, Math.PI * 2); g.fill();
    g.strokeStyle = theme.trim; g.globalAlpha = 0.7; g.lineWidth = 2.5;
    g.beginPath(); g.arc(cx, cy, 23, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 1; g.fillStyle = theme.accent;
    g.beginPath(); g.arc(cx, cy, 6, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  return torches;
}
function paintMapObstacle(g, rng, o, theme, chapterIdx) {
  const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
  g.save();
  g.fillStyle = "rgba(0,0,0,0.42)";
  g.beginPath(); g.ellipse(cx, o.y + o.h + 4, o.w * 0.62, 11, 0, 0, Math.PI * 2); g.fill();
  if (chapterIdx === 0) {
    // 树桩：年轮顶面 + 树皮侧面 + 苔藓 + 根须
    g.fillStyle = "#4a3524";
    g.beginPath(); g.ellipse(cx, cy + 12, 31, 24, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#33241a"; g.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      g.beginPath(); g.moveTo(cx + i * 11, cy - 2); g.lineTo(cx + i * 12, cy + 30); g.stroke();
    }
    g.fillStyle = "#c8a878";
    g.beginPath(); g.ellipse(cx, cy - 8, 31, 19, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#8a6f4d"; g.lineWidth = 2.4;
    for (const r of [8, 15, 22]) {
      g.beginPath(); g.ellipse(cx, cy - 8, r * 1.35, r * 0.82, 0, 0, Math.PI * 2); g.stroke();
    }
    g.strokeStyle = "#5d4630"; g.lineWidth = 5; g.lineCap = "round";
    for (const a of [0.4, 1.5, 2.7, 4.2, 5.4]) {
      g.beginPath(); g.moveTo(cx + Math.cos(a) * 22, cy + 16);
      g.quadraticCurveTo(cx + Math.cos(a) * 38, cy + 24, cx + Math.cos(a) * 46, cy + 30); g.stroke();
    }
    mapGrassTuft(g, rng, cx - 26, cy + 26, theme);
    mapMushrooms(g, rng, cx + 28, cy + 24);
  } else if (chapterIdx === 1) {
    // 冰柱簇：底座雪堆 + 大小冰晶
    mapBlob(g, rng, cx, cy + 20, 44, "#d9ecf7", 0.5);
    mapCrystal(g, rng, cx, cy + 26, theme, true);
    g.globalAlpha = 0.8; g.strokeStyle = "#ffffff"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx - 20, cy + 22); g.lineTo(cx + 4, cy - 30); g.stroke();
    g.globalAlpha = 1;
  } else {
    // 黑曜石碑：尖顶石碑 + 发光符文
    g.fillStyle = "#241636";
    g.beginPath();
    g.moveTo(cx - 27, cy + 30); g.lineTo(cx - 20, cy - 26); g.lineTo(cx, cy - 44);
    g.lineTo(cx + 20, cy - 26); g.lineTo(cx + 27, cy + 30); g.closePath(); g.fill();
    g.strokeStyle = theme.wallLine; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = "rgba(255,255,255,0.14)";
    g.beginPath();
    g.moveTo(cx - 20, cy - 26); g.lineTo(cx, cy - 44); g.lineTo(cx, cy + 30); g.lineTo(cx - 27, cy + 30);
    g.closePath(); g.fill();
    g.save();
    g.shadowColor = theme.accent; g.shadowBlur = 12;
    g.fillStyle = theme.accent; g.font = "900 24px Courier New";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("✦", cx, cy - 12);
    g.font = "900 15px Courier New";
    g.fillText("☾", cx, cy + 14);
    g.restore();
    mapCrystal(g, rng, cx - 34, cy + 30, theme);
    mapCrystal(g, rng, cx + 36, cy + 30, theme);
  }
  g.restore();
}
function buildMapArt() {
  const chapterIdx = chapterIndexForRoom();
  const theme = CHAPTERS[chapterIdx];
  const key = [chapterIdx, state.room, state.currentRoom.type,
    state.obstacles.map(o => `${o.x},${o.y}`).join(";")].join("|");
  if (mapArtCache.key === key && mapArtCache.canvas) return mapArtCache;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const rng = mapSeededRng(mapHash(`dungeon-map-${key}`));
  paintMapFloor(g, rng, theme, chapterIdx);
  for (const o of state.obstacles) paintMapObstacle(g, rng, o, theme, chapterIdx);
  const torches = paintMapWalls(g, rng, theme, chapterIdx);
  mapArtCache.key = key;
  mapArtCache.canvas = c;
  mapArtCache.torches = torches;
  return mapArtCache;
}
function drawMapVignette(theme) {
  if (mapArtCache.vignetteKey !== theme.name || !mapArtCache.vignette) {
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.62);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.78, "rgba(0,0,0,0.12)");
    grad.addColorStop(1, "rgba(0,0,0,0.42)");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    mapArtCache.vignette = c;
    mapArtCache.vignetteKey = theme.name;
  }
  ctx.drawImage(mapArtCache.vignette, 0, 0);
}
function drawTorchGlow(torches) {
  // 火焰光晕每帧闪烁（6 个径向渐变，开销可忽略）
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  torches.forEach((t, i) => {
    const flicker = 0.82 + Math.sin(now() / 130 + i * 1.7) * 0.1 + Math.sin(now() / 47 + i * 3.1) * 0.08;
    const r = 118 * flicker;
    const grad = ctx.createRadialGradient(t.x, t.y, 4, t.x, t.y, r);
    grad.addColorStop(0, t.color + "3d");
    grad.addColorStop(0.5, t.color + "17");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(t.x, t.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,243,214,0.9)";
    ctx.beginPath(); ctx.ellipse(t.x, t.y - 2 * flicker, 3.4, 6.5 * flicker, 0, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

function drawRoom() {
  const theme = chapterForRoom();
  const art = buildMapArt();
  ctx.drawImage(art.canvas, 0, 0);
  drawTorchGlow(art.torches);
  // 宝藏箱 / 事件祭坛
  if (state.currentRoom.type === "treasure" && state.inRun) {
    ctx.save();
    ctx.font = "54px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.shadowColor = "#f3c969"; ctx.shadowBlur = 22;
    ctx.fillText("🧰", W / 2, H / 2 - 66);
    ctx.restore();
  }
  if (state.currentRoom.type === "event" && state.inRun && state.eventRoom) drawEventScene();
  drawWallsAndDoors();
  drawMapVignette(theme);
  drawSpawnWarnings();
}

function drawEventScene() {
  const ev = state.eventRoom;
  const def = ev.def;
  const pulse = 0.65 + Math.sin(now() / 260) * 0.35;
  // 机关：影刺陷阱 + 影灯开关（启动前也可见场景布置）
  for (const trap of ev.traps || []) {
    const active = ev.phase === "puzzle" && Math.sin(now() / 850 + trap.phase) > 0.25;
    ctx.save();
    ctx.globalAlpha = active ? 0.5 : 0.22;
    ctx.fillStyle = active ? "#e5484d" : "#57436f";
    ctx.beginPath(); ctx.arc(trap.x, trap.y, trap.r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = active ? "#ff8fa3" : "#8a76a8"; ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = active ? "#fff" : "#cbb8e8";
    ctx.font = "900 20px Courier New"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(active ? "▲▲" : "· ·", trap.x, trap.y);
    ctx.restore();
  }
  for (const sw of ev.switches || []) {
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath(); ctx.ellipse(sw.x, sw.y + 20, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3a2f4d"; ctx.fillRect(sw.x - 5, sw.y - 6, 10, 26);
    ctx.shadowColor = sw.lit ? "#9bd06a" : "#57436f"; ctx.shadowBlur = sw.lit ? 26 : 8;
    ctx.font = "34px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(sw.lit ? "🏮" : "🕯️", sw.x, sw.y - 18);
    ctx.restore();
  }
  // 事件物件 / NPC：基座 + 光圈 + 图标 + 名字牌
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.42)";
  ctx.beginPath(); ctx.ellipse(ev.x, ev.y + 46, 74, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2c2440";
  ctx.beginPath(); ctx.ellipse(ev.x, ev.y + 38, 68, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = def.color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(ev.x, ev.y + 38, 68, 20, 0, 0, Math.PI * 2); ctx.stroke();
  const glow = ctx.createRadialGradient(ev.x, ev.y, 6, ev.x, ev.y, 92);
  glow.addColorStop(0, `${def.color}55`); glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(ev.x, ev.y, 92, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = def.color; ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]); ctx.lineDashOffset = -now() / 40;
  ctx.globalAlpha = 0.55 + pulse * 0.45;
  ctx.beginPath(); ctx.arc(ev.x, ev.y + 6, 62, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]); ctx.globalAlpha = 1;
  const bob = Math.sin(now() / 380) * 4;
  ctx.font = "62px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.shadowColor = def.color; ctx.shadowBlur = 24 * pulse;
  ctx.fillText(def.icon, ev.x, ev.y - 8 + bob);
  ctx.shadowBlur = 0;
  const label = `${def.icon} ${def.name} · ${def.kind}`;
  ctx.font = "900 18px Courier New";
  const tw = ctx.measureText(label).width + 24;
  ctx.fillStyle = "rgba(7,5,12,0.9)";
  ctx.fillRect(ev.x - tw / 2, ev.y - 92, tw, 32);
  ctx.strokeStyle = def.color; ctx.lineWidth = 2;
  ctx.strokeRect(ev.x - tw / 2, ev.y - 92, tw, 32);
  ctx.fillStyle = "#ffe7a8";
  ctx.fillText(label, ev.x, ev.y - 75);
  if (!ev.resolved && nearEventObject()) {
    ctx.font = "900 16px Courier New"; ctx.fillStyle = "#fff";
    const hint = document.body.classList.contains("touch-ui") ? "点「互」互动" : "按 G 互动";
    ctx.fillText(hint, ev.x, ev.y + 78);
  }
  ctx.restore();
  // 限时挑战倒计时条
  const ch = ev.challenge;
  if (ev.phase === "challenge" && ch?.deadline) {
    const remain = clamp((ch.deadline - now()) / (ch.timeLimit || 45000), 0, 1);
    ctx.save();
    ctx.fillStyle = "rgba(7,5,12,0.85)"; ctx.fillRect(W / 2 - 190, 66, 380, 30);
    ctx.strokeStyle = "#8fd7ff"; ctx.lineWidth = 2; ctx.strokeRect(W / 2 - 190, 66, 380, 30);
    ctx.fillStyle = remain < 0.25 ? "#ff4f6d" : "#8fd7ff";
    ctx.fillRect(W / 2 - 186, 70, 372 * remain, 22);
    ctx.fillStyle = "#fff"; ctx.font = "900 16px Courier New";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(`⏳ 限时试炼 ${Math.max(0, Math.ceil((ch.deadline - now()) / 1000))}s`, W / 2, 82);
    ctx.restore();
  }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
}

function drawWallsAndDoors() {
  // 墙体已在地图静态层绘制，这里只画动态的门（锁定/开启/标签）
  const doors = state.doors.length ? state.doors : DOOR_SIDES.map(side => ({ side, room: null, open: false, ...doorRect(side) }));
  drawDoor({ side: "left", x: 0, y: H / 2 - 56, w: WALL, h: 112, open: false, room: null });
  for (const door of doors) drawDoor(door);
}

function drawDoor(door) {
  const { x, y, w, h } = door;
  const cx = x + w / 2, cy = y + h / 2;
  const theme = chapterForRoom();
  const vertical = door.side === "left" || door.side === "right";
  ctx.save();
  // 门框柱（与墙体同风格：石柱 + 主题色顶饰）
  const post = (px, py) => {
    ctx.fillStyle = theme.stoneDark;
    ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = theme.stone;
    ctx.beginPath(); ctx.arc(px, py, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = theme.trim; ctx.globalAlpha = 0.8; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(px, py, 9.5, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = theme.accent;
    ctx.beginPath(); ctx.arc(px, py, 3.4, 0, Math.PI * 2); ctx.fill();
  };
  if (door.open && door.room) {
    const color = door.room.color || "#f3c969";
    const pulse = 0.65 + Math.sin(now() / 220) * 0.35;
    // 门洞深处 + 光幕
    const grad = vertical ? ctx.createLinearGradient(x, 0, x + w, 0) : ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, "#060a08");
    grad.addColorStop(0.55, `${color}40`);
    grad.addColorStop(1, "#060a08");
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    ctx.shadowColor = color; ctx.shadowBlur = 26 * pulse;
    ctx.strokeStyle = color; ctx.lineWidth = 4;
    ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
    ctx.shadowBlur = 0;
    // 光幕竖纹
    ctx.strokeStyle = `${color}55`; ctx.lineWidth = 2;
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath();
      if (vertical) { ctx.moveTo(x + 6, y + (h / 5) * i); ctx.lineTo(x + w - 6, y + (h / 5) * i); }
      else { ctx.moveTo(x + (w / 5) * i, y + 6); ctx.lineTo(x + (w / 5) * i, y + h - 6); }
      ctx.stroke();
    }
    // 图标 + 名称标签（画在门内侧）
    const label = `${door.room.icon} ${door.room.name}`;
    ctx.font = "900 17px Courier New";
    const tw = ctx.measureText(label).width + 20;
    let lx = cx, ly = cy;
    if (door.side === "top") ly = y + h + 64;
    if (door.side === "bottom") ly = y - 72;
    if (door.side === "right") lx = x - tw / 2 - 16;
    ctx.fillStyle = "rgba(7,5,12,0.88)";
    ctx.fillRect(lx - tw / 2, ly - 15, tw, 30);
    ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.strokeRect(lx - tw / 2, ly - 15, tw, 30);
    ctx.fillStyle = color;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label, lx, ly + 1);
    // 指向门外的箭头
    const bob = Math.sin(now() / 200) * 5;
    ctx.fillStyle = color;
    ctx.font = "900 24px Courier New";
    if (door.side === "top") ctx.fillText("▲", cx, y + h + 34 + bob);
    if (door.side === "bottom") ctx.fillText("▼", cx, y - 34 - bob);
    if (door.side === "right") ctx.fillText("▶", cx - bob, cy);
  } else {
    // 锁定：木板门（竖纹木板 + 铁箍）+ 红色栅栏 + 锁
    ctx.fillStyle = "#3d2b1c";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 2;
    const planks = 5;
    for (let i = 1; i < planks; i++) {
      ctx.beginPath();
      if (vertical) { ctx.moveTo(x + 3, y + (h / planks) * i); ctx.lineTo(x + w - 3, y + (h / planks) * i); }
      else { ctx.moveTo(x + (w / planks) * i, y + 3); ctx.lineTo(x + (w / planks) * i, y + h - 3); }
      ctx.stroke();
    }
    // 木纹高光
    ctx.strokeStyle = "rgba(232,200,160,0.25)"; ctx.lineWidth = 1.6;
    for (let i = 0; i < planks; i++) {
      ctx.beginPath();
      if (vertical) { const py = y + (h / planks) * (i + 0.5); ctx.moveTo(x + 6, py); ctx.lineTo(x + w - 8, py + 2); }
      else { const px = x + (w / planks) * (i + 0.5); ctx.moveTo(px, y + 6); ctx.lineTo(px + 2, y + h - 8); }
      ctx.stroke();
    }
    // 铁箍
    ctx.fillStyle = "#4a4458";
    if (vertical) { ctx.fillRect(x + 2, y + h * 0.18, w - 4, 7); ctx.fillRect(x + 2, y + h * 0.76, w - 4, 7); }
    else { ctx.fillRect(x + w * 0.18, y + 2, 7, h - 4); ctx.fillRect(x + w * 0.76, y + 2, 7, h - 4); }
    ctx.strokeStyle = theme.wallLine; ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    // 红色栅栏
    ctx.strokeStyle = "#e5484d"; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      if (vertical) { ctx.moveTo(x + 4, y + (h / 4) * i); ctx.lineTo(x + w - 4, y + (h / 4) * i); }
      else { ctx.moveTo(x + (w / 4) * i, y + 4); ctx.lineTo(x + (w / 4) * i, y + h - 4); }
      ctx.stroke();
    }
    ctx.font = "20px serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("🔒", cx, cy);
  }
  if (vertical) { post(cx, y + 2); post(cx, y + h - 2); }
  else { post(x + 2, cy); post(x + w - 2, cy); }
  ctx.restore();
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
}

function drawSpawnWarnings() {
  for (const warn of state.spawnWarnings) {
    const spec = ENEMY_TYPES[warn.kind] || ENEMY_TYPES.chaser;
    const t = clamp(warn.age / warn.delay, 0, 1);
    ctx.save();
    ctx.strokeStyle = warn.elite ? "#ffb14a" : spec.color;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(warn.x, warn.y, 30 - t * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.35 + t * 0.55;
    ctx.fillStyle = warn.elite ? "#ffb14a" : spec.color;
    ctx.beginPath();
    ctx.arc(warn.x, warn.y, 16 * t + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = "17px serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(spec.icon, warn.x, warn.y - 34);
    ctx.restore();
  }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
}

function drawPlayer() {
  const p = state.player;
  const moving = state.keys.size > 0 || state.joy.magnitude > 0.12;
  const walkPhase = p.frame / 135;
  const step = moving ? (Math.floor(walkPhase) % 2 ? 1 : -1) : 1;
  const bob = moving ? Math.abs(Math.sin(walkPhase * Math.PI)) * -3.5 : Math.sin(p.frame / 420) * 1.4;
  const facing = (p.dirX || 1) < 0 ? -1 : 1;
  const attackAge = now() - (p.lastAttack || 0);
  const lunge = attackAge < 200 ? Math.sin(clamp(attackAge / 200, 0, 1) * Math.PI) * 5 : 0;
  const x = p.x + (p.dirX || 0) * lunge;
  const y = p.y + bob;

  const glow = ctx.createRadialGradient(x, y, 4, x, y, 38);
  glow.addColorStop(0, `${p.hero.color}66`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 38, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 27, 21, 6, 0, 0, Math.PI * 2); ctx.fill();

  if (isDefending()) {
    ctx.strokeStyle = "#fff0a8"; ctx.lineWidth = 4;
    ctx.setLineDash([9, 6]); ctx.lineDashOffset = -now() / 28;
    ctx.beginPath(); ctx.arc(x, p.y, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  const hurt = now() < state.hurtFlashUntil;
  const blink = p.invuln > 0 && state.running && Math.floor(now() / 110) % 2 === 0;
  const squash = attackAge < 200 ? 1 + Math.sin(clamp(attackAge / 200, 0, 1) * Math.PI) * 0.05 : 1;
  // 本体精灵（视觉约 72px，碰撞半径仍为 p.r=14，身体核心与碰撞圈大致重合）
  const size = 94;
  artDraw(heroSprite(p.hero, step), x, y - 10, size * squash, size / squash, facing, hurt, blink ? 0.72 : 1);
  if (hurt) artDraw(heroSprite(p.hero, step), x, y - 10, size, size, facing, false, 0.45);
}

function drawHeroIdentity(hero) {
  const color = hero.color;
  ctx.save();
  ctx.lineWidth = 2;

  if (hero.id === "knight") {
    const helm = ctx.createLinearGradient(0, -38, 0, -17);
    helm.addColorStop(0, "#dbeafe");
    helm.addColorStop(1, "#335e8f");
    ctx.fillStyle = helm;
    ctx.beginPath();
    ctx.moveTo(-11, -25);
    ctx.quadraticCurveTo(-7, -39, 0, -42);
    ctx.quadraticCurveTo(9, -37, 11, -25);
    ctx.lineTo(8, -18);
    ctx.lineTo(-8, -18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#eef7ff";
    ctx.stroke();
    ctx.fillStyle = "#f3c969";
    ctx.fillRect(-2, -45, 4, 12);
    ctx.fillRect(-8, -39, 16, 4);
    ctx.strokeStyle = "#dbeafe";
    ctx.beginPath();
    ctx.moveTo(-20, 7);
    ctx.lineTo(-32, 17);
    ctx.lineTo(-24, 24);
    ctx.stroke();
  }

  if (hero.id === "archer") {
    ctx.fillStyle = "#25452b";
    ctx.beginPath();
    ctx.moveTo(-12, -27);
    ctx.quadraticCurveTo(0, -46, 13, -27);
    ctx.lineTo(8, -18);
    ctx.quadraticCurveTo(0, -23, -8, -18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#6fd68a";
    ctx.stroke();
    ctx.fillStyle = "#5b3b2a";
    ctx.fillRect(-22, -10, 7, 30);
    ctx.strokeStyle = "#e9d494";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-20 + i, -18);
      ctx.lineTo(-17 + i, 11);
      ctx.stroke();
    }
    ctx.fillStyle = "#6fd68a";
    ctx.beginPath();
    ctx.moveTo(0, -35);
    ctx.lineTo(5, -43);
    ctx.lineTo(8, -33);
    ctx.closePath();
    ctx.fill();
  }

  if (hero.id === "mage") {
    const hat = ctx.createLinearGradient(0, -58, 0, -22);
    hat.addColorStop(0, "#f4d7ff");
    hat.addColorStop(0.35, "#b878ff");
    hat.addColorStop(1, "#35184f");
    ctx.fillStyle = hat;
    ctx.beginPath();
    ctx.moveTo(-15, -25);
    ctx.quadraticCurveTo(-6, -52, 8, -59);
    ctx.quadraticCurveTo(5, -42, 18, -27);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f4d7ff";
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(1, -40, 2.4, 0, Math.PI * 2);
    ctx.arc(8, -32, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#b878ff";
    ctx.beginPath();
    ctx.arc(-18, 0, 8, 0, Math.PI * 2);
    ctx.arc(18, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (hero.id === "rogue") {
    ctx.fillStyle = "#1a1024";
    ctx.beginPath();
    ctx.moveTo(-12, -28);
    ctx.quadraticCurveTo(0, -39, 12, -28);
    ctx.lineTo(9, -18);
    ctx.lineTo(-9, -18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f08ac1";
    ctx.fillRect(-9, -26, 18, 4);
    ctx.fillStyle = "rgba(240,138,193,0.42)";
    ctx.beginPath();
    ctx.moveTo(-13, -10);
    ctx.lineTo(-35, -18);
    ctx.lineTo(-25, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#dbeafe";
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(38, -8);
    ctx.lineTo(25, 7);
    ctx.closePath();
    ctx.fill();
  }

  if (hero.id === "guardian") {
    ctx.fillStyle = "#4d3a21";
    ctx.beginPath();
    ctx.roundRect?.(-15, -35, 30, 22, 8);
    if (!ctx.roundRect) ctx.rect(-15, -35, 30, 22);
    ctx.fill();
    ctx.strokeStyle = "#f3c969";
    ctx.stroke();
    ctx.fillStyle = "#f3c969";
    ctx.fillRect(-4, -40, 8, 8);
    ctx.fillRect(-18, -6, 36, 10);
    ctx.fillStyle = "rgba(255,240,168,0.35)";
    ctx.beginPath();
    ctx.ellipse(25, 4, 13, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (hero.id === "alchemist") {
    ctx.fillStyle = "#402416";
    ctx.fillRect(-11, -35, 22, 8);
    ctx.fillStyle = "#dbeafe";
    ctx.beginPath();
    ctx.arc(-6, -27, 5, 0, Math.PI * 2);
    ctx.arc(6, -27, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ff9a5f";
    ctx.stroke();
    ctx.fillStyle = "#6fd68a";
    ctx.fillRect(-24, -7, 6, 18);
    ctx.fillStyle = "#b878ff";
    ctx.fillRect(-18, -3, 5, 14);
    ctx.strokeStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(15, 9);
    ctx.quadraticCurveTo(26, 2, 19, -8);
    ctx.stroke();
  }

  if (hero.id === "gunner") {
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.ellipse(0, -30, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8fd7ff";
    ctx.fillRect(-10, -32, 20, 5);
    ctx.fillStyle = "#1f6f95";
    ctx.fillRect(13, -6, 28, 5);
    ctx.fillRect(13, 2, 28, 5);
    ctx.fillRect(13, 10, 28, 5);
    ctx.fillStyle = "#dbeafe";
    ctx.fillRect(38, -7, 6, 23);
    ctx.strokeStyle = "#8fd7ff";
    ctx.beginPath();
    ctx.arc(-18, -5, 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (hero.id === "warlock") {
    ctx.fillStyle = "#2a0816";
    [-1, 1].forEach(side => {
      ctx.beginPath();
      ctx.moveTo(side * 7, -31);
      ctx.quadraticCurveTo(side * 19, -49, side * 13, -22);
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillStyle = "#d96a8a";
    ctx.beginPath();
    ctx.arc(0, -10, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d96a8a";
    ctx.beginPath();
    ctx.arc(0, -10, 13, 0.2, Math.PI * 1.6);
    ctx.stroke();
    ctx.fillStyle = "rgba(217,106,138,0.25)";
    ctx.beginPath();
    ctx.moveTo(-17, -4);
    ctx.lineTo(-31, 16);
    ctx.lineTo(-8, 12);
    ctx.closePath();
    ctx.fill();
  }

  if (hero.id === "engineer") {
    ctx.fillStyle = "#f3c969";
    ctx.beginPath();
    ctx.moveTo(-13, -29);
    ctx.quadraticCurveTo(0, -43, 13, -29);
    ctx.lineTo(12, -22);
    ctx.lineTo(-12, -22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#333";
    ctx.fillRect(-15, -25, 30, 4);
    ctx.strokeStyle = "#9bd06a";
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(-21 + Math.cos(a) * 5, 3 + Math.sin(a) * 5);
      ctx.lineTo(-21 + Math.cos(a) * 9, 3 + Math.sin(a) * 9);
      ctx.stroke();
    }
    ctx.fillStyle = "#9bd06a";
    ctx.fillRect(16, 4, 14, 12);
    ctx.fillStyle = "#dfff8a";
    ctx.fillRect(20, 8, 6, 4);
  }

  if (hero.id === "sister") {
    ctx.fillStyle = "#f8f2dc";
    ctx.beginPath();
    ctx.moveTo(-13, -30);
    ctx.quadraticCurveTo(0, -44, 13, -30);
    ctx.quadraticCurveTo(16, -17, 0, -13);
    ctx.quadraticCurveTo(-16, -17, -13, -30);
    ctx.fill();
    ctx.strokeStyle = "#fff0a8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -47, 15, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#fff0a8";
    ctx.fillRect(-3, -12, 6, 18);
    ctx.fillRect(-9, -6, 18, 5);
    ctx.strokeStyle = "#fff0a8";
    ctx.beginPath();
    ctx.arc(20, 3, 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawHeroBackLayer(attack, color) {
  const capeGrad = ctx.createLinearGradient(-18, -18, 16, 28);
  capeGrad.addColorStop(0, `${color}aa`);
  capeGrad.addColorStop(0.55, "rgba(32,18,50,0.88)");
  capeGrad.addColorStop(1, "rgba(7,5,12,0.95)");
  ctx.fillStyle = capeGrad;
  ctx.beginPath();
  ctx.moveTo(-11, -16);
  ctx.bezierCurveTo(-31, -2, -29, 24, -10, 34);
  ctx.bezierCurveTo(-18, 18, -12, 0, 0, -12);
  ctx.bezierCurveTo(13, 0, 19, 18, 11, 34);
  ctx.bezierCurveTo(29, 22, 31, -2, 11, -16);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = `${color}99`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-19, 2);
  ctx.quadraticCurveTo(-8, 10, -14, 29);
  ctx.moveTo(19, 2);
  ctx.quadraticCurveTo(8, 10, 14, 29);
  ctx.stroke();

  if (attack === "dash" || attack === "leech") {
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.beginPath();
    ctx.moveTo(-24, -5);
    ctx.lineTo(-40, 4);
    ctx.lineTo(-24, 11);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHeroArmorLayer(attack, color) {
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(-14, -10);
  ctx.lineTo(-24, -3);
  ctx.lineTo(-16, 4);
  ctx.lineTo(-6, -4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, -10);
  ctx.lineTo(24, -3);
  ctx.lineTo(16, 4);
  ctx.lineTo(6, -4);
  ctx.closePath();
  ctx.fill();

  const chest = ctx.createLinearGradient(0, -10, 0, 18);
  chest.addColorStop(0, "rgba(255,255,255,0.34)");
  chest.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = chest;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(11, -4);
  ctx.lineTo(8, 14);
  ctx.lineTo(0, 19);
  ctx.lineTo(-8, 14);
  ctx.lineTo(-11, -4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = `${color}dd`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(0, 17);
  ctx.moveTo(-8, 2);
  ctx.lineTo(8, 2);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  if (attack === "arrow") {
    ctx.moveTo(0, -2);
    ctx.lineTo(5, 5);
    ctx.lineTo(0, 12);
    ctx.lineTo(-5, 5);
  } else if (attack === "ring") {
    ctx.arc(0, 5, 6, 0, Math.PI * 2);
  } else {
    ctx.moveTo(0, -1);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 14);
    ctx.lineTo(-6, 7);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeroFrontDetails(attack, color) {
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-7, -19);
  ctx.quadraticCurveTo(0, -15, 7, -19);
  ctx.stroke();

  ctx.fillStyle = `${color}66`;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-13 + i * 13, 22 + Math.sin(now() / 180 + i) * 2, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (attack === "spread" || attack === "mine") {
    ctx.strokeStyle = "#8fd7ff";
    ctx.beginPath();
    ctx.arc(-18, -7, 5, 0, Math.PI * 2);
    ctx.arc(18, -7, 5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawHeroCostume(attack, color) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  if (attack === "arc") {
    ctx.beginPath();
    ctx.moveTo(10, -6);
    ctx.quadraticCurveTo(28, -18, 32, -2);
    ctx.stroke();
    ctx.fillStyle = "#dbeafe";
    ctx.beginPath();
    ctx.moveTo(30, -3);
    ctx.lineTo(39, -8);
    ctx.lineTo(34, 3);
    ctx.closePath();
    ctx.fill();
  }
  if (attack === "arrow") {
    ctx.beginPath();
    ctx.ellipse(12, -2, 7, 18, 0.15, -1.2, 1.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(15, -5);
    ctx.lineTo(34, -5);
    ctx.stroke();
  }
  if (attack === "orb") {
    ctx.beginPath();
    ctx.arc(18, -8, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(18, -8, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (attack === "dash") {
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(-15, -4);
    ctx.lineTo(-30, -12);
    ctx.lineTo(-23, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.lineTo(34, -10);
    ctx.lineTo(24, 4);
    ctx.closePath();
    ctx.fill();
  }
  if (attack === "bash") {
    ctx.beginPath();
    ctx.ellipse(20, 1, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff0a8";
    ctx.beginPath();
    ctx.arc(20, 1, 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (attack === "bomb") {
    ctx.fillStyle = "#ff9a5f";
    ctx.beginPath();
    ctx.arc(20, -2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(25, -8);
    ctx.quadraticCurveTo(31, -16, 36, -10);
    ctx.stroke();
  }
  if (attack === "spread") {
    ctx.strokeStyle = "#8fd7ff";
    for (const y of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(12, y);
      ctx.lineTo(34, y - 2);
      ctx.stroke();
    }
  }
  if (attack === "leech") {
    ctx.fillStyle = "#d96a8a";
    ctx.beginPath();
    ctx.arc(19, -4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a0816";
    ctx.beginPath();
    ctx.arc(17, -5, 2, 0, Math.PI * 2);
    ctx.arc(22, -5, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (attack === "mine") {
    ctx.fillStyle = "#9bd06a";
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.lineTo(28, -2);
    ctx.lineTo(24, 12);
    ctx.lineTo(10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#dfff8a";
    ctx.beginPath();
    ctx.arc(19, 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (attack === "ring") {
    ctx.strokeStyle = "#fff0a8";
    ctx.beginPath();
    ctx.arc(0, 0, 18, -0.3, Math.PI * 1.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0.5, Math.PI * 1.8);
    ctx.stroke();
  }
}

function drawEnemies() {
  // 攻击预警线（射手/散射/冲锋）先画在敌人下层
  const p = state.player;
  for (const enemy of state.enemies) {
    if (!p) continue;
    if (enemy.boss && (enemy.pendingBossAttack || now() < (enemy.phaseTransitionUntil || 0))) {
      // Boss 大招/阶段预警：红圈收缩 + 锁定方向线 + 文字，明确告诉玩家往哪躲
      ctx.save();
      const pending = enemy.pendingBossAttack;
      const remain = pending ? Math.max(0, pending.at - now()) : Math.max(0, enemy.phaseTransitionUntil - now());
      const total = pending?.kind === "special" ? 850 : 650;
      const t = clamp(1 - remain / total, 0, 1);
      ctx.strokeStyle = "rgba(255,79,109,0.9)";
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath(); ctx.arc(enemy.x, enemy.y, enemy.r + 58 - t * 34, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      if (pending) {
        ctx.strokeStyle = "rgba(255,95,210,0.45)";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(enemy.x, enemy.y);
        ctx.lineTo(enemy.x + pending.toP.x * 360, enemy.y + pending.toP.y * 360);
        ctx.stroke();
      }
      ctx.font = "900 19px Courier New";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#000";
      const label = pending ? (pending.kind === "special" ? "⚠ 大招预警" : "⚠ 弹幕预警") : "⚠ 二阶段";
      ctx.fillText(label, enemy.x + 2, enemy.y + enemy.r + 38);
      ctx.fillStyle = "#ff8fa3";
      ctx.fillText(label, enemy.x, enemy.y + enemy.r + 36);
      ctx.restore();
      continue;
    }
    if (enemy.boss) continue;
    if (enemy.kind === "charger" && enemy.aiMode === "windup") {
      ctx.save();
      ctx.strokeStyle = "rgba(255,209,102,0.75)";
      ctx.lineWidth = enemy.r * 1.5;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(enemy.x + enemy.dashX * 300, enemy.y + enemy.dashY * 300);
      ctx.stroke();
      ctx.restore();
    } else if ((enemy.kind === "shooter" || enemy.kind === "scatter") && enemy.telegraph > 0) {
      ctx.save();
      ctx.strokeStyle = enemy.kind === "shooter" ? "rgba(255,95,210,0.5)" : "rgba(255,177,74,0.5)";
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 8]);
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
    } else if (enemy.kind === "summoner" && enemy.telegraph > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(155,208,106,0.8)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.r + 14 + Math.sin(now() / 90) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (enemy.kind === "bomber" && enemy.aiMode === "fuse") {
      // 自爆预警：爆炸半径圈收缩闪烁，明确告诉玩家跑开或抢杀拆弹
      ctx.save();
      const ft = clamp(1 - enemy.aiTimer / 720, 0, 1);
      ctx.globalAlpha = 0.16 + ft * 0.22;
      ctx.fillStyle = "#ff7a3d";
      ctx.beginPath(); ctx.arc(enemy.x, enemy.y, 96, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = Math.floor(now() / 90) % 2 ? "#ffffff" : "#ff7a3d";
      ctx.lineWidth = 4; ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.arc(enemy.x, enemy.y, 96 * (0.55 + ft * 0.45), 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "900 17px Courier New"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffd9b0"; ctx.fillText("🧨 要爆了！", enemy.x, enemy.y - enemy.r - 34);
      ctx.restore();
    } else if (enemy.kind === "assassin" && enemy.aiMode === "windup") {
      ctx.save();
      ctx.strokeStyle = "rgba(154,123,255,0.8)";
      ctx.lineWidth = enemy.r * 1.3;
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(enemy.x + enemy.dashX * 280, enemy.y + enemy.dashY * 280);
      ctx.stroke();
      ctx.restore();
    } else if (enemy.kind === "healer" && enemy.telegraph > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(127,232,176,0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.r + 13 + Math.sin(now() / 90) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "900 15px Courier New"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#b8ffd8"; ctx.fillText("✚ 治疗中", enemy.x, enemy.y - enemy.r - 32);
      ctx.restore();
    }
  }

  for (const enemy of state.enemies) {
    const pulse = enemy.elite ? Math.sin(now() / 120) * 2 : 0;
    if (enemy.boss) {
      drawBossAppearance(enemy, pulse);
      // 顶部大血条：名字 + 阶段 + 血量数值，半血刻度线提示二阶段
      ctx.save();
      ctx.fillStyle = "rgba(7,5,12,0.82)";
      ctx.fillRect(W / 2 - 270, 66, 540, 52);
      ctx.strokeStyle = enemy.phase === 2 ? "#ff4f6d" : "#f3c969"; ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 270, 66, 540, 52);
      ctx.fillStyle = "#f7e7b6";
      ctx.font = "900 18px Courier New";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(`${enemy.finalBoss ? "最终 Boss · " : `第${(enemy.chapter ?? chapterIndexForRoom()) + 1}章 Boss · `}${enemy.name} · ${enemy.phase === 2 ? "二阶段" : "一阶段"}`, W / 2, 82);
      drawBar(W / 2 - 250, 94, 500, 16, enemy.hp / enemy.maxHp, enemy.phase === 2 ? "#ff2f57" : "#ff4f6d");
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W / 2, 94); ctx.lineTo(W / 2, 110); ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = "900 13px Courier New";
      ctx.fillText(`${Math.ceil(enemy.hp)} / ${Math.ceil(enemy.maxHp)}`, W / 2, 102);
      ctx.restore();
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      continue;
    }
    const kind = enemy.kind || "chaser";
    const spec = ENEMY_TYPES[kind] || ENEMY_TYPES.chaser;
    const seed = (enemy.awakeAt || 0) / 97;
    const tNow = now();
    const shakeX = enemy.kind === "charger" && enemy.aiMode === "windup" ? (Math.random() - 0.5) * 5 : 0;
    // 移动动画：兽类蹦跳、施法者漂浮、盾卫顿步、炮手后坐
    let bobY = 0;
    if (kind === "shooter" || kind === "summoner" || kind === "healer") bobY = Math.sin(tNow / 300 + seed) * 4 - 3;
    else if (kind === "chaser" || kind === "bomber") bobY = -Math.abs(Math.sin(tNow / 150 + seed)) * 5;
    else if (kind === "assassin") bobY = enemy.aiMode === "dash" ? 0 : -Math.abs(Math.sin(tNow / 170 + seed)) * 4;
    else if (kind === "charger") bobY = enemy.aiMode === "dash" ? Math.sin(tNow / 45) * 2 : -Math.abs(Math.sin(tNow / 190 + seed)) * 3;
    else if (kind === "shield") bobY = Math.abs(Math.sin(tNow / 260 + seed)) * -2;
    else if (kind === "scatter") bobY = enemy.telegraph > 0 ? 2 : Math.sin(tNow / 240 + seed) * 1.6;
    const step = Math.floor(tNow / 210 + seed) % 2 ? 1 : -1;
    const x = enemy.x + shakeX, y = enemy.y + pulse + bobY;
    const flash = enemy.flashUntil > now();
    const facing = (enemy.faceX || -1) < 0 ? -1 : 1;
    // 脚下影（随蹦跳缩放）
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(enemy.x, enemy.y + enemy.r + 9, enemy.r * (1.25 + bobY * 0.012), 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // 精英光环（词缀色，旋转虚线 + 地面圈）
    if (enemy.elite) {
      ctx.save();
      const affixColor = ELITE_AFFIXES[enemy.affix]?.color || "#ffb14a";
      ctx.strokeStyle = affixColor; ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 6]); ctx.lineDashOffset = -tNow / 24;
      ctx.beginPath(); ctx.ellipse(enemy.x, enemy.y + enemy.r + 9, enemy.r + 13, 10, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.16; ctx.fillStyle = affixColor;
      ctx.beginPath(); ctx.ellipse(enemy.x, enemy.y + enemy.r + 9, enemy.r + 13, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // 本体精灵：视觉宽约 r*4.1（本体核心与碰撞圈重合，部件伸出部分为装饰）
    const vSize = enemy.r * 5.05;
    const windupScale = kind === "charger" && enemy.aiMode === "windup" ? 1.07
      : kind === "bomber" && enemy.aiMode === "fuse" ? 1 + clamp(1 - enemy.aiTimer / 720, 0, 1) * 0.22 : 1;
    const stealthAlpha = kind === "assassin" && now() < (enemy.stealthUntil || 0) && now() > (enemy.revealedUntil || 0) ? 0.22 : 1;
    artDraw(enemySprite(kind, step), x, y - enemy.r * 0.55, vSize * windupScale, vSize / windupScale, facing, flash, stealthAlpha);
    if (flash) artDraw(enemySprite(kind, step), x, y - enemy.r * 0.55, vSize, vSize, facing, false, 0.4);
    // 攻击预警动作叠加：法球/炮口/魂火蓄力发光
    if (enemy.telegraph > 0 && (kind === "shooter" || kind === "scatter" || kind === "summoner" || kind === "healer")) {
      const glowPulse = 0.65 + Math.sin(tNow / 55) * 0.35;
      ctx.save();
      ctx.globalAlpha = glowPulse;
      const gx = kind === "scatter" ? x + facing * enemy.r * 2.15 : x + facing * enemy.r * 1.55;
      const gy = kind === "summoner" ? y - enemy.r * 2.55 : kind === "shooter" ? y - enemy.r * 2.1 : kind === "healer" ? y - enemy.r * 0.9 : y - enemy.r * 0.5;
      const grad = ctx.createRadialGradient(gx, gy, 1, gx, gy, 20);
      grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.4, spec.color); grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(gx, gy, 20, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // 精英王冠 + 词缀名
    if (enemy.elite) {
      ctx.save();
      ctx.translate(x, y - enemy.r * 2.95 + Math.sin(tNow / 240 + seed) * 2);
      ctx.fillStyle = "#f3c969"; ctx.strokeStyle = ART_OUTLINE; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, 5); ctx.lineTo(-11, -6); ctx.lineTo(-5, 0); ctx.lineTo(0, -10); ctx.lineTo(5, 0); ctx.lineTo(11, -6); ctx.lineTo(11, 5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ELITE_AFFIXES[enemy.affix]?.color || "#ff4f6d";
      ctx.beginPath(); ctx.arc(0, 1, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // 种类图标 + 精英词缀（小徽章，不再是唯一识别手段）
    ctx.save();
    ctx.font = "15px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(10,7,16,0.72)";
    ctx.beginPath(); ctx.arc(x + enemy.r + 15, y - enemy.r - 16, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = spec.color; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillText(spec.icon, x + enemy.r + 15, y - enemy.r - 15);
    if (enemy.elite && enemy.affix) {
      ctx.font = "900 13px Courier New";
      const label = ELITE_AFFIXES[enemy.affix].name;
      const w = ctx.measureText(label).width + 12;
      ctx.fillStyle = "rgba(10,7,16,0.78)";
      ctx.fillRect(x - w / 2, y - enemy.r * 2.95 - 34, w, 19);
      ctx.fillStyle = ELITE_AFFIXES[enemy.affix].color;
      ctx.fillText(label, x, y - enemy.r * 2.95 - 24);
    }
    ctx.restore();
    // 血条（护盾词缀多一条蓝盾条）
    const barW = enemy.elite || kind === "shield" ? 44 : 32;
    drawBar(enemy.x - barW / 2, enemy.y - enemy.r * 2.62 - 8, barW, 5, enemy.hp / enemy.maxHp, "#e55b5b");
    if (enemy.shieldHp > 0) drawBar(enemy.x - barW / 2, enemy.y - enemy.r * 2.62 - 15, barW, 4, enemy.shieldHp / (enemy.maxHp * 0.35), "#8fd7ff");
  }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
}

function drawBossAppearance(enemy, pulse) {
  const tNow = now();
  const bob = Math.sin(tNow / 380 + (enemy.awakeAt || 0) / 131) * 4;
  const x = enemy.x;
  const y = enemy.y + pulse + bob;
  const r = enemy.r;
  const bossDef = BOSS_TYPES.find(b => b.id === enemy.id) || BOSS_TYPES.find(b => b.name === enemy.name) || { id: "void_dragon", color: enemy.color, accent: enemy.accent, shape: enemy.shape };
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.4);
  glow.addColorStop(0, `${enemy.color}${enemy.phase === 2 ? "bb" : "88"}`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 2.3, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath(); ctx.ellipse(x, enemy.y + r * 1.18, r * 1.35, r * 0.26, 0, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.translate(x, y);
  drawBossAuraRings(enemy, r);
  ctx.restore();

  const facing = (enemy.faceX || -1) < 0 ? -1 : 1;
  const dashing = enemy.aiMode === "bossDash";
  const vSize = r * 4.85;
  const flash = enemy.flashUntil > tNow;
  artDraw(bossSprite(bossDef), x, y - r * 0.42, vSize * (dashing ? 1.08 : 1), vSize * (dashing ? 0.94 : 1), facing, flash);
  if (flash) artDraw(bossSprite(bossDef), x, y - r * 0.42, vSize, vSize, facing, false, 0.4);
  // 二阶段怒焰
  if (enemy.phase === 2) {
    ctx.save();
    ctx.globalAlpha = 0.5 + Math.sin(tNow / 90) * 0.2;
    ctx.strokeStyle = "#ff4f6d"; ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]); ctx.lineDashOffset = -tNow / 20;
    ctx.beginPath(); ctx.arc(x, y - r * 0.3, r * 1.62, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // 名字牌（血条在 drawEnemies 里画在顶部，这里补脚下小牌方便同屏辨认）
  ctx.save();
  ctx.font = "900 14px Courier New"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(enemy.name).width + 18;
  ctx.fillStyle = "rgba(10,7,16,0.72)";
  ctx.fillRect(x - w / 2, enemy.y + r * 1.32, w, 21);
  ctx.strokeStyle = enemy.color; ctx.lineWidth = 1.6;
  ctx.strokeRect(x - w / 2, enemy.y + r * 1.32, w, 21);
  ctx.fillStyle = "#fff0ba";
  ctx.fillText(enemy.name, x, enemy.y + r * 1.32 + 11);
  ctx.restore();
}

function drawBossAuraRings(enemy, r) {
  ctx.save();
  ctx.rotate(now() / 1400);
  ctx.strokeStyle = `${enemy.color}88`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.28, r * 0.72, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(-now() / 820);
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.52, r * 0.92, 0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawBossFloatingParts(enemy, r) {
  ctx.fillStyle = enemy.accent || "#2a123d";
  ctx.strokeStyle = `${enemy.color}aa`;
  ctx.lineWidth = 2;
  const time = now() / 500;
  for (let i = 0; i < 6; i++) {
    const a = time * 0.35 + (Math.PI * 2 * i) / 6;
    const px = Math.cos(a) * r * 1.35;
    const py = Math.sin(a) * r * 0.85;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(a + Math.PI / 4);
    if (enemy.shape === "gear" || enemy.shape === "golem") {
      ctx.fillRect(-5, -5, 10, 10);
      ctx.strokeRect(-8, -8, 16, 16);
    } else if (enemy.shape === "diamond" || enemy.shape === "void") {
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(8, 0);
      ctx.lineTo(0, 9);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawBossArmorPlates(enemy, r) {
  const plateGrad = ctx.createLinearGradient(-r, -r, r, r);
  plateGrad.addColorStop(0, "rgba(255,255,255,0.34)");
  plateGrad.addColorStop(0.45, `${enemy.color}66`);
  plateGrad.addColorStop(1, "rgba(0,0,0,0.36)");
  ctx.fillStyle = plateGrad;

  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.18, -r * 0.58);
    ctx.lineTo(side * r * 0.72, -r * 0.32);
    ctx.lineTo(side * r * 0.62, r * 0.16);
    ctx.lineTo(side * r * 0.18, r * 0.36);
    ctx.lineTo(side * r * 0.06, -r * 0.08);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = `${enemy.color}dd`;
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * r * 0.18, -r * 0.62);
    ctx.quadraticCurveTo(i * r * 0.1, 0, i * r * 0.16, r * 0.58);
    ctx.stroke();
  }

  ctx.fillStyle = "#fff4b8";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16 + Math.sin(now() / 160) * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = enemy.accent || "#2a123d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.stroke();
}

function drawBossSilhouette(enemy, r) {
  ctx.fillStyle = enemy.accent || "#2a123d";
  ctx.strokeStyle = enemy.accent || "#2a123d";
  ctx.lineWidth = 8;
  if (enemy.shape === "crown") {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * r * 0.28, -r * 0.9);
      ctx.lineTo(i * r * 0.18, -r * 1.45 - (i === 0 ? 12 : 0));
      ctx.lineTo(i * r * 0.08 + 8, -r * 0.92);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (enemy.shape === "horns") {
    [-1, 1].forEach(side => {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.55, -r * 0.55);
      ctx.bezierCurveTo(side * r * 1.35, -r * 1.2, side * r * 1.1, -r * 0.2, side * r * 0.72, -r * 0.1);
      ctx.bezierCurveTo(side * r * 1.0, -r * 0.58, side * r * 0.75, -r * 0.62, side * r * 0.55, -r * 0.55);
      ctx.fill();
    });
  }
  if (enemy.shape === "maw") {
    [-1, 1].forEach(side => {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.45, -r * 0.25);
      ctx.bezierCurveTo(side * r * 1.2, -r * 0.55, side * r * 1.28, r * 0.55, side * r * 0.4, r * 0.42);
      ctx.lineTo(side * r * 0.72, r * 0.12);
      ctx.lineTo(side * r * 0.52, -r * 0.06);
      ctx.closePath();
      ctx.fill();
    });
  }
  if (enemy.shape === "gear") {
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + now() / 1100;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (enemy.shape === "hive") {
    for (let i = 0; i < 7; i++) {
      const a = (Math.PI * 2 * i) / 7;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.45, r * 0.24, r * 0.18, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (enemy.shape === "golem") {
    [-1, 1].forEach(side => {
      ctx.beginPath();
      ctx.ellipse(side * r * 1.05, r * 0.1, r * 0.28, r * 0.58, side * 0.18, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  if (enemy.shape === "eye") {
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.22, r * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
    [-1, 1].forEach(side => {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.55, -r * 0.12);
      ctx.quadraticCurveTo(side * r * 1.3, -r * 0.6, side * r * 1.55, -r * 0.1);
      ctx.quadraticCurveTo(side * r * 1.25, r * 0.25, side * r * 0.62, r * 0.12);
      ctx.fill();
    });
  }
  if (enemy.shape === "diamond") {
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.35);
    ctx.lineTo(r * 1.1, 0);
    ctx.lineTo(0, r * 1.35);
    ctx.lineTo(-r * 1.1, 0);
    ctx.closePath();
    ctx.stroke();
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath();
      ctx.moveTo(i * r * 0.42, -r * 0.48);
      ctx.lineTo(i * r * 1.05, -r * 0.16);
      ctx.lineTo(i * r * 0.56, r * 0.2);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (enemy.shape === "queen") {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * r * 0.22, -r * 0.82);
      ctx.lineTo(i * r * 0.18, -r * 1.34 - Math.abs(i) * 4);
      ctx.lineTo(i * r * 0.08 + 7, -r * 0.88);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (enemy.shape === "dragon") {
    [-1, 1].forEach(side => {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.45, -r * 0.1);
      ctx.bezierCurveTo(side * r * 1.7, -r * 1.1, side * r * 1.9, r * 0.35, side * r * 0.65, r * 0.35);
      ctx.bezierCurveTo(side * r * 1.05, -r * 0.1, side * r * 0.72, -r * 0.02, side * r * 0.45, -r * 0.1);
      ctx.fill();
    });
    ctx.beginPath();
    ctx.moveTo(0, r * 0.5);
    ctx.quadraticCurveTo(r * 0.3, r * 1.25, -r * 0.12, r * 1.55);
    ctx.stroke();
  }
}

function drawBossDetails(enemy, r) {
  ctx.fillStyle = "#fff4b8";
  if (enemy.shape === "eye") {
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.08, r * 0.45, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = enemy.accent;
    ctx.beginPath();
    ctx.arc(0, -r * 0.08, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemy.shape === "maw") {
    ctx.fillStyle = "#050408";
    ctx.beginPath();
    ctx.ellipse(0, r * 0.15, r * 0.62, r * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d8fff8";
    ctx.lineWidth = 3;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * r * 0.16, 0);
      ctx.lineTo(i * r * 0.13, r * 0.22);
      ctx.stroke();
    }
  } else if (enemy.shape === "diamond") {
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.62);
    ctx.lineTo(r * 0.55, 0);
    ctx.lineTo(0, r * 0.62);
    ctx.lineTo(-r * 0.55, 0);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-r * 0.25, -r * 0.15, r * 0.08, 0, Math.PI * 2);
    ctx.arc(r * 0.25, -r * 0.15, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = "rgba(255,255,255,0.32)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0.2, Math.PI * 1.25);
  ctx.stroke();

  ctx.strokeStyle = enemy.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.08 + Math.sin(now() / 180) * 3, 0, Math.PI * 2);
  ctx.stroke();
}

function drawProjectiles() {
  for (const pr of state.projectiles) {
    drawProjectileSprite(pr);
  }
}

function drawProjectileSprite(pr) {
  const angle = Math.atan2(pr.vy, pr.vx);
  const color = pr.owner === "enemy" ? pr.color || "#ff4f6d" : pr.color || (pr.type === "arrow" ? "#e9d494" : pr.type === "bomb" || pr.type === "mine" ? "#ff9a5f" : pr.type === "leech" ? "#d96a8a" : pr.type === "spark" ? "#8fd7ff" : "#b878ff");
  ctx.save();
  ctx.translate(pr.x, pr.y);
  ctx.rotate(angle);
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.fillRect(-pr.r, pr.r * 0.7, pr.r * 2, 3);
  ctx.fillStyle = color;

  if (pr.type === "arrow") {
    ctx.fillRect(-pr.r * 1.8, -2, pr.r * 2.6, 4);
    ctx.beginPath();
    ctx.moveTo(pr.r * 1.2, 0);
    ctx.lineTo(pr.r * 0.2, -pr.r * 0.8);
    ctx.lineTo(pr.r * 0.2, pr.r * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff3bd";
    ctx.fillRect(-pr.r * 1.5, -1, pr.r * 1.2, 2);
  } else if (pr.type === "bomb") {
    ctx.fillRect(-pr.r, -pr.r, pr.r * 2, pr.r * 2);
    ctx.fillStyle = "#3a1d16";
    ctx.fillRect(-2, -pr.r - 5, 4, 6);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(2, -pr.r - 7, 4, 4);
  } else if (pr.type === "mine") {
    ctx.fillRect(-pr.r, -pr.r, pr.r * 2, pr.r * 2);
    ctx.fillStyle = "#243020";
    ctx.fillRect(-pr.r + 3, -3, pr.r * 2 - 6, 6);
    ctx.fillRect(-3, -pr.r + 3, 6, pr.r * 2 - 6);
    ctx.fillStyle = "#dfff8a";
    ctx.fillRect(-2, -2, 4, 4);
  } else if (pr.type === "orb") {
    ctx.beginPath();
    ctx.arc(0, 0, pr.r * 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4d7ff";
    ctx.fillRect(-pr.r * 0.45, -pr.r * 0.45, pr.r * 0.9, pr.r * 0.9);
  } else if (pr.type === "leech") {
    ctx.beginPath();
    ctx.arc(0, 0, pr.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a0816";
    ctx.fillRect(-4, -2, 3, 3);
    ctx.fillRect(2, -2, 3, 3);
    ctx.fillRect(-3, 4, 6, 2);
  } else if (pr.type === "boomerang") {
    ctx.rotate(now() / 55);
    ctx.beginPath();
    ctx.arc(0, 0, pr.r, 0.4, Math.PI * 1.45);
    ctx.lineTo(0, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff3bd";
    ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  } else if (pr.type === "spark") {
    ctx.fillRect(-pr.r * 1.4, -pr.r * 0.55, pr.r * 2.8, pr.r * 1.1);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(pr.r * 0.4, -2, pr.r * 0.7, 4);
  } else if (pr.owner === "enemy") {
    drawBossProjectileTexture(pr);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0, 0, Math.max(2, pr.r * 0.38), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.95)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, pr.r + 1.5, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.fillRect(-pr.r, -pr.r, pr.r * 2, pr.r * 2);
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillRect(-2, -2, 4, 4);
  }
  ctx.restore();
}

function drawBossProjectileTexture(pr) {
  const r = pr.r;
  ctx.fillStyle = pr.color || "#ff4f6d";
  if (pr.type === "boneShard" || pr.pattern === "radial") {
    ctx.fillRect(-r * 1.5, -2, r * 2.5, 4);
    ctx.fillRect(r * 0.5, -r * 0.7, r * 0.7, r * 1.4);
    return;
  }
  if (pr.type === "bloodLance" || pr.pattern === "triple") {
    ctx.beginPath();
    ctx.moveTo(r * 1.7, 0);
    ctx.lineTo(-r, -r * 0.8);
    ctx.lineTo(-r * 0.45, 0);
    ctx.lineTo(-r, r * 0.8);
    ctx.closePath();
    ctx.fill();
    return;
  }
  if (pr.type === "bossMine" || pr.pattern === "mines") {
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.fillStyle = "#061719";
    ctx.fillRect(-r * 0.5, -r * 0.5, r, r);
    ctx.fillStyle = "#9ff7e7";
    ctx.fillRect(-2, -2, 4, 4);
    return;
  }
  if (pr.type === "gearBlade" || pr.pattern === "cross") {
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.fillRect(Math.cos(a) * r * 0.8 - 2, Math.sin(a) * r * 0.8 - 2, 4, 4);
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (pr.type === "poisonSeed" || pr.pattern === "summon") {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e0ff93";
    ctx.fillRect(-r * 0.35, -r * 0.35, r * 0.7, r * 0.7);
    return;
  }
  if (pr.type === "stormBolt" || pr.pattern === "spiral") {
    ctx.fillRect(-r * 1.2, -2, r, 4);
    ctx.fillRect(-2, -r, 4, r * 2);
    ctx.fillRect(2, -2, r * 1.2, 4);
    return;
  }
  if (pr.type === "mirrorKnife" || pr.pattern === "fan") {
    ctx.beginPath();
    ctx.moveTo(r * 1.6, 0);
    ctx.lineTo(-r * 0.6, -r);
    ctx.lineTo(-r * 0.2, 0);
    ctx.lineTo(-r * 0.6, r);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.fillRect(-2, -r * 0.7, 3, r * 1.4);
    return;
  }
  if (pr.type === "lavaRock" || pr.pattern === "eruption") {
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(-r * 0.35, -r * 0.35, r * 0.7, r * 0.7);
    return;
  }
  if (pr.type === "iceStar" || pr.type === "iceShard" || pr.pattern === "star") {
    ctx.fillRect(-2, -r * 1.4, 4, r * 2.8);
    ctx.fillRect(-r * 1.4, -2, r * 2.8, 4);
    ctx.save();
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2, -r, 4, r * 2);
    ctx.fillRect(-r, -2, r * 2, 4);
    ctx.restore();
    return;
  }
  if (pr.type === "voidRay" || pr.type === "voidOrb" || pr.pattern === "void") {
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#06020d";
    ctx.fillRect(-r * 0.45, -r * 0.45, r * 0.9, r * 0.9);
    return;
  }
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(-2, -2, 4, 4);
}

function drawEffects() {
  for (const ef of state.effects) {
    const t = 1 - ef.age / ef.life;
    if (ef.type === "arc" || ef.type === "greatsword" || ef.type === "stab" || ef.type === "bash") {
      const angle = Math.atan2(ef.dy, ef.dx);
      ctx.save();
      ctx.translate(ef.x, ef.y);
      ctx.rotate(angle);
      if (ef.type === "arc") {
        ctx.fillStyle = `rgba(255,244,186,${0.38 * t})`;
        ctx.beginPath();
        ctx.moveTo(8, -ef.r * 0.45);
        ctx.lineTo(ef.r, -ef.r * 0.2);
        ctx.lineTo(ef.r * 0.72, 0);
        ctx.lineTo(ef.r, ef.r * 0.2);
        ctx.lineTo(8, ef.r * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${0.55 * t})`;
        ctx.fillRect(ef.r * 0.25, -4, ef.r * 0.48, 8);
      }
      if (ef.type === "greatsword") {
        ctx.fillStyle = `rgba(111,183,255,${0.22 * t})`;
        ctx.beginPath();
        ctx.moveTo(4, -ef.r * 0.58);
        ctx.bezierCurveTo(ef.r * 0.6, -ef.r * 0.62, ef.r * 1.05, -ef.r * 0.2, ef.r * 1.02, 0);
        ctx.bezierCurveTo(ef.r * 1.05, ef.r * 0.2, ef.r * 0.6, ef.r * 0.62, 4, ef.r * 0.58);
        ctx.lineTo(18, ef.r * 0.18);
        ctx.lineTo(ef.r * 0.82, 0);
        ctx.lineTo(18, -ef.r * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = `rgba(230,244,255,${0.82 * t})`;
        ctx.beginPath();
        ctx.moveTo(18, -8);
        ctx.lineTo(ef.r * 0.96, -2);
        ctx.lineTo(ef.r * 0.96, 2);
        ctx.lineTo(18, 8);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `rgba(255,255,255,${0.9 * t})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(12, -ef.r * 0.34);
        ctx.quadraticCurveTo(ef.r * 0.58, -ef.r * 0.18, ef.r * 0.92, 0);
        ctx.quadraticCurveTo(ef.r * 0.58, ef.r * 0.18, 12, ef.r * 0.34);
        ctx.stroke();
      }
      if (ef.type === "stab") {
        ctx.fillStyle = `rgba(240,138,193,${0.48 * t})`;
        ctx.beginPath();
        ctx.moveTo(ef.r, 0);
        ctx.lineTo(8, -10);
        ctx.lineTo(18, 0);
        ctx.lineTo(8, 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${0.7 * t})`;
        ctx.fillRect(20, -2, ef.r * 0.45, 4);
      }
      if (ef.type === "bash") {
        ctx.fillStyle = `rgba(243,201,105,${0.38 * t})`;
        ctx.fillRect(10, -ef.r * 0.32, ef.r * 0.72, ef.r * 0.64);
        ctx.fillStyle = `rgba(255,241,176,${0.6 * t})`;
        ctx.fillRect(18, -ef.r * 0.22, ef.r * 0.45, ef.r * 0.44);
      }
      ctx.restore();
    }
    if (ef.type === "beam") {
      ctx.save();
      ctx.globalAlpha = Math.max(0, t);
      ctx.strokeStyle = ef.color || "#d96aff"; ctx.lineWidth = 13; ctx.lineCap = "round";
      ctx.shadowColor = ef.color || "#d96aff"; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(ef.x, ef.y); ctx.lineTo(ef.x + ef.dx * ef.r, ef.y + ef.dy * ef.r); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(ef.x, ef.y); ctx.lineTo(ef.x + ef.dx * ef.r, ef.y + ef.dy * ef.r); ctx.stroke();
      ctx.restore();
    }
    if (ef.type === "nova" || ef.type === "fire") {
      ctx.strokeStyle = ef.type === "fire" ? `rgba(255,128,54,${0.7 * t})` : `rgba(184,120,255,${0.8 * t})`;
      ctx.lineWidth = ef.type === "fire" ? 12 : 5;
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, ef.r * (ef.type === "fire" ? 0.85 : 1 - t * 0.25), 0, Math.PI * 2);
      ctx.stroke();
    }
    if (ef.type === "ring") {
      ctx.strokeStyle = `rgba(255,240,168,${0.85 * t})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, ef.r * (1 - t * 0.35), 0, Math.PI * 2);
      ctx.stroke();
    }
    if (ef.type === "warning") {
      ctx.strokeStyle = `${ef.color || "rgba(255,79,109,1)"}`;
      ctx.globalAlpha = 0.65 * t;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, ef.r * (1.2 - t * 0.2), 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (ef.type === "groundAoE") {
      const armed = ef.age >= ef.triggerAt;
      ctx.save();
      ctx.globalAlpha = armed ? 0.42 * t : 0.22 + 0.2 * Math.sin(now() / 90);
      ctx.fillStyle = ef.color || "#ff4f6d";
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = armed ? "#ffffff" : ef.color || "#ff4f6d";
      ctx.lineWidth = armed ? 7 : 4;
      ctx.setLineDash(armed ? [] : [10, 8]);
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, ef.r * (armed ? 1.03 : 0.82 + ef.age / ef.triggerAt * 0.18), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    if (ef.type === "healBeam") {
      ctx.save();
      ctx.globalAlpha = 0.9 * t;
      ctx.strokeStyle = "#7fe8b0"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.shadowColor = "#7fe8b0"; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.moveTo(ef.x, ef.y - 18); ctx.lineTo(ef.x2, ef.y2 - 10); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ef.x, ef.y - 18); ctx.lineTo(ef.x2, ef.y2 - 10); ctx.stroke();
      ctx.restore();
    }
    if (ef.type === "chargeTrail") {
      ctx.save();
      ctx.globalAlpha = 0.55 * t;
      ctx.strokeStyle = ef.color || "#ff4f6d";
      ctx.lineWidth = Math.max(8, ef.r * 0.55);
      ctx.beginPath();
      ctx.moveTo(ef.x, ef.y);
      ctx.lineTo(ef.x2, ef.y2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    if (["bonePrison", "bloodRitual", "mawPulse", "gearSpin", "hiveCloud", "stormEye", "mirrorFlash", "lavaMark", "frostBloom", "voidRift"].includes(ef.type)) {
      drawBossEffectTexture(ef, t);
    }
  }
}

function drawBossEffectTexture(ef, t) {
  ctx.save();
  ctx.translate(ef.x, ef.y);
  ctx.globalAlpha = Math.max(0, t);
  ctx.strokeStyle = ef.color || "#ff4f6d";
  ctx.fillStyle = ef.color || "#ff4f6d";
  ctx.lineWidth = 4;
  if (ef.type === "bonePrison") {
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(ef.r * 0.55, -3, ef.r * 0.42, 6);
      ctx.fillRect(ef.r * 0.85, -10, 8, 20);
      ctx.restore();
    }
  }
  if (ef.type === "bloodRitual") {
    ctx.beginPath();
    ctx.arc(0, 0, ef.r * (1 - t * 0.2), 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      ctx.fillRect(Math.cos(a) * ef.r * 0.65 - 5, Math.sin(a) * ef.r * 0.65 - 5, 10, 10);
    }
  }
  if (ef.type === "mawPulse") {
    ctx.strokeRect(-ef.r * 0.55, -ef.r * 0.25, ef.r * 1.1, ef.r * 0.5);
    ctx.fillStyle = "#061719";
    ctx.fillRect(-ef.r * 0.35, -8, ef.r * 0.7, 16);
  }
  if (ef.type === "gearSpin") {
    ctx.rotate(now() / 200);
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      ctx.fillRect(Math.cos(a) * ef.r * 0.7 - 5, Math.sin(a) * ef.r * 0.7 - 5, 10, 10);
    }
    ctx.beginPath();
    ctx.arc(0, 0, ef.r * 0.52, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (ef.type === "hiveCloud") {
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14;
      ctx.globalAlpha = 0.18 * t;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * ef.r * 0.35, Math.sin(a) * ef.r * 0.35, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (ef.type === "stormEye") {
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillRect(0, -4, ef.r, 8);
    }
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (ef.type === "mirrorFlash") {
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-ef.r * 0.45, -ef.r * 0.45, ef.r * 0.9, ef.r * 0.9);
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillRect(-4, -ef.r * 0.5, 8, ef.r);
  }
  if (ef.type === "lavaMark") {
    ctx.fillStyle = "rgba(255,138,61,0.3)";
    ctx.beginPath();
    ctx.arc(0, 0, ef.r * (1 - t * 0.25), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(-ef.r * 0.35, -6, ef.r * 0.7, 12);
  }
  if (ef.type === "frostBloom") {
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(8, -3, ef.r * 0.75, 6);
      ctx.restore();
    }
  }
  if (ef.type === "voidRift") {
    ctx.strokeStyle = "#b878ff";
    ctx.beginPath();
    ctx.arc(0, 0, ef.r * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#06020d";
    ctx.fillRect(-ef.r * 0.28, -ef.r * 0.28, ef.r * 0.56, ef.r * 0.56);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawParticles() {
  for (const pt of state.particles) {
    const alpha = 1 - pt.age / pt.life;
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = alpha;
    ctx.fillRect(pt.x, pt.y, 4, 4);
    ctx.globalAlpha = 1;
  }
}

function drawHud() {
  if (!state.paused) return;
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#f3c969";
  ctx.font = "42px Courier New";
  ctx.textAlign = "center";
  ctx.fillText("暂停", W / 2, H / 2);
  ctx.textAlign = "left";
}

function drawBar(x, y, w, h, pct, color) {
  ctx.fillStyle = "#0c0910";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x + 2, y + 2, (w - 4) * clamp(pct, 0, 1), h - 4);
  ctx.strokeStyle = "#6c4b36";
  ctx.strokeRect(x, y, w, h);
}

function renderHeroes() {
  heroList.innerHTML = "";
  for (const hero of HEROES) {
    const unlocked = state.meta.unlocked.includes(hero.id);
    const card = document.createElement("div");
    card.className = `hero-card ${state.selectedHero.id === hero.id ? "active" : ""} ${!unlocked || state.inRun ? "locked" : ""}`;
    const startWeapon = getWeapon(HERO_INITIAL_WEAPON[hero.id]);
    card.innerHTML = `<img class="hero-portrait" alt="" src="${heroPortraitUrl(hero)}"><div class="hero-card-text"><strong>${unlocked ? hero.name : "未解锁：" + hero.name}</strong><span>${unlocked ? `${hero.desc} 初始武器：${startWeapon.icon} ${startWeapon.name}` : "提高最高分可解锁该职业。"}</span></div>`;
    card.addEventListener("click", () => {
      if (!unlocked || state.inRun) return;
      state.selectedHero = hero;
      renderHeroes();
      state.player = makePlayer(hero);
      renderStats();
    });
    heroList.appendChild(card);
  }
  syncUi();
}

function renderStats() {
  const p = state.player || makePlayer(state.selectedHero);
  updateHud(p);
  statsEl.innerHTML = `
    <div class="stat-card">最高分：${state.meta.highScore || 0}　已解锁：${state.meta.unlocked.length} / ${HEROES.length}</div>
    <div class="stat-card">角色：${p.hero.name}</div>
    <div class="stat-card">生命：${Math.ceil(p.hp)} / ${Math.ceil(p.maxHp)}</div>
    <div class="stat-card">武器：${p.weapons.map((id, i) => id ? `${i === p.activeWeapon ? "▶" : ""}${getWeapon(id).icon} ${getWeapon(id).name}（${WEAPON_QUALITIES[getWeapon(id).quality].name}）` : "空槽").join(" / ")}　Q 切换</div>
    <div class="stat-card">攻击：${Math.round(p.damage)}×${currentWeapon(p).damage}　武器冷却：${getWeaponCooldown(p)}ms　防御：${Math.round(clamp(p.defense || 0, 0, 0.6) * 100)}%　吸血：${Math.round(Math.min(0.25, (p.lifeSteal || 0) + (now() < (p.lifeStealBuffUntil || 0) ? (p.lifeStealBuff || 0) : 0)) * 100)}%</div>
    <div class="stat-card">技能：${HERO_SKILLS[p.hero.id]?.name || "无"}　防御：${p.guardType}</div>
    <div class="stat-card">章节：${chapterLabel()}（总进度 ${clamp(state.room, 1, TOTAL_ROOMS)}/${TOTAL_ROOMS} 房）　房间：${state.currentRoom.name || "普通战斗"}　通关：${state.meta.victories || 0} 次${state.meta.bestClearMs ? `　最佳 ${formatRunTime(state.meta.bestClearMs)}` : ""}</div>
    <div class="stat-card">等级：Lv.${state.level}　经验：${state.xp} / ${xpNextLevel()}　暴击：${Math.round(effectiveCritChance(p)*100)}%　装备：${state.inventory.length}</div>
    <div class="stat-card">套装：${Object.entries(GEAR_SETS).map(([id,set])=>{const n=gearSetCount(id,p);return n?`${set.icon}${set.name}${n}件${n>=4?"（4件套✓）":n>=2?"（2件套✓）":""}`:"";}).filter(Boolean).join("、") || "尚未集齐套装部件"}${(p.gearElementPower||p.gearSummonPower||p.gearExtraProjectiles||p.gearPierce) ? `　联动：${[p.gearElementPower?`元素+${Math.round(p.gearElementPower*100)}%`:"",p.gearSummonPower?`召唤+${Math.round(p.gearSummonPower*100)}%`:"",p.gearExtraProjectiles?`投射物+${p.gearExtraProjectiles}`:"",p.gearPierce?`穿透+${p.gearPierce}`:""].filter(Boolean).join("、")}` : ""}</div>
    <div class="stat-card">本章祝福：${activeRunBuffs().length ? activeRunBuffs().map(b => `${b.icon} ${b.name}`).join("、") : "无"}　已遇事件：${(state.seenEvents || []).length} / ${EVENT_DEFS.length}</div>
    <div class="stat-card">天赋：${distinctTalentCount(p) ? Object.entries(p.talents||{}).map(([id,n])=>`${TALENT_BY_ID[id]?.icon||""}${TALENT_BY_ID[id]?.name||id}${n>1?"×"+n:""}`).join("、") : "尚未选择（升级时三选一）"}</div>
  `;
}

function renderUpgradeChoices(choices) {
  upgradeList.innerHTML = "";
  if (!choices.length) { syncUi(); return; }
  for (const choice of choices) {
    const rarity = TALENT_RARITIES[choice.rarity];
    const stacks = talentStacks(choice.id);
    const btn = document.createElement("button");
    btn.className = `upgrade-card talent-card rarity-${choice.rarity}`;
    btn.style.borderColor = rarity.color;
    btn.dataset.talentId = choice.id;
    btn.innerHTML = `<strong>${choice.icon} ${choice.name}</strong><span class="talent-meta" style="color:${rarity.color}">${rarity.name} · ${choice.school}${choice.max > 1 ? ` · 当前 ${stacks}/${choice.max} 层` : " · 唯一"}</span><span>${choice.text}</span>`;
    btn.addEventListener("click", () => chooseUpgrade(choice));
    upgradeList.appendChild(btn);
  }
  syncUi();
}

function renderTalents() {
  if (!talentListEl) return;
  const p = state.player;
  const owned = p?.talents ? Object.entries(p.talents).filter(([,n])=>n>0) : [];
  if (!owned.length) {
    talentListEl.innerHTML = `<div class="item-card"><span>尚未获得天赋。击杀得经验，升级时天赋三选一，叠出你的流派。</span></div>`;
    return;
  }
  talentListEl.innerHTML = owned.map(([id,n]) => {
    const t = TALENT_BY_ID[id];
    if (!t) return "";
    const rarity = TALENT_RARITIES[t.rarity];
    return `<div class="item-card talent-owned rarity-${t.rarity}" style="border-color:${rarity.color}"><strong>${t.icon} ${t.name}${t.max>1?` ×${n}`:""}</strong><span>${rarity.name} · ${t.school} · ${t.text}</span></div>`;
  }).join("");
}

function renderRoomChoices(choices) {
  roomList.innerHTML = "";
  if (!choices.length) { syncUi(); return; }
  for (const room of choices) {
    const btn = document.createElement("button");
    btn.className = `room-card ${room.type === "boss" ? "boss" : ""}`;
    btn.innerHTML = `<strong>${room.icon} ${room.name}</strong><span>${room.desc}</span>`;
    btn.addEventListener("click", () => chooseRoom(room));
    roomList.appendChild(btn);
  }
  syncUi();
}

function renderLootChoices(choices, force = false) {
  if (!force && state.lootedThisReward) return;
  itemList.innerHTML = "";
  if (!choices.length) {
    state.lootChoicesPending = false;
    renderItems();
    return;
  }
  state.lootChoicesPending = true;
  const rarityNames = { common: "普通", rare: "稀有", legendary: "传说", set: "套装", cursed: "诅咒", exclusive: "专属", mythic: "神话" };
  for (const item of choices) {
    const btn = document.createElement("button");
    const setId = gearSetIdOf(item);
    const set = setId ? GEAR_SETS[setId] : null;
    const hints = itemSynergyHints(item);
    btn.className = `item-card ${item.rarity}${set ? " in-set" : ""}${hints.some(h => h.startsWith("✨")) ? " set-trigger" : ""}`;
    if (set) btn.style.borderColor = set.color;
    btn.dataset.itemId = item.id;
    btn.innerHTML = `<strong>${item.name}</strong><span class="gear-meta">${rarityNames[item.rarity] || item.rarity}${set ? ` · ${set.icon} ${set.name}套 ${gearSetCount(setId)}/${set.pieces.length} 件（2件：${set.bonus2}；4件：${set.bonus4}）` : ""}</span><span>${item.text}</span>${hints.map(h => `<span class="synergy-hint">${h}</span>`).join("")}`;
    btn.addEventListener("click", () => {
      if (!state.lootChoicesPending || state.running || state.finished) return;
      state.lootChoicesPending = false;
      item.apply(state.player);
      state.inventory.push({ ...item });
      const triggered = checkGearSetBonuses(state.player);
      if (triggered.length) {
        const t = triggered[triggered.length - 1];
        showToast(`${GEAR_SETS[t.setId].icon} ${GEAR_SETS[t.setId].name}套 ${t.tier} 件套触发：${t.text}`);
        burst(state.player.x, state.player.y, GEAR_SETS[t.setId].color, 30);
        sfx("upgrade");
      }
      state.lootedThisReward = true;
      burst(state.player.x, state.player.y, item.rarity === "legendary" ? "#f3c969" : "#b878ff", 18);
      sfx("pickup");
      renderItems();
      syncUi();
      maybeOpenDoorsAfterLoot();
    });
    itemList.appendChild(btn);
  }
  const abandonBtn = document.createElement("button");
  abandonBtn.className = "item-card abandon";
  abandonBtn.innerHTML = `<strong>放弃装备</strong><span>不拿装备，直接${state.upgradesPending ? "选升级" : "开门继续"}</span>`;
  abandonBtn.addEventListener("click", () => {
    if (!state.lootChoicesPending || state.finished) return;
    expireLootChoices();
    showToast("已放弃装备");
    syncUi();
  });
  itemList.appendChild(abandonBtn);
  renderInventory();
  syncUi();
}

function renderItems() {
  if (!state.lootChoicesPending) itemList.innerHTML = "";
  renderInventory();
  syncUi();
}

function renderInventory() {
  renderTalents();
  if (!inventoryList) return;
  if (!state.inventory.length) {
    inventoryList.innerHTML = `<div class="item-card"><span>尚未获得装备。普通房有概率掉落，精英与 Boss 奖励更高。集齐同套装 2/4 件触发套装效果。</span></div>`;
    return;
  }
  const rarityNames = { common: "普通", rare: "稀有", legendary: "传说", set: "套装", cursed: "诅咒", exclusive: "专属", mythic: "神话" };
  const itemCard = item => {
    const setId = gearSetIdOf(item);
    const set = setId ? GEAR_SETS[setId] : null;
    return `<div class="item-card ${item.rarity}${set ? " in-set" : ""}"${set ? ` style="border-color:${set.color}"` : ""}><strong>${item.name}${item.purified ? " ✨已净化" : ""}</strong><span class="gear-meta">${rarityNames[item.rarity] || item.rarity}${set ? ` · ${set.icon} ${set.name}套` : ""}</span><span>${item.text}</span></div>`;
  };
  let html = "";
  for (const [setId, set] of Object.entries(GEAR_SETS)) {
    const owned = state.inventory.filter(item => gearSetIdOf(item) === setId);
    if (!owned.length) continue;
    const n = owned.length;
    const next = n >= 4 ? "4 件套已触发 ✓" : n >= 2 ? `2 件套已触发 ✓ · 差 ${4 - n} 件触发 4 件套：${set.bonus4}` : `差 ${2 - n} 件触发 2 件套：${set.bonus2}`;
    html += `<div class="gear-set-head" style="border-color:${set.color}"><strong>${set.icon} ${set.name}套（${set.theme}）${n}/${set.pieces.length} 件</strong><span>2件：${set.bonus2}；4件：${set.bonus4}<br>${next}</span></div>`;
    html += owned.map(itemCard).join("");
  }
  const others = state.inventory.filter(item => !gearSetIdOf(item));
  if (others.length) {
    html += `<div class="gear-set-head"><strong>🎒 其他装备（${others.length} 件）</strong><span>散件联动：暴击/元素/召唤/多重/穿透与天赋武器叠加</span></div>`;
    html += others.map(itemCard).join("");
  }
  inventoryList.innerHTML = html;
}


function updateHud(p = state.player || makePlayer(state.selectedHero)) {
  if (!hudHero) return;
  const skill = HERO_SKILLS[p.hero.id];
  const cd = skill ? Math.max(0, Math.ceil((skill.cooldown * (p.skillCooldownBonus || 1) - (now() - p.lastSkill)) / 1000)) : 0;
  hudHero.textContent = `${p.hero.name} · Lv.${state.level}`;
  hudHpFill.style.width = `${clamp(p.hp / p.maxHp, 0, 1) * 100}%`;
  hudHpText.textContent = `${Math.ceil(p.hp)} / ${Math.ceil(p.maxHp)}`;
  hudXpFill.style.width = `${clamp(state.xp / xpNextLevel(), 0, 1) * 100}%`;
  const waveText = state.waveTotal > 1 && state.waveIndex >= 1 && !state.doorPhase ? ` · 第 ${Math.min(state.waveIndex, state.waveTotal)}/${state.waveTotal} 波${state.currentCombo ? ` ${state.currentCombo}` : ""}` : "";
  const doorText = state.doorPhase ? " · 🚪 走门选下一房" : "";
  const bountyText = state.roomModifier === "bounty" && !state.doorPhase ? ` · ⏳${Math.ceil(state.roomModifierTimer / 1000)}s` : "";
  hudCenter.textContent = `${chapterLabel()} · ${state.currentRoom.name || "普通战斗"}${waveText}${bountyText}${doorText} · 得分 ${state.score} · 击杀 ${p.kills || 0}`;
  hudSkill.textContent = skill ? `${skill.name} ${cd > 0 ? cd + "s" : "可用"} · ${p.guardType}` : p.guardType;
  const skillBtn = document.querySelector('[data-touch-action="skill"]');
  if (skillBtn) skillBtn.textContent = cd > 0 ? `${cd}s` : "技";
  updateWeaponHud();
}

function updateWeaponHud(force = false) {
  const p = state.player;
  if (!p?.weapons || !weaponSlotEls[0]) return;
  const sig = `${p.weapons.join(",")}|${p.activeWeapon}|${Math.round(p.damage)}|${getWeaponCooldown(p)}`;
  if (!force && sig === state.weaponHudSig) return;
  state.weaponHudSig = sig;
  p.weapons.forEach((id, i) => {
    const el = weaponSlotEls[i];
    if (!el) return;
    if (!id) {
      el.className = "weapon-slot empty";
      el.innerHTML = `<span class="w-name">空槽</span><span class="w-sub">捡武器填入</span>`;
      return;
    }
    const weapon = getWeapon(id);
    el.className = `weapon-slot q-${weapon.quality} ${i === p.activeWeapon ? "active" : ""}`;
    el.innerHTML = `<span class="w-name">${weapon.icon} ${weapon.name}</span><span class="w-sub">${WEAPON_QUALITIES[weapon.quality].name} · 伤≈${Math.round(p.damage * weapon.damage)} · ${Math.round(weapon.cooldown * (p.cooldownMult || 1))}ms</span>`;
  });
}

function updatePickupPrompt(force = false) {
  const ev = state.running && !state.finished && !state.eventPanelOpen ? nearEventObject() : null;
  const drop = state.running && !state.finished ? nearestGroundWeapon() : null;
  const showEvent = !!ev && !(drop && (ev.phase === "challenge" || ev.phase === "puzzle"));
  document.body.classList.toggle("near-weapon", !!drop || showEvent);
  const pickupBtn = document.querySelector('[data-touch-action="pickup"]');
  if (pickupBtn && !document.body.classList.contains("layout-editing")) pickupBtn.textContent = showEvent ? "互" : "拾";
  if (!pickupPrompt) return;
  if (showEvent) {
    const key = `event|${ev.id}|${ev.phase}`;
    if (!force && key === state.pickupPromptKey) return;
    state.pickupPromptKey = key;
    const touch = document.body.classList.contains("touch-ui");
    pickupPrompt.textContent = ev.phase === "challenge" || ev.phase === "puzzle"
      ? `${touch ? "点「互」" : "按 G"} 查看事件（可放弃）`
      : `${touch ? "点「互」" : "按 G"} 与「${ev.def.name}」互动`;
    pickupPrompt.style.borderColor = ev.def.color;
    pickupPrompt.classList.remove("hidden");
    return;
  }
  if (!drop) {
    if (state.pickupPromptKey) { state.pickupPromptKey = ""; pickupPrompt.classList.add("hidden"); }
    return;
  }
  const p = state.player;
  const weapon = getWeapon(drop.weaponId);
  const key = `${drop.weaponId}|${p.activeWeapon}|${p.weapons[1] ? 1 : 0}`;
  if (!force && key === state.pickupPromptKey) return;
  state.pickupPromptKey = key;
  const touch = document.body.classList.contains("touch-ui");
  const action = p.weapons[1] ? `替换 ${currentWeapon(p).name}` : "填入空槽并切换";
  pickupPrompt.textContent = `${touch ? "点「拾」" : "按 G"} 拾取 ${weapon.icon} ${weapon.name}（${WEAPON_QUALITIES[weapon.quality].name} · ${weapon.desc}）· ${action}`;
  pickupPrompt.style.borderColor = WEAPON_QUALITIES[weapon.quality].color;
  pickupPrompt.classList.remove("hidden");
}

function syncUi() {
  if (!choicePanel) return;
  const hasUpgrade = upgradeList.querySelector("button") !== null;
  const hasRoom = roomList.querySelector("button") !== null;
  const hasLoot = state.lootChoicesPending && itemList.querySelector("button") !== null;
  const hasEvent = !!state.eventPanelOpen && eventList && eventList.querySelector("button") !== null;
  upgradeSection.classList.toggle("hidden", !hasUpgrade);
  roomSection.classList.toggle("hidden", !hasRoom);
  itemSection.classList.toggle("hidden", !hasLoot);
  if (eventSection) eventSection.classList.toggle("hidden", !hasEvent);
  const showChoices = (state.upgradesPending && hasUpgrade) || hasLoot || hasEvent;
  choicePanel.classList.toggle("hidden", !showChoices || (state.running && !state.pendingExit && !hasEvent));
  choiceTitle.textContent = hasEvent && state.eventRoom
    ? `${state.eventRoom.def.icon} ${state.eventRoom.def.name} · ${state.eventRoom.def.kind}`
    : hasUpgrade ? `选择天赋 · Lv.${state.level}` : "选择装备";
  document.body.classList.toggle("door-phase", !!state.doorPhase);
  if (heroSection) heroSection.classList.toggle("hidden", state.inRun);
  if (lootBanner) lootBanner.classList.toggle("hidden", !state.lootPhase);
  if (startBtn) startBtn.classList.add("hidden"); // 与 overlay 主按钮重复，保留 DOM 兼容旧入口
  updateHud();
}

async function toggleFullscreen(lockLandscape = false) {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      if (lockLandscape && screen.orientation?.lock) {
        try { await screen.orientation.lock("landscape"); } catch { /* iOS Safari 不支持方向锁定 */ }
      }
    }
  } catch { /* 全屏被浏览器拒绝时保持窗口模式 */ }
}

function loop(timestamp) {
  let dt = Math.min(40, timestamp - state.lastTime || 16.67);
  if (now() < state.hitstopUntil) dt *= 0.12; // 击杀顿帧
  state.lastTime = timestamp;
  update(dt);
  draw();
  if (timestamp - state.lastStatsRender >= 150) {
    state.lastStatsRender = timestamp;
    renderStats();
    syncUi();
  }
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", event => {
  state.keys.add(event.code);
  if (event.code === "Space") {
    event.preventDefault();
    attack();
  }
  if (event.code === "KeyE") {
    event.preventDefault();
    useSkill();
  }
  if ((event.code === "ShiftLeft" || event.code === "ShiftRight") && !event.repeat) {
    event.preventDefault();
    useDefenseAction();
  }
  if (event.code === "KeyP") {
    state.paused = !state.paused;
  }
  if (event.code === "KeyQ" && !event.repeat) {
    event.preventDefault();
    switchWeapon();
  }
  if (event.code === "Digit1" && !event.repeat) switchWeapon(0);
  if (event.code === "Digit2" && !event.repeat) switchWeapon(1);
  if (event.code === "KeyG" && !event.repeat) {
    event.preventDefault();
    interactOrPickup();
  }
  if (event.code === "Enter" && state.lootPhase && !event.repeat) {
    event.preventDefault();
    finishLootPhase();
  }
  if (event.code === "KeyF") toggleFullscreen(true);
  if (event.code === "KeyM" && !event.repeat) {
    state.muted = !state.muted;
    showToast(state.muted ? "音效已静音（M 恢复）" : "音效已开启");
  }
  if (event.code.startsWith("Arrow")) event.preventDefault();
});

window.addEventListener("keyup", event => state.keys.delete(event.code));

canvas.addEventListener("mousemove", event => {
  const rect = canvas.getBoundingClientRect();
  state.touch.autoAim = false;
  state.mouse.x = ((event.clientX - rect.left) / rect.width) * W;
  state.mouse.y = ((event.clientY - rect.top) / rect.height) * H;
});

canvas.addEventListener("mousedown", event => {
  if (event.button === 0) {
    state.mouse.down = true;
    attack();
  }
});

window.addEventListener("mouseup", () => {
  state.mouse.down = false;
});

canvas.addEventListener("wheel", event => {
  event.preventDefault();
  if (state.running && !state.paused) switchWeapon();
}, { passive: false });

pickupPrompt?.addEventListener("click", () => interactOrPickup());
document.getElementById("lootContinueBtn")?.addEventListener("click", () => finishLootPhase());

function setTouchButtonActive(button, active) {
  if (!button) return;
  button.classList.toggle("active", active);
}

function handleTouchButton(button) {
  if (document.body.classList.contains("settings-open")) return; // 设置/编辑时不误触
  const action = button.dataset.touchAction;
  document.body.classList.add("touch-ui");
  state.touch.active = true;
  state.touch.autoAim = true;
  if (action === "attack") {
    state.mouse.down = true;
    attack();
  }
  if (action === "skill") useSkill();
  if (action === "guard") { state.keys.add("ShiftLeft"); useDefenseAction(); }
  if (action === "switch") switchWeapon();
  if (action === "pickup") interactOrPickup();
}

function releaseTouchButton(button) {
  if (button.dataset.touchAction === "attack") state.mouse.down = false;
  if (button.dataset.touchAction === "guard") state.keys.delete("ShiftLeft");
}

for (const button of touchButtons) {
  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    button.setPointerCapture?.(event.pointerId);
    setTouchButtonActive(button, true);
    handleTouchButton(button);
  });
  button.addEventListener("pointerup", event => {
    event.preventDefault();
    setTouchButtonActive(button, false);
    releaseTouchButton(button);
  });
  button.addEventListener("pointercancel", () => {
    setTouchButtonActive(button, false);
    releaseTouchButton(button);
  });
  button.addEventListener("contextmenu", event => event.preventDefault());
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);
menuBtn?.addEventListener("click", returnToMenu);
overlayBtn.addEventListener("click", () => {
  if (state.chapterIntroPending) {
    state.chapterIntroPending = false;
    overlay.classList.add("hidden");
    openExitDoors(getRoomChoices());
    return;
  }
  if (state.upgradesPending) {
    overlay.classList.add("hidden");
    syncUi();
    upgradeList.querySelector("button")?.focus({ preventScroll: true });
    return;
  }
  if (state.pendingExit || state.roomChoicePending) {
    overlay.classList.add("hidden");
    syncUi();
    if (state.lootChoicesPending) {
      itemList.querySelector("button")?.focus({ preventScroll: true });
    } else if (state.pendingExit) {
      if (!presentPendingTalent()) openExitDoors(getRoomChoices());
    }
    return;
  }
  startGame();
});



// ---------- 设置：自定义触控布局 ----------
// 位置按画框百分比（控件中心点）保存，适配不同横屏尺寸。
const TOUCH_LAYOUT_KEY = "dungeon-six-shadows-touch-layout-v1";
const DEFAULT_TOUCH_LAYOUT = {
  version: 1,
  controls: {
    joystick: { x: 10, y: 78 },
    attack: { x: 93, y: 80 },
    skill: { x: 85, y: 56 },
    guard: { x: 81, y: 84 },
    switch: { x: 74, y: 58 },
    pickup: { x: 66, y: 84 }
  },
  scale: 1,
  opacity: 0.88
};
const cloneLayout = layout => JSON.parse(JSON.stringify(layout));
function loadTouchLayout() {
  try {
    const saved = JSON.parse(localStorage.getItem(TOUCH_LAYOUT_KEY) || "null");
    if (!saved || typeof saved !== "object") return cloneLayout(DEFAULT_TOUCH_LAYOUT);
    const layout = cloneLayout(DEFAULT_TOUCH_LAYOUT);
    for (const name of Object.keys(layout.controls)) {
      const pos = saved.controls?.[name];
      if (Number.isFinite(pos?.x) && Number.isFinite(pos?.y)) {
        layout.controls[name] = { x: clamp(pos.x, 0, 100), y: clamp(pos.y, 0, 100) };
      }
    }
    if (Number.isFinite(saved.scale)) layout.scale = clamp(saved.scale, 0.75, 1.35);
    if (Number.isFinite(saved.opacity)) layout.opacity = clamp(saved.opacity, 0.35, 1);
    return layout;
  } catch { return cloneLayout(DEFAULT_TOUCH_LAYOUT); }
}
let savedTouchLayout = loadTouchLayout();
let draftTouchLayout = cloneLayout(savedTouchLayout);
let settingsWasPaused = false;

function controlElement(name) {
  return touchControls?.querySelector(`[data-control="${name}"]`);
}
// 把中心点钳制在画框内（控件整体不超出安全区）
function clampControlPos(name, pos) {
  const el = controlElement(name);
  const frame = gameFrame?.getBoundingClientRect();
  if (!el || !frame?.width || !frame?.height) return { x: clamp(pos.x, 0, 100), y: clamp(pos.y, 0, 100) };
  const halfX = (el.offsetWidth / 2 / frame.width) * 100;
  const halfY = (el.offsetHeight / 2 / frame.height) * 100;
  return {
    x: clamp(pos.x, Math.min(halfX, 50), Math.max(100 - halfX, 50)),
    y: clamp(pos.y, Math.min(halfY, 50), Math.max(100 - halfY, 50))
  };
}
function applyTouchLayout(layout) {
  if (!touchControls) return;
  touchControls.style.setProperty("--touch-scale", String(layout.scale));
  touchControls.style.setProperty("--touch-opacity", String(layout.opacity));
  for (const [name, pos] of Object.entries(layout.controls)) {
    const el = controlElement(name);
    if (!el) continue;
    const clamped = clampControlPos(name, pos);
    el.style.left = `${clamped.x}%`;
    el.style.top = `${clamped.y}%`;
  }
}
function syncSettingsInputs() {
  const size = document.getElementById("touchSizeRange");
  const opacity = document.getElementById("touchOpacityRange");
  if (size) size.value = String(Math.round(draftTouchLayout.scale * 100));
  if (opacity) opacity.value = String(Math.round(draftTouchLayout.opacity * 100));
  const sizeValue = document.getElementById("touchSizeValue");
  const opacityValue = document.getElementById("touchOpacityValue");
  if (sizeValue) sizeValue.textContent = `${Math.round(draftTouchLayout.scale * 100)}%`;
  if (opacityValue) opacityValue.textContent = `${Math.round(draftTouchLayout.opacity * 100)}%`;
}
function openSettings() {
  if (!settingsPanel || document.body.classList.contains("settings-open")) return;
  draftTouchLayout = cloneLayout(savedTouchLayout);
  settingsWasPaused = state.paused;
  if (state.running) state.paused = true;
  resetJoystick();
  state.mouse.down = false;
  document.body.classList.add("settings-open");
  settingsPanel.classList.remove("hidden", "editing");
  document.getElementById("settingsEditHint")?.classList.add("hidden");
  syncSettingsInputs();
  applyTouchLayout(draftTouchLayout);
}
function closeSettings(save) {
  if (save) {
    savedTouchLayout = cloneLayout(draftTouchLayout);
    try { localStorage.setItem(TOUCH_LAYOUT_KEY, JSON.stringify(savedTouchLayout)); } catch { /* 存储不可用时仅本次生效 */ }
  } else {
    draftTouchLayout = cloneLayout(savedTouchLayout);
  }
  document.body.classList.remove("settings-open", "layout-editing");
  settingsPanel?.classList.add("hidden");
  settingsPanel?.classList.remove("editing");
  applyTouchLayout(savedTouchLayout);
  if (!state.pausedByRotate) state.paused = settingsWasPaused;
}
function enterLayoutEditing() {
  document.body.classList.add("layout-editing");
  settingsPanel?.classList.add("editing");
  document.getElementById("settingsEditHint")?.classList.remove("hidden");
  applyTouchLayout(draftTouchLayout);
}

// 拖拽：编辑模式下在捕获阶段接管，绝不触发攻击/技能/摇杆
let layoutDrag = null;
touchControls?.addEventListener("pointerdown", event => {
  if (!document.body.classList.contains("layout-editing")) return;
  const el = event.target.closest?.("[data-control]");
  if (!el) return;
  event.preventDefault();
  event.stopPropagation();
  const frame = gameFrame.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  layoutDrag = {
    name: el.dataset.control,
    el,
    pointerId: event.pointerId,
    offsetX: event.clientX - (rect.left + rect.width / 2),
    offsetY: event.clientY - (rect.top + rect.height / 2),
    frame
  };
  el.classList.add("dragging");
  el.setPointerCapture?.(event.pointerId);
}, true);
touchControls?.addEventListener("pointermove", event => {
  if (!layoutDrag || event.pointerId !== layoutDrag.pointerId) return;
  event.preventDefault();
  event.stopPropagation();
  const { frame } = layoutDrag;
  const pos = clampControlPos(layoutDrag.name, {
    x: ((event.clientX - layoutDrag.offsetX - frame.left) / frame.width) * 100,
    y: ((event.clientY - layoutDrag.offsetY - frame.top) / frame.height) * 100
  });
  draftTouchLayout.controls[layoutDrag.name] = pos;
  layoutDrag.el.style.left = `${pos.x}%`;
  layoutDrag.el.style.top = `${pos.y}%`;
}, true);
const endLayoutDrag = event => {
  if (!layoutDrag || event.pointerId !== layoutDrag.pointerId) return;
  event.preventDefault();
  event.stopPropagation();
  layoutDrag.el.classList.remove("dragging");
  layoutDrag = null;
};
touchControls?.addEventListener("pointerup", endLayoutDrag, true);
touchControls?.addEventListener("pointercancel", endLayoutDrag, true);
touchControls?.addEventListener("click", event => {
  if (document.body.classList.contains("layout-editing")) { event.preventDefault(); event.stopPropagation(); }
}, true);

document.getElementById("settingsBtn")?.addEventListener("click", openSettings);
document.getElementById("menuSettingsBtn")?.addEventListener("click", openSettings);
document.getElementById("editLayoutBtn")?.addEventListener("click", enterLayoutEditing);
document.getElementById("saveSettingsBtn")?.addEventListener("click", () => closeSettings(true));
document.getElementById("cancelSettingsBtn")?.addEventListener("click", () => closeSettings(false));
document.getElementById("resetLayoutBtn")?.addEventListener("click", () => {
  draftTouchLayout = cloneLayout(DEFAULT_TOUCH_LAYOUT);
  syncSettingsInputs();
  applyTouchLayout(draftTouchLayout);
});
document.getElementById("touchSizeRange")?.addEventListener("input", event => {
  draftTouchLayout.scale = clamp(Number(event.target.value) / 100, 0.75, 1.35);
  syncSettingsInputs();
  applyTouchLayout(draftTouchLayout);
});
document.getElementById("touchOpacityRange")?.addEventListener("input", event => {
  draftTouchLayout.opacity = clamp(Number(event.target.value) / 100, 0.35, 1);
  syncSettingsInputs();
  applyTouchLayout(draftTouchLayout);
});
window.addEventListener("keydown", event => {
  if (event.code === "Escape" && document.body.classList.contains("settings-open")) closeSettings(false);
});
window.addEventListener("resize", () => {
  applyTouchLayout(document.body.classList.contains("settings-open") ? draftTouchLayout : savedTouchLayout);
});
applyTouchLayout(savedTouchLayout);

// ---------- 横屏全屏 UI：摇杆 / 按钮 / 方向 ----------
if (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window) {
  document.body.classList.add("touch-ui");
}
window.addEventListener("pointerdown", event => {
  if (event.pointerType === "touch") document.body.classList.add("touch-ui");
}, { passive: true });

function resetJoystick() {
  state.joy.x = 0;
  state.joy.y = 0;
  state.joy.magnitude = 0;
  state.joy.pointerId = null;
  if (joystickKnob) joystickKnob.style.transform = "translate(-50%, -50%)";
  if (joystickBase) { joystickBase.style.left = ""; joystickBase.style.top = ""; joystickBase.style.bottom = ""; joystickBase.style.transform = ""; }
}
function updateJoystick(event) {
  const rect = joystickBase.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const radius = rect.width / 2;
  let dx = (event.clientX - cx) / radius;
  let dy = (event.clientY - cy) / radius;
  const mag = Math.hypot(dx, dy);
  if (mag > 1) { dx /= mag; dy /= mag; }
  state.joy.x = dx;
  state.joy.y = dy;
  state.joy.magnitude = Math.min(1, mag);
  joystickKnob.style.transform = `translate(calc(-50% + ${dx * radius * 0.52}px), calc(-50% + ${dy * radius * 0.52}px))`;
}
if (joystickZone) {
  joystickZone.addEventListener("pointerdown", event => {
    if (document.body.classList.contains("settings-open")) return;
    event.preventDefault();
    document.body.classList.add("touch-ui");
    state.touch.active = true;
    state.touch.autoAim = true;
    state.joy.pointerId = event.pointerId;
    joystickZone.setPointerCapture?.(event.pointerId);
    // 浮动摇杆：底座移到拇指落点（限制在左下区域内）
    const zone = joystickZone.getBoundingClientRect();
    const size = joystickBase.offsetWidth;
    const left = clamp(event.clientX - zone.left - size / 2, 6, Math.max(6, zone.width - size - 6));
    const top = clamp(event.clientY - zone.top - size / 2, 6, Math.max(6, zone.height - size - 6));
    joystickBase.style.left = `${left}px`;
    joystickBase.style.top = `${top}px`;
    joystickBase.style.bottom = "auto";
    joystickBase.style.transform = "none";
    updateJoystick(event);
  });
  joystickZone.addEventListener("pointermove", event => {
    if (event.pointerId !== state.joy.pointerId) return;
    event.preventDefault();
    updateJoystick(event);
  });
  const endJoy = event => {
    if (event.pointerId !== state.joy.pointerId) return;
    resetJoystick();
  };
  joystickZone.addEventListener("pointerup", endJoy);
  joystickZone.addEventListener("pointercancel", endJoy);
  joystickZone.addEventListener("contextmenu", event => event.preventDefault());
}

document.getElementById("fullscreenBtn")?.addEventListener("click", () => toggleFullscreen(true));
document.getElementById("menuFullscreenBtn")?.addEventListener("click", () => toggleFullscreen(true));
document.getElementById("rotateFullscreenBtn")?.addEventListener("click", () => toggleFullscreen(true));
document.getElementById("pauseBtn")?.addEventListener("click", () => { state.paused = !state.paused; });
document.getElementById("bagBtn")?.addEventListener("click", () => { renderStats(); renderInventory(); sidePanel.classList.toggle("hidden"); });
document.getElementById("sideCloseBtn")?.addEventListener("click", () => sidePanel.classList.add("hidden"));

const portraitQuery = window.matchMedia("(orientation: portrait) and (max-width: 820px)");
function handleOrientation() {
  if (portraitQuery.matches && state.running && !state.paused) {
    state.paused = true;
    state.pausedByRotate = true;
    resetJoystick();
    state.mouse.down = false;
  } else if (!portraitQuery.matches && state.pausedByRotate) {
    state.paused = false;
    state.pausedByRotate = false;
  }
}
portraitQuery.addEventListener?.("change", handleOrientation);
window.addEventListener("resize", handleOrientation);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.running) {
    state.paused = true;
    resetJoystick();
    state.mouse.down = false;
    state.keys.clear();
  }
});

renderHeroes();
state.player = makePlayer(state.selectedHero);
renderStats();
renderUpgradeChoices([]);
renderRoomChoices([]);
renderItems();
syncUi();
requestAnimationFrame(loop);
