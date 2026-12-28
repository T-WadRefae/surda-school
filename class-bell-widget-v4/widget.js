// جرس الحصة: لوحة مرسومة لكل مادة، سماؤها حسب الطقس، وعليها الحصة الحالية والعد التنازلي للجرس وحصص اليوم.
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([k, s]) => [k, s.default]));
// من start.js كما هي
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const line = (width = 2, dash, cap = StrokeCap.Round) => ({ style: Stroke({ width, cap, ...(dash ? { pathEffect: PathEffect.dashPathEffect(dash) } : {}) }) });
const paint = (d, parts) => parts.flat(20).forEach(part => part && part(d));
const oval = (x, y, w, h, color, more) => d => d.drawOval({ color, topLeft: Offset(x, y), size: Size(w, h), ...more });
const rect = (x, y, w, h, color, r = 0, more) => d => d.drawRoundRect({ color, topLeft: Offset(x, y), size: Size(w, h), cornerRadius: CornerRadius(Math.min(r, w / 2, h / 2)), ...more });
const cloud = (x, y, w, color) => { const r = (left, top, wide, high = wide) => Rect(x + w * left, y + w * top, x + w * (left + wide), y + w * (top + high)); return d => d.drawPath({ color, path: Path().addRect(r(0.15, 0.2, 0.7, 0.3)).addOval(r(0, 0.2, 0.3)).addOval(r(0.7, 0.2, 0.3)).addOval(r(0.16, 0, 0.42)).addOval(r(0.48, 0.08, 0.32)) }); };
const draw = (steps, w, h, color, more) => d => d.drawPath({ path: Path(steps.map(([k, ...v]) => k + v.map((n, i) => Math.round(n * (i % 2 ? h : w) * 100) / 100).join(" ")).join("")), color, ...more });
// نص بحجم يتكيّف مع المساحة: بلا fontSize حتى لا يلغي autoSize
const auto = (text, m, min, max, weight, color, lines = 1, align, family) => Text(String(text), m, { fontWeight: weight, color, fontFamily: family, letterSpacing: 0, maxLines: lines, textAlign: align, overflow: TextOverflow.Ellipsis, autoSize: TextAutoSize.StepBased({ minFontSize: min, maxFontSize: max }) });
const fitSize = (text, room, most = 34, least = 13) => { const w = [...String(text)].reduce((a, c) => a + (/[a-z .,:]/.test(c) ? 0.52 : 0.6), 0); return [48, 40, 34, 28, 20, 17, 15, 13].find(s => s <= most && w * s <= room * 0.95) ?? least; };
const trim = (text, max) => { const t = String(text).trim(); if (t.length <= max) return t; const cut = t.slice(0, max), sp = cut.lastIndexOf(" "); return sp > 6 ? cut.slice(0, sp) : cut; };

