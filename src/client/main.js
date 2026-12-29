import '@fontsource/alegreya-sans/500.css'; import '@fontsource/alegreya-sans/500-italic.css'; import '@fontsource/alegreya-sans/700.css'; import '@fontsource/grenze/600.css'; import '@fontsource/grenze/700.css'; import '@fontsource/grenze-gotisch/600.css'
import './style.css'
import { loadAssets, renderIcons, shared } from './assets.js'
import { Game, clock, DAY, NIGHTFALL, DAWN } from '../sim/game.js'
import { CHAPTERS, RUMOURS, TASKS } from '../sim/quests.js'
import { ZONES, NODES, MOBS, SKILLS, SKILL_IDS, STYLES, NPCS, GATHER, OATHS, STATIONS, RECIPES, nameOf } from '../sim/data.js'
import * as D from '../sim/data.js'; import * as Q from '../sim/quests.js'
import * as W from '../sim/world.js'
import { View } from './view.js'
import { UI, iconList } from './ui.js'
import * as A from './audio.js'
const KEY = 'hearthscape-save', SET = 'hearthscape-settings', $ = (s) => document.querySelector(s), params = new URLSearchParams(location.search)
const settings = { music: 0.5, sfx: 0.7, gfx: 'high' }; try { Object.assign(settings, JSON.parse(localStorage.getItem(SET) ?? '{}')) } catch {}
const readSave = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
let game, view, ui, icons, playing = false, bossOn = false, last = 0, saveT = 0, pathT = 0, keys = new Set()
const store = () => { if (!playing || game.f.won === 'going') return; try { localStorage.setItem(KEY, JSON.stringify(game.save())); return true } catch (e) { ui.msg('Could not save: ' + e.message, 'bad') } }
function applySettings() { A.setVolume({ music: settings.music, sfx: settings.sfx }); if (view) { view.quality = { low: 0.65, mid: 0.85, high: 1 }[settings.gfx]; const s = settings.gfx !== 'low'; if (view.sun.castShadow !== s) view.sun.castShadow = s; view.resize() } }

function screen(html) { $('.title')?.remove(); if (!html) return; const d = document.createElement('div'); d.className = 'title'; d.innerHTML = html; $('#ui').append(d); return d }
function begin(save) {
  if (view) { view.renderer.dispose(); const c = $('#world'), n = c.cloneNode(); c.replaceWith(n); shared.uSeen.value = null } removeEventListener('beforeunload', store)
  game = new Game(save); game.reveal(true); view = new View($('#world'), game); ui = new UI(game, icons, { settings, set: (k, v) => { settings[k] = v; localStorage.setItem(SET, JSON.stringify(settings)); applySettings() }, menu: (k) => { if (store()) ui.msg('Game saved.', 'good'); if (k === 'quit') { ui.close(); title() } } }); applySettings(); view.snap = true; ui.yaw = view.yaw; bind($('#world')); addEventListener('beforeunload', store)
  if (params.has('test')) { window.__hearth = { game, view, ui, W, A, D, Q, store }; import('../sim/bot.js').then((m) => (__hearth.Bot = m.Bot)) }
}
function title() {
  playing = false; keys.clear(); const save = readSave(); A.song('title'); ui.close(); $('#ui').classList.add('quiet')
  const d = screen(`<h1>Hearthscape</h1><p>Seven hearths have gone cold. One king is suspiciously warm.</p>${save ? '<button class="go" id="cont">Continue</button>' : ''}<button class="${save ? '' : 'go'}" id="new">New game</button><p class="dim" style="font-size:16px">Sound on is best. The game saves by itself in this browser.</p>`)
  d.addEventListener('pointerdown', (e) => { A.start(); if (e.target.id === 'cont') { begin(save); play() } if (e.target.id === 'new') { if (save && e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'Erase the old save and start?'; return } begin(null); play(true) } })
}
function play(fresh) {
  screen(null); playing = true; $('#ui').classList.remove('quiet'); A.song('z' + game.zone); ui.refresh()
  if (fresh) { ui.banner('Hearthvale', 'A tent, a cart, and a campfire that is nearly out', ZONES[1].color); ui.msg('Click the ground to walk, or use W A S D.', 'lore'); ui.msg('Follow the gold arrow. It always points to the next thing to do.', 'lore'); store() }
}
function ending() {
  const f = game.f, h = Math.floor(f.wonAt / 3600), m = Math.floor((f.wonAt % 3600) / 60); A.song('end')
  const d = screen(`<p class="gold">The fire goes home. Seven hearths burn, and nobody is wearing them.</p><h1 style="font-size:clamp(48px,8vw,96px)">Hearthscape is free</h1><p>${h} h ${m} min on the road. ${Object.values(f.tasks).filter((t) => t.s === 'done').length} of ${TASKS.length} quests done, ${f.deaths} falls, ${Object.keys(f.studied).length} wonders seen, ${game.p.gold} gold in your purse, total level ${SKILL_IDS.reduce((a, k) => a + game.lv(k), 0)}.</p><p>You could go home now. Or you could see what is over that hill.</p><button class="go" id="stay">Keep wandering</button><button id="ttl">Title screen</button>`)
  d.addEventListener('pointerdown', (e) => { if (e.target.id === 'stay') { view.zoomT = 8.2; ui.close(); view.dirty = true; play() } if (e.target.id === 'ttl') { store(); title() } }); store()
}

