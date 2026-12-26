// جرس الحصة: الحصة الحالية، العد التنازلي للجرس، حصص اليوم، وطقس اليوم. الأرضية تتبع الطقس، واللون الفاعل يتبع المادة.
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([k, s]) => [k, s.default]));
// من start.js كما هي
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const line = (width = 2, dash, cap = StrokeCap.Round) => ({ style: Stroke({ width, cap, ...(dash ? { pathEffect: PathEffect.dashPathEffect(dash) } : {}) }) });
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, s, cloud, sun, wet = cloud, night = false) => kind === "clear" ? Icon(night ? "moonFilled" : "sunFilled", M.size(s), { tint: sun, contentDescription: kind }) : Canvas(M.size(s).semantics({ contentDescription: kind }), { viewport: [20, 20] }, d => {
  const fill = (k, color) => d.drawPath({ path: Path(SKY_GLYPHS[k]), color }), rule = (k, color, w = 13) => d.drawPath({ path: Path(SKY_GLYPHS[k]), color, ...line(s / w) });
  if (kind === "partly") { fill("low", cloud); fill(night ? "moon" : "sun", sun); if (!night) rule("rays", sun, 16); } else if (kind === "cloud") fill("mid", cloud); else { fill("high", cloud); if (kind === "storm") fill(kind, sun); else rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13); } });
// نص بحجم يتكيّف مع المساحة: بلا fontSize حتى لا يلغي autoSize
const auto = (text, m, min, max, weight, color, lines = 1, align) => Text(String(text), m, { fontWeight: weight, color, letterSpacing: 0, maxLines: lines, textAlign: align, overflow: TextOverflow.Ellipsis, autoSize: TextAutoSize.StepBased({ minFontSize: min, maxFontSize: max }) });
const fitSize = (text, room, most = 34, least = 13) => { const w = [...String(text)].reduce((a, c) => a + (/[a-z .,:]/.test(c) ? 0.52 : 0.6), 0); return [48, 34, 28, 20, 17, 15, 13].find(s => s <= most && w * s <= room * 0.95) ?? least; };
const trim = (text, max) => { const t = String(text).trim(); if (t.length <= max) return t; const cut = t.slice(0, max), sp = cut.lastIndexOf(" "); return sp > 6 ? cut.slice(0, sp) : cut; };

// الألوان: الأرضية من الطقس، اللون الفاعل من المادة. الحبر فاتح على كل الأرضيات.
const INK = P("#FFFFFF", "#EAF2FF"), SOFT = P("#D9E4F2", "#A9C2E4"), MUTED = P("#CBD9EA", "#90A8C2"), TRACK = P("#8AA7C8", "#44556B"), ONACCENT = P("#10243A", "#10243A"), SUN = P("#FFC24D", "#FFC24D");
const PAL = { clear: [P("#1559A8", "#0E2A52"), P("#0F4484", "#091B36")], night: [P("#15284A", "#0A172C"), P("#101F3A", "#071223")], partly: [P("#22567F", "#11283A"), P("#19425F", "#0C1E2C")], cloud: [P("#434C5A", "#171C24"), P("#343C48", "#11151B")], fog: [P("#4A5260", "#191E26"), P("#3A414D", "#12161D")], drizzle: [P("#1E4360", "#0E1F2D"), P("#163348", "#0A1722")], rain: [P("#1B3C58", "#0C1C29"), P("#142E43", "#09151F")], snow: [P("#2E5872", "#122631"), P("#234456", "#0D1C25")], storm: [P("#272A4C", "#121327"), P("#1D2039", "#0C0D1C")] };
const SUBJECTS = { "رياضيات": "#FFC24D", "لغة عربية": "#FFB0A0", "علوم": "#7FD9B0", "لغة إنجليزية": "#D0BBFF", "تربية إسلامية": "#8FD98F", "تاريخ": "#E6C58A", "جغرافيا": "#86D2E6", "حاسوب": "#A8C4FF", "رياضة": "#FFB36B", "فنون": "#FFA8D4", "فيزياء": "#86D2E6", "كيمياء": "#7FD9B0", "أحياء": "#8FD98F" };
const SHORT = { "لغة عربية": "عربي", "لغة إنجليزية": "إنجليزي", "تربية إسلامية": "إسلامية" };
const shortOf = name => SHORT[name] ?? name;
const hueOf = name => { const c = SUBJECTS[name]; if (c) return P(c, c); const ring = ["#FFC24D", "#7FD9B0", "#D0BBFF", "#86D2E6", "#FFB0A0", "#FFA8D4"]; let n = 0; for (const ch of String(name)) n = (n * 31 + ch.charCodeAt(0)) % 997; return P(ring[n % 6], ring[n % 6]); };
const kFor = (kind, accent) => ({ ground: PAL[kind][0], box: PAL[kind][1], ink: INK, soft: SOFT, muted: MUTED, track: TRACK, accent, onAccent: ONACCENT });