// الحبر والسماء. السماء من الطقس، والتلال والرمز من المادة.
const INK = P("#FFFFFF", "#F2F7FF"), SOFT = P("#DCE7F5", "#BFD0E4"), MUTED = P("#CBD9EA", "#A6B9D0");
const TRACK = Color(0x3DFFFFFF), SUNC = Color(0xFFFFD36B), MOON = Color(0xFFF2E6C8), CLOUDC = Color(0xE6F3F7FC), CLOUD2 = Color(0x99DCE6F2), WET = Color(0xCCCFE4F5);
const SKY = { clear: [P("#17589F", "#0C2A52"), P("#0C2A54", "#061529")], night: [P("#0F1C38", "#080F20"), P("#060C1C", "#03060F")], partly: [P("#235C85", "#102A3E"), P("#102E45", "#071521")], cloud: [P("#3E4858", "#161B23"), P("#232A36", "#0C1016")], fog: [P("#444C5C", "#181D25"), P("#272D38", "#0D1117")], drizzle: [P("#1F4761", "#0C1F2D"), P("#102736", "#060F17")], rain: [P("#1B4058", "#0A1B28"), P("#0E2433", "#050D14")], snow: [P("#325C75", "#112530"), P("#1A3747", "#08141B")], storm: [P("#282B4A", "#101224"), P("#15172E", "#070812")] };
const SCRIM = [[0, Color(0xD9050A14)], [0.46, Color(0x59050A14)], [1, Color(0xCC050A14)]];
// لكل مادة: اللون الفاعل، التل البعيد، التل القريب، ورمز اللوحة
const SUB = { "رياضيات": ["#FFC24D", "#5A6AA8", "#33406E", "math"], "لغة عربية": ["#FFB0A0", "#9A4A6E", "#5E2A42", "pen"], "علوم": ["#7FD9B0", "#2F8673", "#1B5047", "flask"], "كيمياء": ["#7FD9B0", "#2F8673", "#1B5047", "flask"], "فيزياء": ["#86D2E6", "#2E7C99", "#1A4B5E", "flask"], "أحياء": ["#8FD98F", "#3C8A58", "#235236", "flask"], "لغة إنجليزية": ["#D0BBFF", "#6A58A0", "#3F3366", "book"], "تربية إسلامية": ["#8FD98F", "#2F8056", "#1C4D34", "mosque"], "تاريخ": ["#E6C58A", "#8A6A42", "#53402A", "columns"], "جغرافيا": ["#86D2E6", "#2E7C99", "#1A4B5E", "globe"], "حاسوب": ["#A8C4FF", "#3F5B9E", "#263A68", "monitor"], "رياضة": ["#FFB36B", "#A6683A", "#653E22", "ball"], "فنون": ["#FFA8D4", "#8A4172", "#532646", "palette"] };
const FALLBACK = ["#8CCBFF", "#3C5E8E", "#24395A", "globe"];
const SILINK = Color(0xF0101A28);
const subOf = name => SUB[name] ?? FALLBACK;
const SIL = {
  math: [[0, "M8 100L40 38L72 100Z"], [1, "M94 84A16 16 0 1 1 62 84A16 16 0 1 1 94 84Z"]],
  flask: [[0, "M38 20L38 50L16 94Q12 100 24 100L76 100Q88 100 84 94L62 50L62 20Z"], [1, "M32 10L68 10L68 22L32 22Z"]],
  book: [[0, "M50 32L12 42L12 96L50 86Z"], [1, "M50 32L88 42L88 96L50 86Z"]],
  mosque: [[0, "M24 100L24 58Q24 28 50 28Q76 28 76 58L76 100ZM80 100L80 44L92 44L92 100Z"], [1, "M86 30L94 44L78 44Z"]],
  columns: [[0, "M14 100L14 46L26 46L26 100ZM44 100L44 46L56 46L56 100ZM74 100L74 46L86 46L86 100ZM6 100L94 100L94 92L6 92Z"], [1, "M6 46L94 46L94 34L6 34Z"]],
  globe: [[0, "M92 58A34 34 0 1 1 24 58A34 34 0 1 1 92 58Z"], [1, "M24 58Q58 74 92 58Q58 42 24 58Z"]],
  monitor: [[0, "M10 22L90 22L90 74L10 74ZM42 74L58 74L58 92L42 92ZM26 92L74 92L74 100L26 100Z"], [1, "M20 30L80 30L80 66L20 66Z"]],
  ball: [[0, "M90 64A32 32 0 1 1 26 64A32 32 0 1 1 90 64Z"], [1, "M34 44Q58 64 34 84Q22 64 34 44ZM82 44Q94 64 82 84Q58 64 82 44Z"]],
  palette: [[0, "M50 24Q92 24 92 58Q92 78 70 78Q58 78 58 88Q58 100 44 100Q8 100 8 62Q8 24 50 24Z"], [1, "M34 44A8 8 0 1 1 18 44A8 8 0 1 1 34 44ZM54 38A8 8 0 1 1 38 38A8 8 0 1 1 54 38ZM76 50A8 8 0 1 1 60 50A8 8 0 1 1 76 50Z"]],
  pen: [[0, "M62 14L86 30L40 96L22 84Z"], [1, "M22 84L40 96L10 100Z"]],
};
const silhouette = (name, s, tones, m = M) => Canvas(m.size(s), { viewport: [100, 100] }, d => (SIL[name] ?? []).forEach(([t, p]) => d.drawPath({ path: Path(p), color: tones[t] })));
const FAR = [["M", 0, 0.6], ["Q", 0.22, 0.44, 0.45, 0.58], ["Q", 0.7, 0.74, 1, 0.54], ["L", 1, 1], ["L", 0, 1], ["Z"]];
const NEAR = [["M", 0, 0.78], ["Q", 0.3, 0.63, 0.58, 0.79], ["Q", 0.8, 0.91, 1, 0.8], ["L", 1, 1], ["L", 0, 1], ["Z"]];

