/* ===========================================================
   THE ENGLISH HEIST — built-in lessons
   Everything after "EH.LESSONS =" is plain JSON, in the same format
   the teacher panel exports and imports. It is wrapped in a .js file
   (not .json) so the game also opens by double-clicking index.html,
   where browsers block fetch().
   =========================================================== */
var EH = (typeof window !== "undefined") ? (window.EH = window.EH || {}) : {};
EH.LESSONS =
[
  {
    "id": "present-simple-continuous",
    "title": "Present Simple vs Present Continuous",
    "titleAr": "المضارع البسيط والمضارع المستمر",
    "grades": [6, 7, 8],
    "missions": {
      "sound": {
        "clue": { "en": "\"Listen!\" and \"Look!\" are signals: an action is happening now, so use am / is / are + -ing.", "ar": "كلمتا Listen! و Look! إشارتان إلى حدث يقع الآن، فاستعمل am / is / are مع -ing." },
        "questions": [
          { "type": "listen", "say": "She is opening the door.", "prompt": "Which sentence did the agent say?", "options": ["She is opening the door.", "She opens the door.", "She opened the door.", "She is closing the door."], "answer": 0, "explain": { "en": "\"is opening\" = is + verb-ing. The action is happening now.", "ar": "‏is opening تتكوّن من is مع الفعل المنتهي بـ ‎-ing، فالحدث يقع الآن." } },
          { "type": "listen", "say": "They usually play chess after school.", "prompt": "When do they usually play chess?", "options": ["After school", "Before school", "At school", "After dinner"], "answer": 0, "explain": { "en": "\"usually\" shows a habit, so the verb is Present Simple: play.", "ar": "تدلّ usually على عادة متكرّرة، لذلك جاء الفعل في المضارع البسيط: play." } },
          { "type": "listen", "say": "Listen! The alarm is ringing.", "prompt": "What is happening now?", "options": ["An alarm is ringing.", "A phone is ringing.", "A woman is singing.", "A bell rings every day."], "answer": 0, "explain": { "en": "\"Listen!\" tells us the action is happening at this moment.", "ar": "تخبرنا كلمة Listen! أنّ الحدث يقع في هذه اللحظة." } },
          { "type": "listen", "say": "writing", "prompt": "Which word did you hear?", "options": ["writing", "riding", "waiting", "reading"], "answer": 0, "explain": { "en": "write → writing. Drop the final e, then add -ing.", "ar": "‏write تصبح writing: نحذف حرف e الأخير ثم نضيف ‎-ing." } },
          { "type": "listen", "say": "My brother doesn't like coffee, but he is drinking it today.", "prompt": "What is unusual today?", "options": ["He is drinking coffee.", "He is making coffee.", "He doesn't like tea.", "He is buying coffee."], "answer": 0, "explain": { "en": "Habit: doesn't like. Today: is drinking.", "ar": "العادة: doesn't like، أمّا ما يحدث اليوم: is drinking." } }
        ]
      },
      "words": {
        "clue": { "en": "Time words are keys: always, usually, every day → Present Simple. Now, right now, at the moment → Present Continuous.", "ar": "كلمات الزمن مفاتيح: always و usually و every day للمضارع البسيط، و now و right now و at the moment للمضارع المستمر." },
        "questions": [
          { "type": "scramble", "word": "RUNNING", "prompt": "He is late, so he is ______ to the bus.", "image": "icon:run", "explain": { "en": "run → running. Short vowel + one consonant: double the last letter.", "ar": "‏run تصبح running: نضاعف الحرف الأخير لأنّ قبله حرف علّة قصير." } },
          { "type": "match", "prompt": "Match each action to its picture.", "pairs": [{ "word": "reading", "image": "icon:book" }, { "word": "listening", "image": "icon:headphones" }, { "word": "calling", "image": "icon:phone" }, { "word": "taking photos", "image": "icon:camera" }], "explain": { "en": "These -ing forms describe what someone is doing now.", "ar": "تصف هذه الصيغ المنتهية بـ ‎-ing ما يفعله شخص الآن." } },
          { "type": "build", "prompt": "Build the verb: She is ______ a secret message.", "pieces": ["writ", "ing"], "extra": ["write", "es", "ed"], "image": "icon:pen", "explain": { "en": "write loses its e before -ing: writing.", "ar": "يفقد الفعل write حرف e قبل إضافة ‎-ing: writing." } },
          { "type": "clue", "clues": ["I am an adverb of frequency.", "I mean \"most of the time\".", "She ______ walks to work, but today she is taking the bus."], "options": ["usually", "never", "now", "yesterday"], "answer": 0, "explain": { "en": "usually = most of the time. It goes with the Present Simple.", "ar": "‏usually تعني «في معظم الأوقات»، وتُستعمل مع المضارع البسيط." } },
          { "type": "choice", "prompt": "Which time expression belongs with the Present Continuous?", "options": ["right now", "every day", "on Mondays", "twice a week"], "answer": 0, "explain": { "en": "\"right now\" = at this moment. The others describe habits.", "ar": "‏right now تعني «في هذه اللحظة»، أمّا البقية فتصف عادات." } }
        ]
      },
      "grammar": {
        "clue": { "en": "Some verbs describe states, not actions: know, like, want, need. They normally stay in the Present Simple.", "ar": "بعض الأفعال تصف حالة لا حدثًا، مثل know و like و want و need، وتبقى عادةً في المضارع البسيط." },
        "questions": [
          { "type": "fix", "sentence": "She go to school by bus every day.", "wrong": "go", "options": ["goes", "going", "is go", "gone"], "answer": 0, "explain": { "en": "he / she / it + verb-s in the Present Simple: she goes.", "ar": "مع he و she و it نضيف s أو es إلى الفعل في المضارع البسيط: she goes." } },
          { "type": "gap", "sentence": "Quiet! The baby ____ .", "blanks": ["is sleeping"], "extra": ["sleeps", "sleep", "sleeping"], "explain": { "en": "\"Quiet!\" shows it is happening now: is + sleeping.", "ar": "تدلّ كلمة Quiet! على أنّ الحدث يقع الآن: is sleeping." } },
          { "type": "pick", "prompt": "Only one sentence is correct. Find it.", "options": ["We are playing football now.", "We playing football now.", "We plays football now.", "We is playing football now."], "answer": 0, "explain": { "en": "we + are + playing.", "ar": "مع we نستعمل are ثم الفعل مع ‎-ing." } },
          { "type": "fix", "sentence": "Look! The cat is climb the tree.", "wrong": "climb", "options": ["climbing", "climbs", "climbed", "to climb"], "answer": 0, "explain": { "en": "After is we need verb-ing: is climbing.", "ar": "بعد is نحتاج إلى الفعل مع ‎-ing: is climbing." } },
          { "type": "choice", "prompt": "Water ______ at 100 degrees Celsius.", "options": ["boils", "is boiling", "boil", "boiling"], "answer": 0, "explain": { "en": "Scientific facts use the Present Simple.", "ar": "نستعمل المضارع البسيط مع الحقائق العلمية." } },
          { "type": "gap", "sentence": "He usually ____ tea, but today he ____ juice.", "blanks": ["drinks", "is drinking"], "extra": ["drink", "drinking"], "explain": { "en": "usually → drinks. today (different from the habit) → is drinking.", "ar": "مع usually نقول drinks، ومع today بخلاف العادة نقول is drinking." } }
        ]
      },
      "files": {
        "clue": { "en": "Detectives compare. Find what people usually do, then find what they are doing today. The difference is the evidence.", "ar": "المحقّق يقارن: ابحث عمّا يفعله الناس عادةً، ثم عمّا يفعلونه اليوم، فالفرق هو الدليل." },
        "document": {
          "title": "The Morning of Agent Falcon",
          "code": "FILE 07-F",
          "paragraphs": [
            "Agent Falcon lives in a quiet flat near the old museum. She gets up at six o'clock every day and drinks a cup of mint tea. She usually walks to work because she hates traffic.",
            "Today is different. It is raining, so Falcon is taking the bus. She is carrying a small blue bag, and she is not talking to anyone.",
            "At the museum, the guard always checks every visitor. This morning he is not standing at the door. He is drinking coffee and watching football on his phone.",
            "Falcon smiles and closes her umbrella. Inside the handle there is a tiny golden key. She never forgets her umbrella, even on sunny days."
          ]
        },
        "questions": [
          { "type": "choice", "prompt": "How does Falcon usually go to work?", "options": ["On foot", "By bus", "By car", "By bicycle"], "answer": 0, "evidence": "She usually walks to work because she hates traffic.", "explain": { "en": "\"usually walks\" = on foot. That is her habit.", "ar": "‏usually walks تعني سيرًا على الأقدام، وهذه عادتها." } },
          { "type": "evidence", "prompt": "Find the sentence that explains why Falcon is on the bus today.", "evidence": "It is raining, so Falcon is taking the bus.", "explain": { "en": "\"so\" links the reason (rain) to the result (the bus).", "ar": "تربط so بين السبب (المطر) والنتيجة (ركوب الحافلة)." } },
          { "type": "choice", "prompt": "What is the guard doing this morning?", "options": ["Watching football", "Checking visitors", "Standing at the door", "Talking to Falcon"], "answer": 0, "evidence": "He is drinking coffee and watching football on his phone.", "explain": { "en": "\"is drinking ... and watching\" tells us what he is doing now.", "ar": "تخبرنا is drinking ... and watching بما يفعله الآن." } },
          { "type": "evidence", "prompt": "Find the sentence that shows the guard's normal routine.", "evidence": "At the museum, the guard always checks every visitor.", "explain": { "en": "\"always checks\" is Present Simple, so it is a routine.", "ar": "‏always checks في المضارع البسيط، فهي عادة ثابتة." } },
          { "type": "choice", "prompt": "Where is the golden key?", "options": ["Inside the umbrella handle", "In the blue bag", "Under the tea cup", "In the guard's phone"], "answer": 0, "evidence": "Inside the handle there is a tiny golden key.", "explain": { "en": "\"the handle\" is the handle of her umbrella.", "ar": "المقصود بـ the handle مقبض مظلّتها." } }
        ]
      },
      "final": {
        "clue": { "en": "Ask one question before you choose a tense: is it a habit, or is it happening now?", "ar": "اسأل نفسك قبل اختيار الزمن: هل هي عادة أم حدث يقع الآن؟" },
        "questions": [
          { "type": "scramble", "skill": "vocabulary", "word": "WATCHING", "prompt": "Be careful! The camera is ______ us.", "image": "icon:camera", "explain": { "en": "watch + ing = watching. It is happening now.", "ar": "‏watch مع ‎-ing تصبح watching، والحدث يقع الآن." } },
          { "type": "fix", "skill": "grammar", "sentence": "The guard don't sleep at night.", "wrong": "don't", "options": ["doesn't", "isn't", "aren't", "not"], "answer": 0, "explain": { "en": "the guard = he → doesn't sleep.", "ar": "‏the guard مفرد غائب، فنقول doesn't sleep." } },
          { "type": "listen", "skill": "listening", "say": "The guard usually stands here, but now he is eating his dinner.", "prompt": "What is the guard doing now?", "options": ["Eating dinner", "Standing here", "Cooking dinner", "Sleeping"], "answer": 0, "explain": { "en": "usually stands = habit. now he is eating = this moment.", "ar": "‏usually stands عادة، أمّا now he is eating فحدث يقع الآن." } },
          { "type": "choice", "skill": "reading", "passage": "The exit door opens at nine every night. Tonight it is opening at eight because the director is leaving early. Bring all your keys, and do not use the lift.", "prompt": "What time is the exit door opening tonight?", "options": ["At eight", "At nine", "At ten", "It is not opening"], "answer": 0, "explain": { "en": "Every night: nine. Tonight is different: eight.", "ar": "كلّ ليلة في التاسعة، أمّا الليلة فالأمر مختلف: في الثامنة." } },
          { "type": "gap", "skill": "grammar", "sentence": "Run! The door ____ ! It always ____ at eight.", "blanks": ["is closing", "closes"], "extra": ["close", "closing"], "explain": { "en": "Run! → now → is closing. always → closes.", "ar": "‏Run! تدلّ على الآن: is closing، و always تدلّ على عادة: closes." } }
        ]
      }
    }
  },
  {
    "id": "vocabulary-city-travel",
    "title": "Vocabulary: City and Travel",
    "titleAr": "مفردات: المدينة والسفر",
    "grades": [5, 6, 7],
    "missions": {
      "sound": {
        "clue": { "en": "Say long words in beats: um-BREL-la, mu-SE-um, pass-port. Clap once for each beat.", "ar": "انطق الكلمات الطويلة على مقاطع: um-BREL-la ثم mu-SE-um ثم pass-port، وصفّق مرّة لكلّ مقطع." },
        "questions": [
          { "type": "listen", "say": "passport", "prompt": "Which word did you hear?", "options": ["passport", "password", "postcard", "airport"], "answer": 0, "explain": { "en": "A passport is the small book you show when you enter a country.", "ar": "‏passport هو جواز السفر الذي تُبرزه عند دخول بلد." } },
          { "type": "listen", "say": "Turn left at the bridge.", "prompt": "Where should you turn left?", "options": ["At the bridge", "At the museum", "At the bus stop", "At the bank"], "answer": 0, "explain": { "en": "A bridge lets people cross a river or a road.", "ar": "الجسر (bridge) يعبر به الناس فوق نهر أو طريق." } },
          { "type": "listen", "say": "The train leaves at half past seven.", "prompt": "What time does the train leave?", "options": ["7:30", "7:15", "6:30", "8:30"], "answer": 0, "explain": { "en": "half past seven = 7:30.", "ar": "‏half past seven تعني السابعة والنصف." } },
          { "type": "listen", "say": "I need a ticket to the city, please.", "prompt": "Where is the speaker?", "options": ["At a station", "At a hospital", "At a restaurant", "At a library"], "answer": 0, "explain": { "en": "We buy a ticket at a station.", "ar": "نشتري التذكرة (ticket) من المحطّة." } },
          { "type": "listen", "say": "Don't forget your umbrella. It's raining.", "prompt": "What should you take?", "options": ["An umbrella", "A camera", "A suitcase", "A map"], "answer": 0, "explain": { "en": "An umbrella keeps you dry in the rain.", "ar": "تحميك المظلّة (umbrella) من المطر." } }
        ]
      },
      "words": {
        "clue": { "en": "Many travel words are two small words joined together: pass + port, suit + case, air + port.", "ar": "كثير من كلمات السفر كلمتان صغيرتان متّصلتان: pass + port و suit + case و air + port." },
        "questions": [
          { "type": "scramble", "word": "BRIDGE", "prompt": "We cross the river on a ______.", "image": "icon:bridge", "explain": { "en": "The d in bridge is almost silent. Remember it when you spell.", "ar": "حرف d في bridge يكاد لا يُسمع، فتذكّره عند الكتابة." } },
          { "type": "match", "prompt": "Match each word to its picture.", "pairs": [{ "word": "suitcase", "image": "icon:suitcase" }, { "word": "ticket", "image": "icon:ticket" }, { "word": "compass", "image": "icon:compass" }, { "word": "map", "image": "icon:map" }], "explain": { "en": "Four things a good traveller never forgets.", "ar": "أربعة أشياء لا ينساها المسافر الجيّد." } },
          { "type": "build", "prompt": "Build the word: a place where planes land.", "pieces": ["air", "port"], "extra": ["pass", "case", "suit"], "image": "icon:plane", "explain": { "en": "air + port = airport.", "ar": "‏air مع port تصبح airport، أي المطار." } },
          { "type": "clue", "clues": ["It is a building in the city.", "You can see very old things inside it.", "Be quiet, and do not touch the paintings!"], "options": ["museum", "hospital", "market", "station"], "answer": 0, "explain": { "en": "A museum keeps old and important things.", "ar": "يحفظ المتحف (museum) الأشياء القديمة والمهمّة." } },
          { "type": "choice", "prompt": "A person who travels to many places is a ______.", "options": ["traveller", "driver", "teacher", "waiter"], "answer": 0, "explain": { "en": "travel + er = traveller. The ending -er often means a person who does something.", "ar": "‏travel مع ‎-er تصبح traveller، واللاحقة ‎-er تدلّ غالبًا على من يقوم بالفعل." } }
        ]
      },
      "grammar": {
        "clue": { "en": "Small words open big doors: at the station, on the train, in the city.", "ar": "كلمات صغيرة تفتح أبوابًا كبيرة: at the station و on the train و in the city." },
        "questions": [
          { "type": "gap", "sentence": "We are waiting ____ the bus stop.", "blanks": ["at"], "extra": ["in", "on", "of"], "explain": { "en": "Use at for an exact point: at the bus stop.", "ar": "نستعمل at لنقطة محدّدة: at the bus stop." } },
          { "type": "fix", "sentence": "There is three museums in this city.", "wrong": "is", "options": ["are", "was", "be", "has"], "answer": 0, "explain": { "en": "three museums is plural → There are.", "ar": "‏three museums جمع، فنقول There are." } },
          { "type": "pick", "prompt": "Only one sentence is correct. Find it.", "options": ["She has an umbrella.", "She has a umbrella.", "She have an umbrella.", "She has umbrella an."], "answer": 0, "explain": { "en": "an before a vowel sound: an umbrella.", "ar": "نستعمل an قبل الصوت المتحرّك: an umbrella." } },
          { "type": "fix", "sentence": "The train is more fast than the bus.", "wrong": "more fast", "options": ["faster", "fastest", "most fast", "fast"], "answer": 0, "explain": { "en": "Short adjectives take -er: fast → faster.", "ar": "الصفات القصيرة تأخذ ‎-er: ‏fast تصبح faster." } },
          { "type": "gap", "sentence": "Go ____ the bridge and turn ____ .", "blanks": ["across", "left"], "extra": ["under", "straight"], "explain": { "en": "across the bridge = from one side to the other.", "ar": "‏across the bridge تعني من جانب إلى آخر." } }
        ]
      },
      "files": {
        "clue": { "en": "New word? Read the sentence before it and the sentence after it. They usually explain it.", "ar": "كلمة جديدة؟ اقرأ الجملة التي قبلها والجملة التي بعدها، فكثيرًا ما تشرحانها." },
        "document": {
          "title": "A Ticket to the Old City",
          "code": "FILE 12-C",
          "paragraphs": [
            "Sami is a young traveller from a small town by the sea. On Friday he buys a train ticket to the old city. He packs a map, a camera and a warm jacket in his suitcase.",
            "The train leaves the station at eight o'clock. Sami sits next to the window and looks at the green fields. An old woman beside him is carrying a heavy box.",
            "When they arrive, the woman cannot lift the box. Sami carries it across the bridge to the museum. She thanks him and gives him a small brass compass.",
            "“This compass does not point north,” she says. “It points to the person who needs help.” Sami smiles and puts it in his pocket."
          ]
        },
        "questions": [
          { "type": "choice", "prompt": "What does Sami pack in his suitcase?", "options": ["A map, a camera and a jacket", "A map, a compass and a book", "A camera and an umbrella", "A ticket and a box"], "answer": 0, "evidence": "He packs a map, a camera and a warm jacket in his suitcase.", "explain": { "en": "to pack = to put things in a bag before a trip.", "ar": "‏to pack تعني وضع الأغراض في الحقيبة قبل السفر." } },
          { "type": "evidence", "prompt": "Find the sentence that tells us when the train leaves.", "evidence": "The train leaves the station at eight o'clock.", "explain": { "en": "\"at eight o'clock\" gives the time.", "ar": "تحدّد عبارة at eight o'clock الوقت." } },
          { "type": "choice", "prompt": "Why does Sami carry the box?", "options": ["The woman cannot lift it.", "He wants to buy it.", "It belongs to him.", "The museum is closed."], "answer": 0, "evidence": "When they arrive, the woman cannot lift the box.", "explain": { "en": "to lift = to move something up. The box is too heavy for her.", "ar": "‏to lift تعني الرفع، والصندوق ثقيل عليها." } },
          { "type": "evidence", "prompt": "Find the sentence that shows the woman is grateful.", "evidence": "She thanks him and gives him a small brass compass.", "explain": { "en": "She thanks him and gives him a gift.", "ar": "إنّها تشكره وتقدّم له هديّة." } },
          { "type": "choice", "prompt": "What is special about the compass?", "options": ["It points to people who need help.", "It always points north.", "It is made of gold.", "It tells the time."], "answer": 0, "evidence": "It points to the person who needs help.", "explain": { "en": "A normal compass points north. This one is different.", "ar": "البوصلة العادية تشير إلى الشمال، أمّا هذه فمختلفة." } }
        ]
      },
      "final": {
        "clue": { "en": "To remember a new word, use it in a sentence about your own day.", "ar": "لتتذكّر كلمة جديدة، استعملها في جملة عن يومك." },
        "questions": [
          { "type": "scramble", "skill": "vocabulary", "word": "STATION", "prompt": "We take the train from the ______.", "image": "icon:train", "explain": { "en": "-tion is pronounced \"shun\": sta-tion.", "ar": "تُنطق ‎-tion مثل shun: ‏sta-tion." } },
          { "type": "listen", "skill": "listening", "say": "Go straight, then turn right at the hospital.", "prompt": "Where do you turn right?", "options": ["At the hospital", "At the hotel", "At the station", "At the school"], "answer": 0, "explain": { "en": "hospital and hotel both start with \"ho\", so listen to the ending.", "ar": "تبدأ hospital و hotel بالصوت نفسه، فانتبه إلى نهاية الكلمة." } },
          { "type": "fix", "skill": "grammar", "sentence": "He travel to the city every week.", "wrong": "travel", "options": ["travels", "travelling", "traveler", "to travel"], "answer": 0, "explain": { "en": "he + travels in the Present Simple.", "ar": "مع he نقول travels في المضارع البسيط." } },
          { "type": "choice", "skill": "reading", "passage": "Welcome, traveller. Leave your suitcase at the station. Take the green bus to the old bridge. The exit is behind the museum, not in front of it.", "prompt": "Where is the exit?", "options": ["Behind the museum", "In front of the museum", "On the green bus", "Under the bridge"], "answer": 0, "explain": { "en": "behind is the opposite of in front of.", "ar": "‏behind (خلف) عكس in front of (أمام)." } },
          { "type": "match", "skill": "vocabulary", "prompt": "Match the last three words to escape.", "pairs": [{ "word": "plane", "image": "icon:plane" }, { "word": "bicycle", "image": "icon:bicycle" }, { "word": "bus", "image": "icon:bus" }], "explain": { "en": "by plane, by bicycle, by bus. Use by for transport.", "ar": "نستعمل by مع وسائل النقل: by plane و by bicycle و by bus." } }
        ]
      }
    }
  }
]
;
if (typeof module === "object" && module.exports) module.exports = EH.LESSONS;