// -- what the rules tell us, shown and heard ---------------------------------------------------------------------------------
const CHIP = { wood: ['#c89a6a', '#8a5a34'], ore: ['#c8a088', '#8a8a98'], gem: ['#ffd0e0', '#a8c8ff'], flint: ['#d0d0d8', '#70707c'], fib: ['#9ad868', '#e8e0c0'], crop: ['#ffb860', '#7ac858'], herb: ['#a8e070', '#e0a8ff'], fish: ['#c8f4ff', '#7ac8f0'], crit: ['#f0e0b0', '#c8a870'], ess: ['#c0e0ff', '#fff0b0'], folk: ['#ffd850', '#f0b830'], stall: ['#ffd850', '#f0b830'] }
let hitT = 0
const tip = (k, t) => { if (!game.f.tip[k]) { game.f.tip[k] = 1; ui.msg(t, 'lore') } }
function events() {
  const p = game.p, mob = (id) => game.mobById.get(id), top = (m) => W.height(m.x, m.z) + MOBS[m.type].h
  for (const e of game.events.splice(0)) switch (e.t) {
    case 'msg': ui.msg(e.text, e.kind); break
    case 'xp': ui.drop(SKILLS[e.skill].icon, e.n, SKILLS[e.skill].color); break
    case 'level': A.fx('level'); ui.banner(`${SKILLS[e.skill].name} ${e.level}`, 'Level up', SKILLS[e.skill].color); view.burst(p.x, W.height(p.x, p.z) + 1.6, p.z, SKILLS[e.skill].color, 18, 3.4); break
    case 'item': A.fx('item'); ui.heroSplat(view, 2.2, `+${e.n} ${nameOf(e.id)}`, '#ffe9b0'); break
    case 'swing': A.fx({ wood: 'chop', ore: 'mine', gem: 'mine', flint: 'mine', fib: 'pick', crop: 'pick', herb: 'pick', ess: 'draw', folk: 'steal', stall: 'steal' }[e.kind] ?? e.kind); CHIP[e.kind].forEach((c) => view.burst(e.x, W.height(e.x, e.z) + (e.kind === 'wood' ? 1 : 0.5), e.z, c, 5)); break
    case 'spent': case 'grown': case 'box': view.dirty = true; break
    case 'attack': view.hero.play('swing'); A.fx({ melee: 'swing', ranging: 'bow', magic: 'spell' }[e.style]); hitT = { melee: 80, magic: 250 }[e.style] ?? 170 /* when the blade, bolt or arrow gets there */; if (e.style !== 'melee') view.shoot(e.id, e.style, e.tier); break
    case 'hit': { const m = mob(e.id); if (!m) break; setTimeout(() => { ui.splat(view, m.x, top(m) + 0.3, m.z, e.n + (e.eff === 'weak' ? '!' : ''), e.eff === 'weak' ? '#ffd84a' : e.eff ? '#a8a8b4' : '#fff', 0, e.eff); A.fx(e.eff === 'resist' ? 'clank' : 'hit'); const q = view.mobs.get(m.id); if (q) q.r.flash = 0.25; view.burst(m.x, top(m) * 0.6 + W.height(m.x, m.z) * 0.4, m.z, e.eff === 'weak' ? '#ffd84a' : '#ff8a6a', e.eff === 'weak' ? 8 : 4) }, hitT); if (e.eff === 'resist') tip('resist' + MOBS[m.type].weak, `It barely feels that. ${MOBS[m.type].name}: try ${STYLES[MOBS[m.type].weak].weak}. Keys 1, 2 and 3 switch weapons, or pick one in the Gear window.`); break }
    case 'acid': view.mobs.get(e.id)?.r.play('bite'); view.spit(e.id); A.fx('acid'); break
    case 'bite': view.mobs.get(e.id)?.r.play('bite'); break
    case 'hurt': if (e.n) { A.fx('hurt'); view.hero.flash = 0.25; $('#hurt').style.opacity = Math.min(0.75, 0.2 + e.n / game.maxHp); setTimeout(() => ($('#hurt').style.opacity = game.p.hp < game.maxHp * 0.3 ? 0.35 : 0), 160) } ui.heroSplat(view, 1.9, e.n ? '-' + e.n : 'dodge', e.n ? '#ff6a50' : '#a8d8ff'); if (p.hp < game.maxHp * 0.6) tip('eat', 'You are hurt. Press F to eat, and keep some roast fish on you.'); break
    case 'caught': A.fx('caught'); { const c = [...view.clerk.values()].sort((a, b) => a.root.position.distanceTo(view.hero.root.position) - b.root.position.distanceTo(view.hero.root.position))[0]; if (c) { c.angry = 2.4; c.play('swing') } } if (e.fine) setTimeout(() => ui.heroSplat(view, 2.4, `-${e.fine} gold`, '#ffb040'), 250); tip('caught', 'That happens. A higher Thieving level and a good cloak make it happen less.'); break
    case 'ward': A.fx('ward'); view.shake = 0.3; ui.banner(`Weak to ${STYLES[e.weak].weak}`, 'His ward has shifted', '#d08aff'); break
    case 'town': ui.banner(ZONES[e.z].town, `Home of ${ZONES[e.z].folk}`, ZONES[e.z].color); if (e.z === 1) tip('town', 'Every town has a forge, a range, a workbench, an altar, a still and a bank. People with a mark over their head have quests.'); store(); break
    case 'rested': $('#ui').classList.add('sleep'); setTimeout(() => $('#ui').classList.remove('sleep'), 900); break
    case 'heal': ui.heroSplat(view, 1.9, '+' + e.n, '#9be36a'); break
    case 'death': { const m = mob(e.id), q = view.mobs.get(e.id); if (q) q.dying = 0.01; A.fx('death'); view.burst(m.x, top(m) * 0.7 + W.height(m.x, m.z) * 0.3, m.z, '#e8d8b0', 12, 3); if (MOBS[m.type].boss) { view.shake = 0.8; A.fx('built'); ui.banner(MOBS[m.type].name, 'Defeated') } break }
    case 'aggro': { const M = MOBS[mob(e.id).type]; if (M.boss) { A.fx('roar'); view.shake = 0.7; ui.banner(M.name, `Weak to ${STYLES[game.ward(mob(e.id))[0]].weak}. Move when the ground turns red.`, '#ff7a5a') } tip('red', 'Every creature has a big attack. When the ground turns red, move off it at once: it takes a huge bite out of your health. Only one creature fights you at a time.'); break }
    case 'boom': A.fx('boom'); view.shake = e.hit ? 0.7 : 0.25; for (let i = 0; i < 10; i++) { const on = e.len ? Math.random() * e.len : 0, x = e.x + Math.sin(e.dir ?? 0) * on + (Math.random() - 0.5) * e.r * 1.5, z = e.z + Math.cos(e.dir ?? 0) * on + (Math.random() - 0.5) * e.r * 1.5; view.burst(x, W.height(x, z) + 0.2, z, e.acid ? '#a8f04a' : '#ff9a5a', 2, 3) } break
    case 'sound': A.fx(e.s); break
    case 'built': { view.dirty = true; A.fx('hearth'); const s = W.towns[e.z].slots.hearth; view.shake = 0.35; if (e.kind !== 'oath') { const q = W.towns[e.z].slots.portal; for (const c of ['#9ad8ff', '#6a8aff', '#fff']) view.burst(q.x, W.height(q.x, q.z) + 1.2, q.z, c, 12, 4) } for (const c of ['#ffe08a', '#ff9a3a', '#fff', ZONES[e.z].color]) view.burst(s.x, W.height(s.x, s.z) + 1, s.z, c, 12, 5); ui.close(); if (e.kind === 'oath') ui.banner(OATHS[e.z], `${ZONES[e.z].town} stands with you. ${Object.keys(game.f.oaths).length} of 7 nations.`, ZONES[e.z].color); else { ui.banner(`The hearth of ${ZONES[e.z].town}`, `Burns again. ${Object.keys(game.f.hearths).length} of 7.`, '#ffb04a'); tip('hearth', 'That is a portal opening. Once two hearths are lit you can step between them, and R brings you home from anywhere.') } store(); break }
    case 'made': A.fx('made'); break
    case 'gear': view.suit(); break
    case 'talk': ui.open('talk', e.id); break
    case 'station': station(e); break
    case 'gate': view.dirty = true; A.fx('gate'); view.shake = 0.5; store(); break
    case 'zone': A.song('z' + e.z); if (playing) { ui.banner(ZONES[e.z].name, ZONES[e.z].theme, ZONES[e.z].color); if (e.first) store() } break
    case 'step': A.fx(e.chapter ? 'chapter' : 'step'); ui.msg(`Done: ${e.done.title}.`, 'good'); if (e.chapter) setTimeout(() => { ui.banner(`Chapter ${e.chapter}`, CHAPTERS[e.chapter]) }, 900); ui.refresh(); store(); if (e.done.id === 'flax') tip('skills', 'Click any skill to see everything it can make, now and later. Some steps ask for skill levels too.'); if (e.next?.id === 'oath1') tip('gold', 'Oaths cost gold. Sell what you make, do quests for people, or lighten a tax clerk.'); break
    case 'task': if (e.s === 'done') { A.fx('task'); store() } break
    case 'lock': ui.close(); if (e.steal) { A.fx('ui'); tip('steal', 'Click or press Space as the hand crosses the gold. Miss, and you are caught. A pocket holds three picks, then its owner is wary for a while.'); break } tip('lock', 'Two notches to a lock. Press as the pick crosses the gold. Miss, and the trap goes off.'); break
    case 'notch': A.fx('mine'); break
    case 'jam': A.fx('caught'); view.shake = 0.35; break
    case 'beamed': view.arrive(); view.snap = true; view.dirty = true; view.burst(p.x, W.height(p.x, p.z) + 1, p.z, '#9ad8ff', 22, 3); store(); break
    case 'died': hold = null; view.snap = true; view.dirty = true; ui.close(); A.fx('died'); ui.banner('You fell', e.lost ? 'The hearthfire pulled you home. Your materials are in a marked heap where you dropped them.' : 'The hearthfire pulled you home.', '#ff8a70'); store(); break
    case 'won': { const c = clock(game.time); game.time += (c.dark ? c.left : c.left + (DAWN - NIGHTFALL) * DAY) - 24 } A.song(null); A.fx('dawn'); $('#ui').classList.add('quiet'); playing = false; if (view.fp) view.firstPerson(false); view.release(ending); break
  }
}
function station({ zone, st }) {
  const n = game.guide(); if (n?.do === 'craft' && RECIPES[n.id].at === st) ui.sel = n.id
  if (st === 'portal') { if (game.f.hearths[zone]) return ui.open('map'); ui.msg('The portal is dark. Light the hearth in the square to wake it.', 'bad'); A.fx('full'); return }
  if (st === 'hearth') return ui.open(st, zone); if (st === 'bank' || st === 'pets') return ui.open(st); ui.open('station', st)
}