// الجدول الأسبوعي: 0 الأحد … 6 السبت. الأوقات تُحسب من الإعدادات.
// الجدول: ما يكتبه المعلم لكل يوم. قبل الكتابة: ست حصص بلا أسماء من الأحد إلى الخميس.
const BLANK = ["", "", "", "", "", ""];
const weekOf = (ctx, d) => { const w = ctx.state.week, v = w ? w[d] : null; return Array.isArray(v) ? v : d <= 4 ? BLANK : []; };
const DAYKEY = { "الاحد": 0, "الأحد": 0, "احد": 0, "أحد": 0, "الاثنين": 1, "الإثنين": 1, "اثنين": 1, "إثنين": 1, "التنين": 1, "الثلاثاء": 2, "ثلاثاء": 2, "الاربعاء": 3, "الأربعاء": 3, "اربعاء": 3, "أربعاء": 3, "الخميس": 4, "خميس": 4, "الجمعة": 5, "جمعة": 5, "السبت": 6, "سبت": 6 };
const dayOf = word => { const k = String(word).replace(/[^\u0600-\u06FF]/g, ""); return k in DAYKEY ? DAYKEY[k] : null; };
const NUM = "٠١٢٣٤٥٦٧٨٩", digits = n => String(n).split("").map(c => NUM[+c]).join("");
const WEST = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
const plain = t => String(t).replace(/[٠-٩]/g, c => WEST[c]);
const clamp = (n, lo, hi, fb) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fb);
// أوقات الحصص: ما لُصق من لوحة المعلم، وإلا الإعدادات.
const timesOf = ctx => { const s = settingsOf(ctx), t = ctx.state.times;
  return t ? t : { first: String(s.first), len: +s.periodMin, gap: +s.breakMin, rec: RECESS[s.recess] ?? [0, 0] }; };
const PLACES = { "رام الله": [31.9, 35.2], "نابلس": [32.22, 35.26], "الخليل": [31.53, 35.1], "القدس": [31.78, 35.22], "بيت لحم": [31.7, 35.2], "جنين": [32.46, 35.3], "طولكرم": [32.31, 35.03], "غزة": [31.5, 34.47], "عمّان": [31.95, 35.93], "القاهرة": [30.04, 31.24], "دبي": [25.2, 55.27], "الرياض": [24.71, 46.68] };
const RECESS = { "بعد الحصة ٣ · ٢٠ د": [3, 20], "بعد الحصة ٣ · ٣٠ د": [3, 30], "بعد الحصة ٤ · ٢٠ د": [4, 20], "بعد الحصة ٤ · ٣٥ د": [4, 35], "بعد الحصة ٥ · ٣٠ د": [5, 30], "بدون استراحة طويلة": [0, 0] };
const SHORT = { "لغة عربية": "عربي", "لغة إنجليزية": "إنجليزي", "تربية إسلامية": "إسلامية", "جغرافيا": "جغرافيا", "رياضيات": "رياضيات" };
const shortOf = name => SHORT[name] ?? name;
const ORD = ["الأولى", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة", "الثامنة"];
const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const WORDS = c => (c === 0 ? "صافٍ" : c === 1 ? "صافٍ غالباً" : c === 2 ? "غائم جزئياً" : c === 3 ? "غائم" : c <= 48 ? "ضباب" : [56, 57, 66, 67].includes(c) ? "مطر متجمد" : c <= 57 ? "رذاذ" : c <= 67 ? "مطر" : c <= 77 ? "ثلج" : c <= 82 ? "زخات" : c <= 86 ? "زخات ثلجية" : "عاصفة رعدية");
const skyKind = c => (c === 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "snow" : c >= 95 ? "storm" : "rain");
const unitOf = ctx => (ctx.units ? ctx.units.temperature : "celsius");
const hoursOf = ctx => (ctx.units ? ctx.units.hours : 24);
const isF = ctx => (ctx.state.unit ?? unitOf(ctx)) === "fahrenheit";
const clockAt = (ms, ctx) => { const d = new Date(ms), h = d.getHours(), m = String(d.getMinutes()).padStart(2, "0");
  return hoursOf(ctx) === 12 ? (h % 12 || 12) + ":" + m + (h < 12 ? " ص" : " م") : String(h).padStart(2, "0") + ":" + m; };
const ltr = node => CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Ltr), node);

const planOf = (ctx, k) => { const s = settingsOf(ctx), d = new Date(ctx.now); d.setDate(d.getDate() + k); d.setHours(0, 0, 0, 0);
  const subs = weekOf(ctx, d.getDay()), v = timesOf(ctx), hm = v.first.split(":"), rec = v.rec;
  let t = d.getTime() + (+hm[0] * 60 + +hm[1]) * 60000;
  return subs.map((name, i) => { const from = t, to = from + v.len * 60000;
    t = to + (i + 1 === rec[0] ? rec[1] : v.gap) * 60000; return { i, name, from, to }; }); };