// الجدول الأسبوعي: 0 الأحد … 6 السبت. أوقات الحصص تُحسب من الإعدادات.
const WEEK = { 0: ["رياضيات", "لغة عربية", "علوم", "لغة إنجليزية", "تربية إسلامية", "تاريخ"], 1: ["لغة عربية", "رياضيات", "حاسوب", "علوم", "رياضة", "جغرافيا"], 2: ["علوم", "لغة إنجليزية", "رياضيات", "لغة عربية", "فنون", "تربية إسلامية"], 3: ["رياضيات", "علوم", "لغة عربية", "تاريخ", "لغة إنجليزية", "حاسوب"], 4: ["لغة عربية", "رياضيات", "جغرافيا", "علوم", "رياضة", "فنون"], 5: [], 6: [] };
const PLACES = { "رام الله": [31.9, 35.2], "نابلس": [32.22, 35.26], "الخليل": [31.53, 35.1], "القدس": [31.78, 35.22], "بيت لحم": [31.7, 35.2], "جنين": [32.46, 35.3], "طولكرم": [32.31, 35.03], "غزة": [31.5, 34.47], "عمّان": [31.95, 35.93], "القاهرة": [30.04, 31.24], "دبي": [25.2, 55.27], "الرياض": [24.71, 46.68] };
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
  const subs = WEEK[d.getDay()] ?? [], hm = String(s.first).split(":"), step = (+s.periodMin + +s.breakMin) * 60000, base = d.getTime() + (+hm[0] * 60 + +hm[1]) * 60000;
  return subs.map((name, i) => ({ i, name, from: base + i * step, to: base + i * step + +s.periodMin * 60000 })); };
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
  initialState: { w: null, unit: null },
  settings: {
    teacher: { title: "اسم المعلم", type: "text", default: "أ. وَد رفاعي" },
    city: { title: "المدينة", type: "list", choices: Object.keys(PLACES), default: "رام الله", reload: true },
    first: { title: "بداية الحصة الأولى", type: "list", choices: ["07:00", "07:15", "07:30", "07:45", "08:00", "08:15", "08:30"], default: "08:00" },
    periodMin: { title: "مدة الحصة (دقيقة)", type: "number", min: 20, max: 60, step: 5, default: 45 },
    breakMin: { title: "الاستراحة (دقيقة)", type: "number", min: 0, max: 30, step: 5, default: 10 },
  },
  perSettings: ["w"],
  refreshMinutes: 30,
  actions: { async refresh(ctx) { await widget.load(ctx); }, unit(ctx) { ctx.state.unit = isF(ctx) ? "celsius" : "fahrenheit"; } },
  leftOut: { small: ["refresh", "unit"] },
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
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), fs = Math.min(ctx.fontScale, 1.3), w = ctx.state.w, st = nowState(ctx);
    const kind = w ? (!w.day && w.code <= 2 ? "night" : skyKind(w.code)) : "cloud";
    const subject = st.p ? st.p.name : "عطلة", K = kFor(kind, hueOf(subject)), F = isF(ctx), narrow = W < 250;
    const soon = !!st.until && st.until - ctx.now < 3600000, when = clockAt(st.until ?? ctx.now, ctx);
    const temp = w ? Math.round(F ? w.temp * 1.8 + 32 : w.temp) + "°" + (F ? "F" : "C") : "—°";
    const sky = skyGlyph(kind === "night" ? (w && w.code <= 1 ? "clear" : "partly") : kind, 20, K.soft, SUN, K.soft, !!w && !w.day);
    // رأس الصفحة: الطقس (ضغطة تبدّل الوحدة)، وزر التحديث.
    const chip = (wide, tap) => { const kids = [sky, say(temp + (wide && w ? " · " + WORDS(w.code) : ""), 15, Normal, K.soft, M, { maxLines: 1 })];
      return tap ? Row(M.heightIn({ min: 32 }).clickable(action("unit")).semantics({ contentDescription: F ? "اعرض بالسيليزيوس" : "اعرض بالفهرنهايت" }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(6) }, kids)
        : Row(M.heightIn({ min: 20 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(6) }, kids); };
    const key = f === "small" ? null : IconButton(M.align(Alignment.TopEnd).padding({ top: Math.max(8, E - 12), end: Math.max(8, E - 12) }).size(40), { onClick: action("refresh") }, Icon("arrowClockwise", M.size(20), { bold: true, tint: K.soft, contentDescription: "تحديث الطقس" }));
    const root = (...kids) => CompositionLocalProvider(LocalLayoutDirection.provides(LayoutDirection.Rtl), Surface({ color: K.ground, contentColor: K.ink }, Box(M.fillMaxSize(), Column(M.fillMaxSize().padding(E), kids), key)));
    // الشكل: حلقة الجرس، والوقت المتبقي داخلها.
    const ringNode = (size, stroke) => { const inner = size - 2 * stroke - 10, show = inner >= 40, sz = fitSize(soon ? "00:00" : when, inner, size > 120 ? 34 : size > 96 ? 28 : 20);
      return Box(M.size(size).semantics({ contentDescription: soon ? "يتبقى " + leftOf(st, ctx) + " دقيقة" : "يبدأ " + when }), { contentAlignment: Alignment.Center },
        Canvas(M.size(size), d => { const pad = stroke / 2, arc = { topLeft: Offset(pad, pad), size: Size(size - stroke, size - stroke), useCenter: false, ...line(stroke) };
          d.drawArc({ ...arc, color: K.track, startAngle: -90, sweepAngle: 360 });
          d.drawArc({ ...arc, color: K.accent, startAngle: -90, sweepAngle: Math.max(10, 360 * progressOf(st, ctx)) }); }),
        !show ? null : ltr(soon ? Chronometer({ base: st.until, countDown: true, fontSize: sz, fontWeight: Bold, color: K.ink, textAlign: TextAlign.Center })
          : auto(when, M.width(inner), 13, sz, Bold, K.ink, 1, TextAlign.Center))); };
    const head = most => [say(labelOf(st, ctx), 15, Normal, K.soft, M, { maxLines: 1 }), Spacer(M.height(4)),
      auto(narrow ? shortOf(subject) : subject, M.fillMaxWidth(), 13, most, Bold, K.accent)];
    // صفوف حصص اليوم، على الأرضية. في المقاسات الضيقة بلا نقطة لون، ليتسع الاسم.
    const rows = (room, pitch) => { const plan = st.plan.length ? st.plan : planOf(ctx, st.k), k = Math.max(1, Math.min(plan.length, fits(room, pitch, ctx))), z = narrow ? 13 : 15;
      return LazyColumn(M.fillMaxWidth().weight(1), items(plan, { key: p => p.from }, p => { const past = ctx.now >= p.to, here = !!st.p && p.from === st.p.from;
        return Row(M.fillMaxWidth().fillParentMaxHeight(1 / k), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(10) },
          narrow ? null : Box(M.size(10).background(past ? K.track : hueOf(p.name), CircleShape)),
          say(narrow ? shortOf(p.name) : p.name, z, here ? SemiBold : Normal, past ? K.muted : K.ink, M.weight(1)),
          ltr(say(clockAt(p.from, ctx), z, Normal, past ? K.muted : K.soft, M, { fontFeatureSettings: "tnum" }))); })); };
    const teacher = (room, m = M) => say(trim(settingsOf(ctx).teacher, Math.max(6, Math.floor(room / (8.5 * fs)))), 13, Normal, K.muted, m, { maxLines: 1 });
    const chipW = 26 + Math.round(String(temp).length * 9);
    if (f === "small") {
      const R = Math.max(44, Math.min(W - 2 * E, H - 2 * E - 24 - Math.round(20 * 1.2 * fs) - 8));
      return root(chip(false, false), Spacer(M.height(4)),
        auto(shortOf(subject), M.fillMaxWidth(), 13, 20, Bold, K.accent),
        Spacer(M.weight(1)), Box(M.fillMaxWidth(), { contentAlignment: Alignment.Center }, ringNode(R, R > 96 ? 14 : 10)), Spacer(M.weight(1)));
    }
    if (f === "wide" && H < 170) {
      const R = Math.max(44, Math.min(64, H - 2 * E - 8)), colW = Math.max(40, W - 2 * E - R - 24 - chipW);
      const sz = fitSize(soon ? "00:00" : when, colW, 20);
      return root(Row(M.fillMaxSize(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(12) },
        ringNode(R, 10),
        Column(M.weight(1), { verticalArrangement: Arrangement.Center }, auto(shortOf(subject), M.fillMaxWidth(), 13, 20, Bold, K.accent),
          Spacer(M.height(2)),
          ltr(soon ? Chronometer({ base: st.until, countDown: true, fontSize: sz, fontWeight: Bold, color: K.ink }) : say(when, sz, Bold, K.ink, M, { fontFeatureSettings: "tnum" }))),
        chip(false, true)));
    }
    if (f === "wide") {
      const colW = Math.min(186, Math.round((W - 2 * E) * 0.46)), R = Math.max(64, Math.min(116, H - 2 * E - 48, W - 2 * E - colW - 20));
      return root(chip(W - 2 * E >= 300, true), Spacer(M.height(8)),
        Row(M.fillMaxWidth().weight(1), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(16) },
          Column(M.width(colW), head(28), Spacer(M.height(6)), teacher(colW)),
          Box(M.weight(1), { contentAlignment: Alignment.Center }, ringNode(R, 14))));
    }
    if (f === "tall") {
      const headH = 32 + 8 + Math.round(15 * 1.2 * fs) + 4 + Math.round(28 * 1.2 * fs);
      const R = Math.max(72, Math.min(W - 2 * E, Math.round(H * 0.2)));
      const rest = H - 2 * E - headH - 10 - R - 12, pitch = narrow ? 38 : 44;
      const showName = rest >= 2 * pitch + 24, showRows = rest >= pitch;
      return root(chip(false, true), Spacer(M.height(8)), head(28), Spacer(M.height(10)),
        Box(M.fillMaxWidth(), { contentAlignment: Alignment.Center }, ringNode(R, 14)), Spacer(M.height(12)),
        showRows ? rows(rest - (showName ? Math.round(13 * 1.2 * fs) + 8 : 0), pitch) : Spacer(M.weight(1)),
        showName ? Spacer(M.height(8)) : null, showName ? teacher(W - 2 * E, M.fillMaxWidth()) : null);
    }
    // كبير: الرأس والحلقة، ثم صفوف اليوم؛ ومن 470 دp يعلوها شريط اليوم كاملاً.
    const plan = st.plan.length ? st.plan : planOf(ctx, st.k), span = plan.length ? plan[plan.length - 1].to - plan[0].from : 1, laneH = 14;
    const lane = plan.length && H >= 470 ? Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(6) },
      Row(M.fillMaxWidth().height(laneH), { verticalAlignment: middle }, plan.flatMap((p, i) => { const past = ctx.now >= p.to, here = !!st.p && p.from === st.p.from, gap = i ? p.from - plan[i - 1].to : 0;
        return [gap > 0 ? Spacer(M.weight(gap / span)) : null,
          Box(M.weight((p.to - p.from) / span).height(here ? laneH : laneH - 4).background(here ? K.accent : past ? K.track : hueOf(p.name), CircleShape))]; })),
      Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.SpaceBetween },
        ltr(say(clockAt(plan[0].from, ctx), 13, Normal, K.muted, M, { fontFeatureSettings: "tnum" })),
        ltr(say(clockAt(plan[plan.length - 1].to, ctx), 13, Normal, K.muted, M, { fontFeatureSettings: "tnum" })))) : null;
    const R = Math.max(88, Math.min(150, Math.round(H * (H >= 470 ? 0.22 : 0.24)))), colW = W - 2 * E - R - 16;
    const head1 = Math.max(R, 32 + 8 + Math.round(15 * 1.2 * fs) + 4 + Math.round(34 * 1.2 * fs) + 6 + Math.round(13 * 1.2 * fs));
    return root(Row(M.fillMaxWidth(), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(16) },
        Column(M.weight(1), chip(colW >= 260, true), Spacer(M.height(8)), head(34), Spacer(M.height(6)), teacher(colW)), ringNode(R, 16)),
      Spacer(M.height(16)), lane, lane ? Spacer(M.height(16)) : null,
      rows(H - 2 * E - head1 - 16 - (lane ? laneH + 6 + Math.round(13 * 1.2 * fs) + 16 : 0), 36));
  },
  lockScreen: {
    circular: ctx => { const st = nowState(ctx), left = leftOf(st, ctx), soon = left <= 99;
      return Box(M.fillMaxSize().padding(4).semantics({ contentDescription: (st.p ? st.p.name : "لا حصص") + "، " + (soon ? left + " دقيقة" : "يبدأ " + clockAt(st.until ?? ctx.now, ctx)) }), { contentAlignment: Alignment.Center },
        CircularProgressIndicator(M.fillMaxSize(), { progress: progressOf(st, ctx), color: Color.White, trackColor: Color(0x40FFFFFF) }),
        Text(soon ? String(left) : Math.round(left / 60) + "س", M.padding(10), { fontSize: soon ? 18 : 15, fontWeight: 700, lineHeight: 20, maxLines: 1 })); },
    rectangular: ctx => { const st = nowState(ctx), wide = ctx.width >= 150;
      return Column(M.fillMaxSize().padding({ start: 16, end: 12, top: 8, bottom: 8 }), { verticalArrangement: Arrangement.Center },
        Text(shortOf(st.p ? st.p.name : "عطلة"), { fontSize: 12, maxLines: 1, overflow: TextOverflow.Ellipsis }),
        Text((wide ? (st.kind === "in" ? "حتى " : "يبدأ ") : "") + clockAt(st.until ?? ctx.now, ctx), { fontSize: wide ? 16 : 14, fontWeight: 700, maxLines: 1, overflow: TextOverflow.Ellipsis })); },
  },
};