// -- the way to where the guide points: the arrow and the minimap follow it -------------------------------------------------------------------------------------
const REACH = { study: 4.8, gate: 2.8, crown: 2.4, box: 1.8, grave: 1.5, talk: 1.9 }
/** How close you need to get to what the guide points at. Big solid things cannot be walked into. */
const reachOf = (n) => (ui.route?.via || !n ? 1.5 : n.do === 'craft' && n.build ? 2.4 : n.do === 'gather' && n.type.startsWith('fish') ? 2.2 : (REACH[n.do] ?? 1.6))
function guidePath(dt) {
  pathT -= dt; const to = ui.to, p = game.p
  if (!to) { ui.path = null; ui.steerPt = null; return }
  if (pathT <= 0 || ui.pathTo !== to.x + ',' + to.z) { pathT = 1.6; ui.pathTo = to.x + ',' + to.z; const leg = W.legs(p, to)[0] ?? to; ui.path = Math.hypot(leg.x - p.x, leg.z - p.z) < 1.5 ? [] : W.findPath(p.x, p.z, leg.x, leg.z, leg === to ? reachOf(ui.next) : 2.8) ?? null }
  // forget the part already walked
  if (ui.path?.length) { let k = 0, b = 1e9; for (let i = 0; i < Math.min(24, ui.path.length); i++) { const d = Math.hypot(ui.path[i][0] - p.x, ui.path[i][1] - p.z); if (d < b) { b = d; k = i } } if (k) ui.path.splice(0, k); if (b > 4) pathT = Math.min(pathT, 0.25) }
  let x = p.x, z = p.z, run = 0; ui.steerPt = null; for (const [a, b] of ui.path ?? []) { run += Math.hypot(a - x, b - z); x = a; z = b; if (run > 9) { ui.steerPt = { x, z }; break } }
}