const nowState = ctx => { for (let k = 0; k < 8; k++) { const plan = planOf(ctx, k);
    if (!plan.length || ctx.now >= plan[plan.length - 1].to) continue;
    const cur = plan.find(p => ctx.now >= p.from && ctx.now < p.to);
    if (cur) return { kind: "in", p: cur, plan, k, until: cur.to, from: cur.from };
    const next = plan.find(p => p.from > ctx.now), prev = plan.filter(p => p.to <= ctx.now).pop();
    return { kind: k === 0 ? (prev ? "break" : "before") : "day", p: next, plan, k, until: next.from, from: prev ? prev.to : next.from - 1800000 }; }
  return { kind: "none", plan: [], k: 0 }; };
const leftOf = (s, ctx) => (s.until ? Math.max(0, Math.round((s.until - ctx.now) / 60000)) : 0);
const progressOf = (s, ctx) => (s.until && s.until > s.from ? Math.min(1, Math.max(0.02, (s.until - ctx.now) / (s.until - s.from))) : 1);
const labelOf = (s, ctx) => (s.kind === "in" ? "الحصة " + (ORD[s.p.i] ?? s.p.i + 1) : s.kind === "break" ? "استراحة" : s.kind === "before" ? "قبل الدوام" : s.kind === "day" ? (s.k === 1 ? "غداً" : WEEKDAYS[new Date(s.until).getDay()]) : "لا حصص اليوم");

