/* ===========================================================
   THE ENGLISH HEIST — interface text (English / Modern Standard Arabic)
   The questions themselves stay in English; only the interface and
   the explanations change language.
   =========================================================== */
(function () {
  "use strict";
  var EH = window.EH;

  var T = {
    /* [English, Arabic] */
    operation: ["Operation: Unlock English", "عمليّة: افتح أبواب الإنجليزية"],
    tagline: ["Five sealed missions. Five keys. One way out.", "خمس مهمّات مغلقة. خمسة مفاتيح. مخرج واحد."],
    forWho: ["A whole-class English game for grades 5–9", "لعبة إنجليزية جماعية للصفوف من الخامس إلى التاسع"],
    enter: ["Open the control room", "ادخل غرفة التحكّم"],
    quick: ["Start the sample mission", "ابدأ المهمّة النموذجية"],
    credit: ["Designed by T. Wad Refae", "تصميم T. Wad Refae"],
    sound: ["Sound effects", "المؤثّرات الصوتية"], music: ["Music", "الموسيقى"],
    fullscreen: ["Full screen", "ملء الشاشة"], language: ["العربية", "English"],
    close: ["Close", "إغلاق"], cancel: ["Cancel", "إلغاء"], back: ["Back", "رجوع"],

    m_sound: ["Sound Vault", "قبو الصوت"], m_words: ["Word Lab", "مختبر الكلمات"],
    m_grammar: ["Grammar Lab", "مختبر القواعد"], m_files: ["Secret Files", "الملفّات السرّية"],
    m_final: ["Final Escape", "الهروب الأخير"],
    s_sound: ["Listening", "الاستماع"], s_words: ["Vocabulary", "المفردات"],
    s_grammar: ["Grammar", "القواعد"], s_files: ["Reading", "القراءة"], s_final: ["Mixed skills", "مهارات متنوّعة"],
    o_sound: ["Intercept the radio messages and report exactly what you hear.", "اعترض الرسائل اللاسلكية وأبلغ بما تسمعه بدقّة."],
    o_words: ["Rebuild the broken words before the hologram fades.", "أعد بناء الكلمات المكسورة قبل أن يتلاشى الهولوغرام."],
    o_grammar: ["Each broken sentence powers a laser. Repair it to switch the beam off.", "كلّ جملة خاطئة تشغّل شعاع ليزر. أصلحها لتطفئه."],
    o_files: ["Read the classified file and find the evidence.", "اقرأ الملفّ السرّي واعثر على الدليل."],
    o_final: ["Release every lock on the main vault, then run.", "حرّر كلّ أقفال الخزنة الرئيسة، ثم اهرب."],
    mission: ["Mission", "المهمّة"],

    /* setup */
    setup: ["Teacher control room", "غرفة تحكّم المعلّم"],
    tabOp: ["Operation", "العمليّة"], tabQ: ["Questions", "الأسئلة"], tabLog: ["Scores", "النتائج"],
    teacher: ["Teacher name", "اسم المعلّم"], school: ["School name", "اسم المدرسة"],
    optional: ["optional", "اختياري"],
    grade: ["Grade", "الصفّ"], opTitle: ["Mission title", "عنوان المهمّة"],
    opTitleDefault: ["Operation: Unlock English", "عمليّة: افتح أبواب الإنجليزية"],
    lesson: ["English lesson", "درس اللغة الإنجليزية"], builtIn: ["built-in", "مدمج"], mine: ["my lesson", "درسي"],
    missionsOn: ["Active missions", "المهمّات المفعّلة"],
    oneQuestion: ["1 question", "عدد الأسئلة: 1"], nQuestions: ["{n} questions", "عدد الأسئلة: {n}"],
    timer: ["Time per question", "وقت السؤال"], timerOff: ["No timer", "بلا مؤقّت"], secs: ["{n} s", "{n} ث"],
    timerNote: ["Grade {g} suggests {n} seconds. A question can also have its own time.", "الزمن المقترح للصفّ {g} هو {n} ثانية. ويمكن تحديد وقت خاصّ لكلّ سؤال."],
    start: ["Start the game", "ابدأ اللعبة"],
    needMission: ["Activate at least one mission that has questions.", "فعّل مهمّة واحدة على الأقلّ تحتوي على أسئلة."],
    motion: ["Motion", "الحركة"], motionAuto: ["Follow this device", "حسب إعداد الجهاز"], motionFull: ["Full cinema", "سينمائية كاملة"], motionCalm: ["Reduced", "مخفّفة"],
    testSound: ["Test the speakers", "اختبر السمّاعات"],
    testLine: ["Agents, this is headquarters. Can you hear me?", "Agents, this is headquarters. Can you hear me?"],
    noVoice: ["No English voice on this device. In listening questions, the teacher will read the line aloud.", "لا يوجد صوت إنجليزي على هذا الجهاز. في أسئلة الاستماع يقرأ المعلّم الجملة بصوت مسموع."],
    voiceOk: ["English voice ready: {v}", "الصوت الإنجليزي جاهز: {v}"],
    device: ["This screen", "هذه الشاشة"],

    /* editor */
    lessonName: ["Lesson title", "عنوان الدرس"],
    dup: ["Copy to edit", "انسخ للتعديل"], newLesson: ["New lesson", "درس جديد"],
    exportL: ["Export file", "تصدير ملفّ"], importL: ["Import file", "استيراد ملفّ"],
    delLesson: ["Delete lesson", "حذف الدرس"],
    delLessonAsk: ["Delete \"{t}\"? This cannot be undone.", "هل تريد حذف «{t}»؟ لا يمكن التراجع عن ذلك."],
    builtInNote: ["This is a built-in lesson. Your first change creates your own copy and keeps the original.", "هذا درس مدمج. أوّل تعديل ينشئ نسخة خاصّة بك ويُبقي الأصل كما هو."],
    copied: ["You are now editing your own copy.", "أنت تعدّل الآن نسختك الخاصّة."],
    imported: ["Lesson imported.", "تمّ استيراد الدرس."],
    importBad: ["This file is not an English Heist lesson. Export a lesson first to see the format.", "هذا الملفّ ليس درسًا لهذه اللعبة. صدّر درسًا أوّلًا لترى الصيغة."],
    saveFail: ["This browser could not save the change. Export the lesson to keep it, or use smaller pictures.", "تعذّر الحفظ في هذا المتصفّح. صدّر الدرس لتحتفظ به، أو استعمل صورًا أصغر."],
    addQ: ["Add question", "أضف سؤالًا"], delQ: ["Remove question", "احذف السؤال"], undo: ["Undo", "تراجع"],
    removed: ["Question removed.", "حُذف السؤال."],
    up: ["Move up", "انقل لأعلى"], down: ["Move down", "انقل لأسفل"],
    noQ: ["No questions in this mission yet. Add the first one.", "لا توجد أسئلة في هذه المهمّة بعد. أضف السؤال الأوّل."],
    pickQ: ["Choose a question to edit it.", "اختر سؤالًا لتعديله."],
    qType: ["Question type", "نوع السؤال"], qTime: ["Own time (seconds)", "وقت خاصّ (بالثواني)"], qTimeNote: ["Empty = the general time", "فارغ = الوقت العامّ"],
    explainEn: ["Explanation in English", "الشرح بالإنجليزية"], explainAr: ["Explanation in Arabic", "الشرح بالعربية"],
    clueEn: ["Hidden clue in English", "التلميح المخفي بالإنجليزية"], clueAr: ["Hidden clue in Arabic", "التلميح المخفي بالعربية"],
    skill: ["Skill", "المهارة"],
    sk_vocabulary: ["Vocabulary", "المفردات"], sk_grammar: ["Grammar", "القواعد"], sk_listening: ["Listening", "الاستماع"], sk_reading: ["Reading", "القراءة"],
    docTitle: ["File title", "عنوان الملفّ"], docCode: ["File code", "رمز الملفّ"], docText: ["Text (leave an empty line between paragraphs)", "النصّ (اترك سطرًا فارغًا بين الفقرات)"],
    documentT: ["Classified document", "الوثيقة السرّية"], clueT: ["Hidden clue", "التلميح المخفي"],
    ty_choice: ["Multiple choice", "اختيار من متعدّد"], ty_listen: ["Listen and choose", "استمع واختر"],
    ty_scramble: ["Scrambled letters", "حروف مبعثرة"], ty_match: ["Match words to pictures", "طابق الكلمات بالصور"],
    ty_build: ["Build the word", "ركّب الكلمة"], ty_clue: ["Hidden clues", "أدلّة مخفيّة"],
    ty_fix: ["Find and fix the mistake", "اكتشف الخطأ وصحّحه"], ty_gap: ["Fill in the blanks", "املأ الفراغات"],
    ty_pick: ["Choose the correct sentence", "اختر الجملة الصحيحة"], ty_evidence: ["Find the evidence in the text", "ابحث عن الدليل في النصّ"],
    f_prompt: ["Question", "السؤال"], f_hint: ["Hint sentence", "جملة مساعدة"], f_options: ["Answers (mark the correct one)", "الإجابات (حدّد الصحيحة)"],
    f_image: ["Picture", "الصورة"], f_passage: ["Short text", "نصّ قصير"], f_say: ["Words to speak", "الكلام المنطوق"],
    f_audio: ["Recorded audio (link or file)", "تسجيل صوتي (رابط أو ملفّ)"], f_word: ["Word", "الكلمة"],
    f_pairs: ["Words and pictures", "الكلمات والصور"], f_pieces: ["Correct pieces, in order", "الأجزاء الصحيحة بالترتيب"],
    f_extra: ["Extra wrong pieces", "أجزاء إضافية خاطئة"], f_clues: ["Clues, from hard to easy", "الأدلّة من الصعب إلى السهل"],
    f_sentence: ["Sentence with the mistake", "الجملة التي فيها الخطأ"], f_gapSentence: ["Sentence (write ____ for each blank)", "الجملة (اكتب ____ مكان كلّ فراغ)"],
    f_wrong: ["The wrong word", "الكلمة الخاطئة"], f_blanks: ["Correct words, in order", "الكلمات الصحيحة بالترتيب"],
    f_evidence: ["The correct sentence, copied from the text", "الجملة الصحيحة منسوخة من النصّ"],
    onePerLine: ["One per line", "واحدة في كلّ سطر"],
    picNone: ["No picture", "بلا صورة"], picUpload: ["Upload", "رفع"], picLink: ["Picture link or emoji", "رابط صورة أو رمز تعبيري"],
    ready: ["Ready to play", "جاهز للّعب"], notReady: ["This question will be skipped until you fix it:", "سيُتخطّى هذا السؤال حتّى تصحّحه:"],
    e_options: ["write at least two answers", "اكتب إجابتين على الأقلّ"], e_answer: ["mark the correct answer", "حدّد الإجابة الصحيحة"],
    e_duplicate: ["two answers are the same", "توجد إجابتان متطابقتان"], e_pairs: ["add at least two words with pictures", "أضف كلمتين مع صورتيهما على الأقلّ"],
    e_pieces: ["write at least two pieces", "اكتب جزأين على الأقلّ"], e_wordLetters: ["use one English word of 3 to 12 letters", "استعمل كلمة إنجليزية واحدة من 3 إلى 12 حرفًا"],
    e_wrongNotFound: ["the wrong word is not in the sentence", "الكلمة الخاطئة غير موجودة في الجملة"],
    e_gapMismatch: ["the number of ____ must equal the number of correct words", "يجب أن يساوي عدد الفراغات ____ عدد الكلمات الصحيحة"],
    e_evidenceNotFound: ["this sentence is not in the document", "هذه الجملة غير موجودة في الوثيقة"],
    e_missing: ["fill in: {f}", "أكمل: {f}"],

    /* log */
    noLog: ["No finished games yet. Final scores will appear here.", "لا توجد ألعاب مكتملة بعد. ستظهر النتائج النهائية هنا."],
    clearLog: ["Clear the list", "امسح القائمة"], view: ["View", "عرض"],

    /* briefing + map */
    briefing: ["Mission briefing", "إيجاز المهمّة"],
    b1: ["Agents of Grade {g}, welcome.", "أهلًا بكم يا عملاء الصفّ {g}."],
    b2: ["Tonight you enter the vault. Your target: {t}.", "ستدخلون الخزنة الليلة، وهدفكم: {t}."],
    b3: ["Complete {n} missions. Each one hides a key.", "أنجزوا المهمّات، وعددها {n}. في كلّ مهمّة مفتاح."],
    b4: ["Collect the keys, open the last door and escape.", "اجمعوا المفاتيح، وافتحوا الباب الأخير، ثم اهربوا."],
    b4b: ["Collect every key to finish the operation.", "اجمعوا كلّ المفاتيح لإتمام العمليّة."],
    handler: ["Handler", "قائد العمليّة"], base: ["Base", "المقرّ"],
    rulesT: ["Field rules", "قواعد الميدان"],
    r1: ["Right answer: {n} points", "الإجابة الصحيحة: {n} نقطة"],
    r2: ["Fast answer: +{n}", "الإجابة السريعة: ‎+{n}"],
    r3: ["Three in a row: +{n}", "ثلاث إجابات متتالية: ‎+{n}"],
    r4: ["A mistake costs nothing. Try again for {n}.", "الخطأ لا ينقص النقاط. حاولوا مرّة أخرى مقابل {n}."],
    r5: ["Find the hidden fingerprint in each room: +{n}", "اعثروا على البصمة المخفيّة في كلّ غرفة: ‎+{n}"],
    accept: ["Accept the mission", "قبول المهمّة"],
    map: ["Choose your next room", "اختاروا الغرفة التالية"],
    mapFinal: ["The main vault is ready. Time to escape.", "الخزنة الرئيسة جاهزة. حان وقت الهروب."],
    lobby: ["Entrance", "المدخل"],
    st_ready: ["Ready", "جاهزة"], st_cleared: ["Key collected", "تمّ جمع المفتاح"], st_locked: ["Locked: collect the other keys", "مغلقة: اجمعوا بقيّة المفاتيح"], st_offline: ["Not in this operation", "خارج هذه العمليّة"],
    endOp: ["End and show scores", "إنهاء وعرض النتائج"],

    /* play */
    score: ["Score", "النقاط"], combo: ["Combo", "التتابع"], keys: ["Keys", "المفاتيح"], time: ["Time", "الوقت"],
    question: ["Question {a} of {b}", "السؤال {a} من {b}"], lock: ["Lock {a} of {b}", "القفل {a} من {b}"],
    pause: ["Pause", "إيقاف مؤقّت"], uv: ["UV scan", "ماسح الأشعّة"],
    uvLeft: ["{n} left", "المتبقّي: {n}"],
    uvEmpty: ["Nothing here. Try another question.", "لا شيء هنا. جرّبوا في سؤال آخر."],
    uvDone: ["You already found this room's clue.", "لقد وجدتم تلميح هذه الغرفة."],
    uvSee: ["A fingerprint! Press it.", "بصمة! اضغطوا عليها."],
    fingerprint: ["Hidden fingerprint", "بصمة مخفيّة"],
    clueFound: ["Hidden clue found", "عُثر على التلميح المخفي"],
    play: ["Play", "تشغيل"], slow: ["Slow", "بطيء"], replay: ["Play again", "أعد التشغيل"],
    listening: ["Receiving…", "جارٍ الاستقبال…"], incoming: ["Encrypted radio message", "رسالة لاسلكية مشفّرة"],
    readAloud: ["No voice on this device. Teacher: show the line, read it aloud, then hide it.", "لا يوجد صوت على هذا الجهاز. أيّها المعلّم: أظهر الجملة واقرأها بصوت مسموع ثم أخفها."],
    showLine: ["Show the line", "أظهر الجملة"], hideLine: ["Hide the line", "أخف الجملة"],
    verify: ["Check the answer", "تحقّق من الإجابة"], clearT: ["Clear", "مسح"],
    decrypt: ["Decrypt the next clue", "فكّ تشفير الدليل التالي"], sealed: ["Encrypted", "مشفّر"], clueN: ["Clue {n}", "الدليل {n}"],
    clueAsk: ["Which word is it?", "ما هذه الكلمة؟"],
    fixAsk: ["One word is wrong. Find it.", "توجد كلمة خاطئة. اكتشفوها."], fixAsk2: ["Good eye. Now choose the repair.", "أحسنتم. اختاروا الآن التصحيح."],
    gapAsk: ["Complete the sentence.", "أكملوا الجملة."],
    evidenceAsk: ["Press the sentence in the file.", "اضغطوا على الجملة في الملفّ."],
    classified: ["Classified", "سرّي"], declassify: ["Answer to unlock the next part", "أجيبوا لفتح الجزء التالي"],
    target: ["Drop the word here", "ضع الكلمة هنا"], emptySlot: ["Empty space {n}", "مكان فارغ {n}"],
    imgOff: ["Picture offline", "الصورة غير متاحة"],
    right: ["Access granted", "تمّ السماح بالدخول"], retry: ["Not yet. One more try.", "ليس بعد. لديكم محاولة أخرى."],
    reveal: ["The correct answer is on the screen", "الإجابة الصحيحة على الشاشة"], requeue: ["This lock will come back.", "سيعود هذا القفل لاحقًا."],
    timeUp: ["Time is up. Keep going, you can still solve it.", "انتهى الوقت. تابعوا، ما زال بإمكانكم الحلّ."],
    next: ["Next", "التالي"],
    p_correct: ["Correct", "إجابة صحيحة"], p_secondChance: ["Second chance", "المحاولة الثانية"], p_fast: ["Fast", "سرعة"], p_streak: ["Three in a row", "ثلاث متتالية"],
    comboX: ["Combo ×{n}", "تتابع \u2066×{n}\u2069"],

    /* complete */
    complete: ["Mission complete", "اكتملت المهمّة"], keyGot: ["Key {n} collected", "تمّ جمع المفتاح {n}"],
    bonusM: ["Mission bonus", "مكافأة المهمّة"], toMap: ["Return to the map", "العودة إلى الخريطة"], toEscape: ["Open the vault", "افتحوا الخزنة"], toResults: ["Show the results", "عرض النتائج"],
    escaped: ["Escaped", "تمّ الهروب"], escapedSub: ["Every door is open.", "كلّ الأبواب مفتوحة."], skip: ["Skip", "تخطٍّ"],

    /* achievements */
    ach: ["Achievement", "إنجاز"],
    a_first: ["First lock open", "فتح أوّل قفل"], a_streak3: ["Three in a row", "ثلاث إجابات متتالية"], a_streak6: ["Unstoppable: six in a row", "لا يمكن إيقافكم: ستّ متتالية"],
    a_quick: ["Lightning agent", "عميل البرق"], a_perfect: ["Perfect mission, no mistakes", "مهمّة مثالية بلا أخطاء"], a_comeback: ["Never give up", "لا استسلام"], a_eyes: ["Eagle eyes", "عين الصقر"],

    /* results */
    report: ["Operation report", "تقرير العمليّة"], finalScore: ["Total score", "مجموع النقاط"],
    resMissions: ["Missions completed", "المهمّات المكتملة"], resCorrect: ["Correct answers", "الإجابات الصحيحة"], resWrong: ["Incorrect answers", "الإجابات الخاطئة"],
    resAccuracy: ["Accuracy", "الدقّة"], resTime: ["Time spent", "الوقت المستغرق"], resKeys: ["Keys collected", "المفاتيح المجموعة"],
    resCombo: ["Best combo", "أفضل تتابع"], resClues: ["Hidden clues", "التلميحات المخفيّة"], rankT: ["Agent rank", "رتبة العميل"],
    rk_recruit: ["Recruit", "متدرّب"], rk_field: ["Field Agent", "عميل ميداني"], rk_special: ["Special Agent", "عميل خاصّ"], rk_master: ["Master Agent", "عميل خبير"], rk_legend: ["Legend", "أسطورة"],
    rt_recruit: ["Every legend starts here. Try again.", "كلّ أسطورة تبدأ من هنا. حاولوا مرّة أخرى."], rt_field: ["Good work. You are ready for harder missions.", "عمل جيّد. أنتم مستعدّون لمهمّات أصعب."],
    rt_special: ["Strong teamwork under pressure.", "عمل جماعي قويّ تحت الضغط."], rt_master: ["Almost nothing gets past this team.", "لا يكاد يفوت هذا الفريق شيء."], rt_legend: ["The vault never had a chance.", "لم تصمد الخزنة أمامكم."],
    again: ["Play again", "العبوا مرّة أخرى"], print: ["Print", "طباعة"], download: ["Download picture", "تنزيل صورة"], toSetup: ["Control room", "غرفة التحكّم"],
    downloadFail: ["The picture could not be created. Use Print instead.", "تعذّر إنشاء الصورة. استعمل الطباعة بدلًا منها."],
    date: ["Date", "التاريخ"], topic: ["Lesson", "الدرس"],

    /* pause */
    paused: ["Operation paused", "العمليّة متوقّفة"], resume: ["Resume", "متابعة"], restartM: ["Restart this mission", "إعادة هذه المهمّة"], restartG: ["Restart the game", "إعادة اللعبة"],
    leaveM: ["Leave for the map", "العودة إلى الخريطة"],
    restartAsk: ["Restart the whole game? The current score will be lost.", "هل تريد إعادة اللعبة كلّها؟ ستفقد النقاط الحالية."],
    quitAsk: ["Return to the control room? The current game will be lost.", "هل تريد العودة إلى غرفة التحكّم؟ ستفقد اللعبة الحالية."],
    yes: ["Yes, continue", "نعم، تابع"],
    shortcuts: ["Keyboard", "لوحة المفاتيح"],
    kAns: ["Choose an answer", "اختيار إجابة"], kNext: ["Check / next", "تحقّق / التالي"], kReplay: ["Replay the audio", "إعادة الصوت"], kUv: ["UV scan", "ماسح الأشعّة"], kPause: ["Pause", "إيقاف مؤقّت"], kFull: ["Full screen", "ملء الشاشة"], kMute: ["Sound effects on / off", "تشغيل المؤثّرات أو إيقافها"]
  };

  EH.t = function (key, vars) {
    var row = T[key];
    if (!row) return key;
    var s = row[EH.prefs.lang === "ar" ? 1 : 0];
    return vars ? s.replace(/\{(\w+)\}/g, function (_, k) { return vars[k] == null ? "" : vars[k]; }) : s;
  };
  /* A value that may be a plain string or { en, ar }. */
  EH.tx = function (v) {
    if (!v) return "";
    if (typeof v === "string") return v;
    return (EH.prefs.lang === "ar" ? v.ar || v.en : v.en || v.ar) || "";
  };
  EH.lessonTitle = function (l) { return EH.prefs.lang === "ar" && l.titleAr ? l.titleAr : l.title; };
  EH.applyLang = function () {
    var ar = EH.prefs.lang === "ar", d = document.documentElement;
    d.lang = ar ? "ar" : "en"; d.dir = ar ? "rtl" : "ltr";
    document.title = "The English Heist" + (ar ? " · " + EH.t("operation") : "");
  };
  EH.i18nTable = T;
})();