// -- input ------------------------------------------------------------------------------------------------------------------------------
const foe = (o) => { const m = MOBS[o.type], [w] = game.ward(o), s = game.p.style; return ['Attack', m.name, `level ${m.level}, <i class="${s === w ? 'good' : ''}">weak to ${STYLES[w].weak}</i>`] }
const NAME = { fight: foe, talk: (o) => ['Talk to', NPCS[o.id].name], chat: (o) => ['Talk to', { 1: 'a villager', 2: 'an elf', 3: 'a goblin', 4: 'a dwarf', 5: 'a hobgoblin', 6: 'a giant', 7: 'a rebel' }[o.n.zone]], study: (o) => ['Study', W.LM_NAME[o.id]], box: () => ['Open', 'royal strongbox'], gate: () => ['Open', 'the way through'], grave: () => ['Recover', 'your materials'], gather: (o) => { const d = NODES[o.type], why = game.gatherBlock(o); return [GATHER[d.kind].verb, d.name.toLowerCase(), why ? `<i class="bad">${why.split('.')[0]}</i>` : d.skill === 'thieving' ? (o.back ? `<i class="bad">${d.kind === 'folk' ? 'pockets empty' : 'empty'}, ${Math.ceil(o.back - game.time)}s</i>` : `${o.left} ${o.left === 1 ? 'pick' : 'picks'} left`) : `${SKILLS[d.skill].name} ${d.level}`] }, station: (o, id) => { const [z, k] = id.split(':'); return k === 'hearth' ? (game.f.hearths[z] ? ['Visit', 'the hearth'] : ['Light', 'the hearth']) : k === 'portal' ? ['Use', 'portal', game.f.hearths[z] ? '' : 'dark until the hearth is lit'] : [k === 'pets' ? 'Visit' : 'Use', k === 'pets' ? 'the pet house' : z === '0' ? 'campfire' : STATIONS[k].name.toLowerCase()] } }
/** People passing the time of day. */
function chat(f) { const l = RUMOURS[f.n.zone]; f.i = ((f.i ?? (Math.random() * l.length) | 0) + 1) % l.length; f.line = l[f.i]; f.say = 4.5; A.fx('chat') }
function walkTo(mx, my) { const [x, z] = view.ground(mx, my); game.moveTo(x, z); view.click.position.set(x, Math.max(W.WATER, W.height(x, z)) + 0.06, z); view.clickT = 0 }
// Holding the button down on open ground leads you after the pointer. A quick click still just walks there.
let hold = null, glance = null
/** Through the hero's own eyes, dragging looks around and a click that stays put does what it always does. */
addEventListener('pointermove', (e) => { const l = glance; if (!l || l.id !== e.pointerId) return; if (e.pointerType === 'mouse' && !e.buttons) { glance = null; return } const dx = e.clientX - l.x, dy = e.clientY - l.y; if (!l.on && Math.hypot(dx, dy) < 5) return; l.on = true; l.x = e.clientX; l.y = e.clientY; view.turnHead(dx * 0.0045, dy * 0.0038) })
addEventListener('pointerup', (e) => { const l = glance; if (l?.id !== e.pointerId) return; glance = null; if (!l.on && !l.b && playing && view.fp) tap(l.x, l.y) }); addEventListener('pointercancel', () => (glance = null)); addEventListener('blur', () => (glance = null))
const HOLD = 0.2, letGo = (e) => { if (!hold || (e && e.pointerId !== hold.id)) return; const h = hold; hold = null; if (h.t < HOLD || !playing) return; game.setSteer(0, 0); if (e?.type === 'pointerup') walkTo(h.x, h.y); else game.stop() }
addEventListener('pointermove', (e) => { if (hold?.id !== e.pointerId) return; if (e.pointerType === 'mouse' && !(e.buttons & 1)) return letGo({ type: 'lost', pointerId: e.pointerId }); hold.x = e.clientX; hold.y = e.clientY })
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo); addEventListener('blur', () => letGo())
function lead(dt) {
  if (!hold) return false; if (ui.modal) { letGo(); return false } if ((hold.t += dt) < HOLD) return false
  const p = game.p, y = W.height(p.x, p.z), [fx, fy] = view.project(p.x, y, p.z), hy = view.project(p.x, y + 1.7, p.z)[1] // pointing at yourself means stand still
  if (Math.hypot(hold.x - fx, hold.y - Math.max(hy, Math.min(fy, hold.y))) < 24) game.stop(); else game.follow(...view.ground(hold.x, hold.y)); return true
}
/** Do whatever a click there means. True when it was only open ground. */
function tap(x, y) {
  const h = view.pick(x, y); if (h?.kind === 'chat') { chat(h.o); if (Math.hypot(h.o.x - game.p.x, h.o.z - game.p.z) > 4) game.moveTo(h.o.x, h.o.z); return false } if (h) { game.use(h.kind, h.id); view.ring.position.set(h.o.x, Math.max(W.WATER, W.height(h.o.x, h.o.z)) + 0.06, h.o.z); return false }
  walkTo(x, y); return true
}
function bind(c) {
  c.addEventListener('pointerdown', (e) => {
    if (!playing) return; if (view.fp) { A.start(); $('#menu')?.remove(); glance = { x: e.clientX, y: e.clientY, id: e.pointerId, b: e.button }; return } if (e.button) return
    A.start(); $('#menu')?.remove(); if (tap(e.clientX, e.clientY)) hold = { x: e.clientX, y: e.clientY, id: e.pointerId, t: 0 }
  })
  c.addEventListener('wheel', (e) => { if (!view.fp) view.zoomT = Math.max(5.5, Math.min(8.7, view.zoomT * (e.deltaY > 0 ? 1.1 : 0.9))) }, { passive: true }); c.addEventListener('contextmenu', (e) => e.preventDefault())
}
addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.code === 'KeyP') { e.preventDefault(); if (!playing || e.repeat) return; hold = glance = null; game.setSteer(0, 0); ui.close(); view.firstPerson(); A.fx('page'); if (view.fp) ui.msg('Through your own eyes. Drag to look around.', 'good'); return }
  if (!playing || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (e.target.tagName === 'INPUT' && k !== 'escape') return; if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys.add(k); if (ui.modal) ui.close(); return } if (e.repeat) return
  const F = { ' ': () => game.pick(), f: () => game.eat(), 1: () => game.setStyle('melee'), 2: () => game.setStyle('ranging'), 3: () => game.setStyle('magic'), l: () => ui.open('quests'), m: () => ui.open('map'), escape: () => (ui.modal ? ui.close() : ui.open('set')), i: () => (ui.tab = 'pack'), g: () => (ui.tab = 'gear'), k: () => (ui.tab = 'skills') }; if (F[k]) { e.preventDefault(); A.start(); F[k](); ui.refresh() }
})
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear()); document.addEventListener('visibilitychange', () => { if (document.hidden) store() })
function steer(dt) { if (view.fp) { const q = (keys.has('arrowright') ? 1 : 0) - (keys.has('arrowleft') ? 1 : 0); if (q) view.turnHead(q * dt * 2.2, 0) } const on = (a, b) => keys.has(a) || (keys.has(b) && !(view.fp && b.length > 9 && b !== 'arrowdown')), u = (on('w', 'arrowup') ? 1 : 0) - (on('s', 'arrowdown') ? 1 : 0), r = (on('d', 'arrowright') ? 1 : 0) - (on('a', 'arrowleft') ? 1 : 0); if (u || r) { const s = Math.sin(view.yaw), c = Math.cos(view.yaw); hold = null; game.setSteer(-s * u + c * r, -c * u - s * r) } else if (lead(dt)) return; else if (game.steer) game.setSteer(0, 0) }
function hover() {
  const el = $('#hover'), over = playing && !ui.modal && document.elementFromPoint(ui.mx ?? 0, ui.my ?? 0)?.id === 'world', h = over ? view.pick(ui.mx, ui.my) : null, a = game.act, t = h?.o ?? (a?.o && a.kind !== 'talk' ? a.o : null); $('#world').style.cursor = h ? 'var(--hand)' : ''
  if (h) { const [v, n, x] = NAME[h.kind](h.o, h.id); ui.paint(el, `${v} ${n}${x ? ` <span>${x}</span>` : ''}`); el.style.transform = `translate(${Math.min(ui.mx + 16, innerWidth - el.offsetWidth - 6)}px,${ui.my + 14}px)` } else ui.paint(el, '')
  view.ring.visible = !!t && playing && NODES[t.type]?.kind !== 'crit' /* prey is chased, not circled */; if (t) { view.ring.position.set(t.x, Math.max(W.WATER, W.height(t.x, t.z)) + 0.06, t.z); view.ring.scale.setScalar(a?.kind === 'fight' || h?.kind === 'fight' ? (MOBS[t.type]?.r ?? 0.5) * 2 : 1.4) }
}
let hv = 0
function tick(now) {
  requestAnimationFrame(tick); let dt = Math.min(0.1, (now - last) / 1000 || 0); last = now
  if (playing) { steer(dt); let t = dt; while (t > 0) { const s = Math.min(0.04, t); game.step(s); t -= s } window.__hearthStep?.(dt); if (game.seenDirty) ui.fogMap(); events(); if ((saveT += dt) > 20) { saveT = 0; store() } const b = game.mobs.some((m) => m.aggro && !m.dead && MOBS[m.type].boss); if (b !== bossOn) { bossOn = b; A.song(b ? 'boss' : 'z' + game.zone) } ui.frameTick(dt, view); guidePath(dt); if (++hv % 3 === 0) hover() }
  view.frame(dt)
}
const load = screen; { const d = load('<h1>Hearthscape</h1><p id="lt">Unrolling the map</p><div class="bar"><i style="width:0"></i></div>'); await loadAssets((k) => (d.querySelector('i').style.width = k * 100 + '%')); d.querySelector('#lt').textContent = 'Waking the villagers'; await new Promise((r) => setTimeout(r, 30)) }
icons = renderIcons(iconList(), 88); begin(readSave()); title(); requestAnimationFrame(tick)