widget = {
  initialState: { w: null, unit: null, week: null, times: null },
  settings: {
    teacher: { title: "اسم المعلم", type: "text", default: "أ. وَد رفاعي" },
    city: { title: "المدينة", type: "list", choices: Object.keys(PLACES), default: "رام الله", reload: true },
    first: { title: "بداية الحصة الأولى", type: "list", choices: ["07:00", "07:15", "07:30", "07:45", "08:00", "08:15", "08:30"], default: "08:00" },
    periodMin: { title: "مدة الحصة (دقيقة)", type: "number", min: 20, max: 60, step: 5, default: 40 },
    breakMin: { title: "بين الحصص (دقيقة)", type: "number", min: 0, max: 30, step: 5, default: 5 },
    recess: { title: "الاستراحة الطويلة", type: "list", choices: Object.keys(RECESS), default: "بعد الحصة ٤ · ٣٥ د" },
  },
  perSettings: ["w"],
  refreshMinutes: 30,
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
    unit(ctx) { ctx.state.unit = isF(ctx) ? "celsius" : "fahrenheit"; },
    // نص المعلم أو سطر اللوحة: يوم ومواده، أو كل الأيام مفصولة بفاصلة منقوطة، أو سطر الأوقات.
    setDay(ctx, a) { const parts = plain(String((a && a.text) || "")).split(/[;\u061B\n]+/).map(t => t.trim()).filter(Boolean);
      let week = { ...(ctx.state.week || {}) }, times = ctx.state.times, hits = 0;
      for (const part of parts) { const m = part.match(/^([^\s،,:|]+)\s*[:،,|]?\s*([\s\S]*)$/);
        if (!m) continue;
        const head = m[1].replace(/[^\u0600-\u06FFa-zA-Z]/g, ""), rest = (m[2] || "").trim();
        if (head === "وقت" || head === "الوقت" || head === "time") {
          if (/^(افتراضي|الافتراضي|default|reset)/.test(rest)) { times = null; hits++; continue; }
          const v = rest.match(/^(\d{1,2}):(\d{2})\s+(\d{1,3})\s+(\d{1,3})(?:\s+(\d{1,2})[-x\u0640]?(\d{1,3}))?/);
          if (!v) continue;
          times = { first: clamp(+v[1], 0, 23, 8) + ":" + (clamp(+v[2], 0, 59, 0) + 100).toString().slice(1),
            len: clamp(+v[3], 10, 90, 40), gap: clamp(+v[4], 0, 60, 5), rec: [clamp(+v[5], 0, 10, 0), clamp(+v[6], 0, 120, 0)] };
          hits++; continue; }
        const d = dayOf(head);
        if (d === null) continue;
        let subs = rest ? rest.split(/[،,|]+/).map(t => t.trim().slice(0, 24)).filter(t => t && t !== "-" && t !== "—") : [];
        if (subs.length === 1 && /\s/.test(subs[0])) subs = subs[0].split(/\s+/).filter(Boolean);
        week[d] = subs.slice(0, 10); hits++; }
      if (!hits) throw new Error("ابدأ باسم اليوم، مثل: الأحد، رياضيات، علوم");
      ctx.state.week = week; ctx.state.times = times; },
  },
  leftOut: { small: ["refresh"] },
  async load(ctx) {
    const at = PLACES[settingsOf(ctx).city] ?? PLACES["رام الله"];
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + at[0].toFixed(2) + "&longitude=" + at[1].toFixed(2) + "&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=1&timezone=auto");
    if (!r.ok) throw new Error("HTTP " + r.status);
    const d = await r.json();
    ctx.state.w = { temp: d.current.temperature_2m, code: d.current.weather_code, day: d.current.is_day === 1, hi: d.daily.temperature_2m_max[0], lo: d.daily.temperature_2m_min[0] };
  },
  timeline(ctx) {
    const marks = [];
    for (let k = 0; k < 3 && marks.length < 40; k++) planOf(ctx, k).forEach(p => { if (p.from > ctx.now) marks.push(p.from); if (p.to > ctx.now) marks.push(p.to); });
    const d = new Date(ctx.now); marks.push(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() + 1000);
    return marks.sort((a, b) => a - b).slice(0, 50).map(at => ({ at: at + 1000, state: {} }));
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = 12, fs = Math.min(ctx.fontScale, 1.3), w = ctx.state.w, st = nowState(ctx);
    const night = !!w && !w.day, kind = w ? (night && w.code <= 2 ? "night" : skyKind(w.code)) : "cloud";
    const named = !!(st.p && st.p.name), subject = st.p ? st.p.name || "الحصة " + (ORD[st.p.i] ?? st.p.i + 1) : "عطلة";
    const sub = subOf(st.p ? st.p.name : ""), accent = P(sub[0], sub[0]), F = isF(ctx), narrow = W < 250;
    const label = !named && st.kind === "in" ? "الآن" : labelOf(st, ctx);
    const soon = !!st.until && st.until - ctx.now < 3600000, when = clockAt(st.until ?? ctx.now, ctx);
    const temp = w ? Math.round(F ? w.temp * 1.8 + 32 : w.temp) + "°" + (F ? "F" : "C") : "—°";
    // اللوحة: السماء، شمس أو غيوم أو مطر، تلّان، ورمز المادة، ثم حجاب يحمي النص.
    let lift = 0, symOn = true; // كم يرتفع رمز المادة عن الحافة، وهل له أرض مفتوحة أصلاً
    const art = () => { const m = Math.min(W, H), s = Math.max(26, Math.round(m * 0.18)), col = f === "wide" || (f === "large" && W - 2 * E >= 300);
      const x = Math.round(W * (col ? 0.1 : 0.58)), y = Math.round(H * (f === "small" ? 0.3 : col ? 0.14 : 0.27));
      const disc = oval(x, y, s, s, night ? MOON : SUNC), c1 = cloud(Math.round(W * (col ? 0.04 : 0.46)), y, Math.round(m * 0.34), CLOUDC), c2 = cloud(Math.round(W * (col ? 0.26 : 0.2)), y + Math.round(s * 0.5), Math.round(m * 0.24), CLOUD2);
      const wet = [0.08, 0.2, 0.32].map((p, i) => rect(Math.round(W * (col ? p : p + 0.44)), y + Math.round(m * 0.34) + (i % 2) * 5, 3, Math.round(m * (kind === "snow" ? 0.045 : 0.1)), WET, 99));
      const sky = kind === "clear" || kind === "night" ? [disc] : kind === "partly" ? [disc, cloud(Math.round(W * (col ? 0.02 : 0.42)), y + Math.round(s * 0.5), Math.round(m * 0.3), CLOUDC)]
        : kind === "cloud" || kind === "fog" ? [c2, c1] : kind === "storm" ? [c2, c1, draw([["M", col ? 0.16 : 0.6, 0.42], ["L", col ? 0.115 : 0.555, 0.54], ["L", col ? 0.16 : 0.6, 0.54], ["L", col ? 0.125 : 0.565, 0.64], ["L", col ? 0.22 : 0.66, 0.5], ["L", col ? 0.175 : 0.615, 0.5], ["Z"]], W, H, SUNC)] : [c2, c1, ...wet];
      return [Canvas(M.size(W, H), d => paint(d, [sky, draw(FAR, W, H, Color(sub[1])), draw(NEAR, W, H, Color(sub[2]))])),
        symOn ? silhouette(sub[3], Math.max(40, Math.min(Math.round(m * 0.32), 170, H - lift - 56)), [SILINK, Color(sub[0])], M.align(Alignment.BottomEnd).padding({ bottom: lift })) : null,
        Box(M.matchParentSize().background(Brush.verticalGradient(SCRIM)))]; };
    const sun = night ? MOON : SUNC;
    const card = (m, tap, params, ...kids) => Column(m.background(Color(0xCC050A14), RoundedCornerShape(16)).padding({ horizontal: 10, vertical: 8 }), params, ...kids);
    const chip = (wide, tap) => { const kids = [Canvas(M.size(18).semantics({ contentDescription: WORDS(w ? w.code : 3) }), { viewport: [20, 20] }, d => paint(d, [kind === "clear" || kind === "night" ? oval(3, 3, 14, 14, sun) : [cloud(1, 5, 18, CLOUDC), kind === "partly" ? oval(10, 1, 8, 8, sun) : null]])),
        say(temp + (wide && w ? " · " + WORDS(w.code) : ""), 15, Normal, SOFT, M, { maxLines: 1 })];
      const pad = { horizontal: 10, vertical: 4 };
      return tap ? Row(M.heightIn({ min: 32 }).background(Color(0x59050A14), RoundedCornerShape(99)).clickable(action("unit")).semantics({ contentDescription: F ? "اعرض بالسيليزيوس" : "اعرض بالفهرنهايت" }).padding(pad), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(6) }, kids)
        : Row(M.heightIn({ min: 26 }).background(Color(0x59050A14), RoundedCornerShape(99)).padding(pad), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(6) }, kids); };
    const edit = (side = 40) => IconButton(M.size(side), { onClick: action("setDay") }, Icon("edit", M.size(Math.min(20, side - 16)), { bold: true, tint: SOFT, contentDescription: "أدخل جدول اليوم" }));
    const refresh = (side = 40) => IconButton(M.size(side), { onClick: action("refresh") }, Icon("arrowClockwise", M.size(Math.min(20, side - 16)), { bold: true, tint: SOFT, contentDescription: "تحديث الطقس" }));
    const roomy = inner => inner >= 170 && f !== "small";
    const topRow = (words, inner) => Row(M.fillMaxWidth(), { verticalAlignment: middle }, chip(words, true), Spacer(M.weight(1)),
      roomy(inner) ? edit() : null, roomy(inner) ? refresh() : null);
    const root = (...kids) => CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Rtl),
      Surface({ color: Brush.verticalGradient([SKY[kind][0], SKY[kind][1]]), contentColor: INK },
        Box(M.fillMaxSize(), art(), Column(M.fillMaxSize().padding(E), kids))));
    // الشكل: حلقة الجرس، والوقت المتبقي داخلها على قرص هادئ.
    const ringNode = (size, stroke, tap) => { const disc = Math.round((size - 2 * stroke) * 0.86), inner = Math.round((size - 2 * stroke) * 0.66), show = inner >= 38, sz = fitSize(soon ? "00:00" : when, inner, size > 140 ? 40 : size > 120 ? 34 : size > 96 ? 28 : 20);
      const says = (soon ? "يتبقى " + leftOf(st, ctx) + " دقيقة" : "يبدأ " + when) + (tap ? "، أدخل جدول اليوم" : "");
      return Box(tap ? M.size(size).clip(CircleShape).clickable(action("setDay")).semantics({ contentDescription: says }) : M.size(size).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center },
        Canvas(M.size(size), d => { const pad = stroke / 2, arc = { topLeft: Offset(pad, pad), size: Size(size - stroke, size - stroke), useCenter: false, ...line(stroke) };
          d.drawArc({ ...arc, color: TRACK, startAngle: -90, sweepAngle: 360 });
          d.drawArc({ ...arc, color: accent, startAngle: -90, sweepAngle: Math.max(10, 360 * progressOf(st, ctx)) }); }),
        !show ? null : Box(M.size(disc).background(Color(0x99050A14), CircleShape), { contentAlignment: Alignment.Center },
          ltr(soon ? Chronometer({ base: st.until, countDown: true, fontSize: sz, fontWeight: Bold, color: INK, textAlign: TextAlign.Center })
            : auto(when, M.width(inner), 13, sz, Bold, INK, 1, TextAlign.Center)))); };
    const clockLine = room => ltr(soon ? Chronometer({ base: st.until, countDown: true, fontSize: fitSize("00:00", room, 28), fontWeight: Bold, color: INK })
      : say(when, fitSize(when, room, 28), Bold, INK, M, { fontFeatureSettings: "tnum" }));
    const head = most => [say(label, 15, Normal, SOFT, M, { maxLines: 1 }), Spacer(M.height(4)),
      Box(M.fillMaxWidth().height(lineH(most)), { contentAlignment: Alignment.CenterStart },
        auto(narrow ? shortOf(subject) : subject, M.fillMaxWidth(), 13, most, Bold, accent, 1, null, FontFamily.Serif))];
    // صفوف حصص اليوم. في خلية ضيقة يقف الوقت تحت الاسم.
    const rows = (room, inner) => { const plan = st.plan.length ? st.plan : planOf(ctx, st.k), k = Math.max(1, Math.min(plan.length, fits(room, 36, ctx))), z = narrow ? 13 : 15;
      return LazyColumn(M.fillMaxWidth().weight(1), items(plan, { key: p => p.from }, p => { const past = ctx.now >= p.to, here = !!st.p && p.from === st.p.from;
        return Row(M.fillMaxWidth().fillParentMaxHeight(1 / k), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) },
          inner >= 240 ? Box(M.size(10).background(past ? TRACK : P(subOf(p.name)[0], subOf(p.name)[0]), CircleShape)) : null,
          say(p.name ? (narrow ? shortOf(p.name) : p.name) : "حصة " + digits(p.i + 1), z, here ? SemiBold : Normal, past ? MUTED : INK, M.weight(1)),
          inner >= 110 ? ltr(say(clockAt(p.from, ctx), z, Normal, past ? MUTED : SOFT, M, { fontFeatureSettings: "tnum" })) : null); })); };
    const tray = (m, ...kids) => Column(m.background(Color(0xF0050A14), RoundedCornerShape(16)).padding({ horizontal: 10, vertical: 6 }), ...kids);
    const teacher = (room, m = M) => say(trim(settingsOf(ctx).teacher, Math.max(6, Math.floor(room / (8.5 * fs)))), 13, Normal, MUTED, m, { maxLines: 1 });
    const chipW = 44 + Math.round(String(temp).length * 9);
    const lineH = (size, k = 1.25) => Math.round(size * k * fs);
    if (f === "small") {
      const cardH = 16 + Math.round(26 * fs) + 4 + lineH(22);
      const R = Math.max(40, Math.min(W - 2 * E, H - 2 * E - cardH - 6));
      return root(card(M.fillMaxWidth(), true, {}, chip(false, true), Spacer(M.height(4)),
          Box(M.fillMaxWidth().height(lineH(22)), { contentAlignment: Alignment.CenterStart },
            auto(shortOf(subject), M.fillMaxWidth(), 13, 22, Bold, accent, 1, null, FontFamily.Serif))),
        Spacer(M.weight(1)), Box(M.fillMaxWidth(), { contentAlignment: Alignment.Center }, ringNode(R, R > 96 ? 14 : 10, true)), Spacer(M.weight(1)));
    }
    if (f === "wide" && H < 170) {
      const R = W >= 320 ? Math.max(44, Math.min(60, H - 2 * E - 12)) : 0;
      const colW = Math.max(60, W - 2 * E - (R ? R + 10 : 0) - 10 - chipW - 46);
      return root(Row(M.fillMaxSize(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(10) },
        R ? ringNode(R, 10, false) : null,
        card(M.weight(1), true, { verticalArrangement: Arrangement.Center }, Box(M.fillMaxWidth().height(lineH(20)), { contentAlignment: Alignment.CenterStart }, auto(shortOf(subject), M.fillMaxWidth(), 13, 20, Bold, accent, 1, null, FontFamily.Serif)),
          clockLine(colW - 20)),
        chip(false, true), edit(36)));
    }
    if (f === "wide") {
      const colW = Math.min(196, Math.round((W - 2 * E) * 0.5)), inner = colW - 20, sideKey = inner < 170;
      const R = Math.max(44, Math.min(120, H - 2 * E - 24, W - 2 * E - colW - 24 - (sideKey ? 56 : 0))),小 = R < 92;
      return root(Row(M.fillMaxSize(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
        card(M.width(colW), inner < 170, {}, topRow(colW >= 280, inner), Spacer(M.height(4)), head(30),
          小 ? Spacer(M.height(2)) : null, 小 ? clockLine(inner) : null,
          小 ? null : Spacer(M.height(4)), 小 ? null : teacher(inner)),
        Box(M.weight(1), { contentAlignment: Alignment.Center }, ringNode(R, 小 ? 10 : 14, !roomy(inner))),
        sideKey ? refresh() : null));
    }
    // طويل، وكذلك الكبير في خلية ضيقة: البطاقة فوق، الحلقة، ثم صفوف اليوم.
    const stack = f === "tall" || W - 2 * E < 300;
    if (stack) {
      const inner = W - 2 * E - 20, sideKey = inner < 170, full = H - 2 * E;
      const sideBtn = sideKey && inner >= 110;
      const R = Math.max(44, Math.min(W - 2 * E - (sideBtn ? 56 : 0), Math.round(H * (f === "large" ? 0.18 : 0.21))));
      const showName = f === "large" || full >= 520;
      const tallHead = 16 + (sideKey ? 32 : 40) + 4 + lineH(15, 1.2) + 4 + lineH(30) + (showName ? 4 + lineH(13, 1.2) : 0);
      const withRing = full - 20 - R - tallHead >= (f === "large" ? 150 : 40);
      const headH = withRing ? tallHead : 20 + 40 + 4 + lineH(30);
      const rest = full - headH - (withRing ? 20 + R : 0) - 10;
      const showRows = rest >= 50;
      const headCard = withRing
        ? card(M.fillMaxWidth(), inner < 170, {}, topRow(false, inner), Spacer(M.height(4)), head(30),
            showName ? Spacer(M.height(4)) : null, showName ? teacher(inner, M.fillMaxWidth()) : null)
        : card(M.fillMaxWidth(), false, {}, Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) },
              chip(false, true), inner >= 280 ? say(label, 15, Normal, SOFT, M.weight(1)) : Spacer(M.weight(1)), edit(), refresh()),
            Spacer(M.height(2)),
            Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) },
              Box(M.weight(1).height(lineH(30)), { contentAlignment: Alignment.CenterStart }, auto(narrow ? shortOf(subject) : subject, M.fillMaxWidth(), 13, 30, Bold, accent, 1, null, FontFamily.Serif)), clockLine(Math.round(inner * 0.4))));
      return root(headCard,
        withRing ? Spacer(M.height(10)) : null,
        withRing ? Row(M.fillMaxWidth(), { verticalAlignment: middle }, Box(M.weight(1), { contentAlignment: Alignment.Center }, ringNode(R, R > 92 ? 14 : 12, !roomy(inner))), sideBtn ? refresh() : null) : null,
        showRows ? Spacer(M.height(10)) : Spacer(M.weight(1)),
        showRows ? tray(M.fillMaxWidth().weight(1), rows(rest - 12, inner)) : null,
        ((lift = showRows ? rest + E : 0), (symOn = withRing), null));
    }
    const R = Math.max(72, Math.min(148, Math.round(H * 0.24), W - 2 * E - 150 - 24));
    const colW = W - 2 * E - R - 24, headH = Math.max(R, 16 + 40 + 4 + lineH(15, 1.2) + 4 + lineH(36) + 4 + lineH(13, 1.2));
    return root(Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
        card(M.width(colW), colW - 20 < 170, {}, topRow(colW >= 300, colW - 20), Spacer(M.height(4)), head(36), Spacer(M.height(4)), teacher(colW - 20)),
        Box(M.weight(1), { contentAlignment: Alignment.Center }, ringNode(R, 16, !roomy(colW - 20)))),
      Spacer(M.height(12)), tray(M.fillMaxWidth().weight(1), rows(H - 2 * E - headH - 12 - 12, W - 2 * E - 20)),
      (lift = H - 2 * E - headH - 12 + E) && null);
  },
  lockScreen: {
    circular: ctx => { const st = nowState(ctx), left = leftOf(st, ctx), soon = left <= 99;
      return Box(M.fillMaxSize().padding(4).semantics({ contentDescription: (st.p ? st.p.name || "حصة " + digits(st.p.i + 1) : "لا حصص") + "، " + (soon ? left + " دقيقة" : "يبدأ " + clockAt(st.until ?? ctx.now, ctx)) }), { contentAlignment: Alignment.Center },
        CircularProgressIndicator(M.fillMaxSize(), { progress: progressOf(st, ctx), color: Color.White, trackColor: Color(0x40FFFFFF) }),
        Text(soon ? String(left) : Math.round(left / 60) + "س", M.padding(10), { fontSize: soon ? 18 : 15, fontWeight: 700, lineHeight: 20, maxLines: 1 })); },
    rectangular: ctx => { const st = nowState(ctx), wide = ctx.width >= 150;
      return Column(M.fillMaxSize().padding({ start: 16, end: 12, top: 8, bottom: 8 }).semantics({ contentDescription: "جرس الحصة: " + (st.p ? st.p.name || "حصة " + digits(st.p.i + 1) : "عطلة") + "، " + (st.kind === "in" ? "حتى " : "يبدأ ") + clockAt(st.until ?? ctx.now, ctx) }), { verticalArrangement: Arrangement.Center },
        Text(st.p ? st.p.name || "حصة " + digits(st.p.i + 1) : "عطلة", { fontSize: 12, maxLines: 1, overflow: TextOverflow.Ellipsis }),
        Text((wide ? (st.kind === "in" ? "حتى " : "يبدأ ") : "") + clockAt(st.until ?? ctx.now, ctx), { fontSize: wide ? 16 : 14, fontWeight: 700, maxLines: 1, overflow: TextOverflow.Ellipsis })); },
  },
};
