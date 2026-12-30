// Daily treasure: one chest a day hidden on a 7×7 sea, six digs, the same chest for everyone in the world.
// Lives inside Mofi as a mode of its own; follows the game's language and sound settings.
const DAILY={on:0};{
const N=7,MAXD=6,EPOCH=Date.UTC(2026,11,26); // puzzle #1 = 26 Dec 2026, like the first public version
const ARROWS={"-1,-1":"↖","0,-1":"↑","1,-1":"↗","-1,0":"←","1,0":"→","-1,1":"↙","0,1":"↓","1,1":"↘"};
const BAND=d=>d<=1?1:d===2?2:d<=4?3:4,BEMO=["","🔥","🌡️","💧","🧊"],AEMO={"↖":"↖️","↑":"⬆️","↗":"↗️","←":"⬅️","→":"➡️","↙":"↙️","↓":"⬇️","↘":"↘️"};
const SHARE_URL="https://playcarclue.to/mofi/#daily";
// words of the daily mode; the languages added later carry theirs in js/lang/<code>.js under $daily
const DT={
ar:{title:"كنز اليوم",l1:"قريب جداً",l2:"قريب",l3:"بعيد",l4:"بعيد جداً",l5:"صخرة",share:"مشاركة النتيجة",practice:"جولة تدريب",hTitle:"كيف تلعب؟",
 h1:"كل يوم في كنز واحد مخبّى بالبحر. عندك 6 حفرات لتلاقيه.",h2:"كل حفرة بتعطيك بوصلة: سهم باتجاه الكنز، ولون يقلّك قد إيش هو قريب.",
 h3:"أحمر = على بعد خطوة وحدة",h4:"برتقالي = خطوتين",h5:"أزرق = 3 أو 4 خطوات",h6:"ثلجي = 5 خطوات أو أكثر",
 h7:"🪨 الصخور ما بتنحفر. 🌀 الدوامة بتخرّب البوصلة لهالحفرة. الخطوة بتنحسب بالمربعات (بالعرض أو بالطول أو بالزاوية).",
 h8:"نفس الكنز لكل اللاعبين بالعالم كل يوم — شارك نتيجتك وقارن!",sTitle:"إحصائياتك",played:"لعبت",winp:"نسبة الفوز",streak:"سلسلة",max:"أطول سلسلة",distT:"توزيع الحفرات",
 start:"اضغط على أي مربع بحر عشان تحفر",left:n=>`باقي ${n} حفرات`,left1:"باقي حفرة وحدة!",whirl:"🌀 دوامة! البوصلة لفّت وما عطتك شي",win:n=>`🎉 لقيت الكنز بـ ${n} حفرات!`,winT:"يا سلام يا قبطان!",
 lose:"💀 خلصت الحفرات… الكنز كان هون",loseT:"غرق الحظ اليوم",next:"الكنز الجاي بعد",copied:"✅ انسخ النص وشاركه مع أصحابك",copiedOk:"✅ تم النسخ!",practiceT:"جولة تدريب",practiceMsg:"هاي جولة تدريب — ما بتنحسب بالإحصائيات"},
en:{title:"Daily treasure",l1:"very hot",l2:"warm",l3:"cold",l4:"freezing",l5:"rock",share:"Share result",practice:"Practice round",hTitle:"How to play",
 h1:"Every day one treasure is hidden at sea. You have 6 digs to find it.",h2:"Each dig gives you a compass: an arrow pointing toward the treasure, and a colour telling you how close it is.",
 h3:"Red = one step away",h4:"Orange = two steps",h5:"Blue = 3 or 4 steps",h6:"Icy = 5 steps or more",
 h7:"🪨 Rocks can't be dug. 🌀 A whirlpool breaks the compass for that dig. A step is one square in any direction, diagonals included.",
 h8:"Same treasure for every player in the world each day — share your result and compare!",sTitle:"Your stats",played:"Played",winp:"Win %",streak:"Streak",max:"Max streak",distT:"Dig distribution",
 start:"Tap any sea square to dig",left:n=>`${n} digs left`,left1:"Last dig!",whirl:"🌀 Whirlpool! The compass spun and told you nothing",win:n=>`🎉 You found the treasure in ${n} digs!`,winT:"Well done, Captain!",
 lose:"💀 Out of digs… the treasure was here",loseT:"Sunk today",next:"Next treasure in",copied:"✅ Copy the text and share it",copiedOk:"✅ Copied!",practiceT:"Practice round",practiceMsg:"Practice round — not counted in your stats"},
fr:{title:"Trésor du jour",l1:"très chaud",l2:"chaud",l3:"froid",l4:"glacial",l5:"rocher",share:"Partager le résultat",practice:"Partie d'entraînement",hTitle:"Comment jouer",
 h1:"Chaque jour, un trésor est caché en mer. Tu as 6 coups de pelle pour le trouver.",h2:"Chaque fouille te donne une boussole : une flèche vers le trésor et une couleur qui indique s'il est proche.",
 h3:"Rouge = à une case",h4:"Orange = deux cases",h5:"Bleu = 3 ou 4 cases",h6:"Glacé = 5 cases ou plus",
 h7:"🪨 Les rochers ne se creusent pas. 🌀 Le tourbillon casse la boussole pour cette fouille. Une case dans n'importe quelle direction, diagonales comprises.",
 h8:"Le même trésor pour tous les joueurs du monde chaque jour — partage ton résultat et compare !",sTitle:"Tes statistiques",played:"Parties",winp:"% victoires",streak:"Série",max:"Meilleure série",distT:"Répartition des fouilles",
 start:"Touche une case de mer pour creuser",left:n=>`${n} fouilles restantes`,left1:"Dernière fouille !",whirl:"🌀 Tourbillon ! La boussole a tourné sans rien dire",win:n=>`🎉 Trésor trouvé en ${n} fouilles !`,winT:"Bravo, capitaine !",
 lose:"💀 Plus de fouilles… le trésor était ici",loseT:"Coulé aujourd'hui",next:"Prochain trésor dans",copied:"✅ Copie le texte et partage-le",copiedOk:"✅ Copié !",practiceT:"Entraînement",practiceMsg:"Partie d'entraînement — non comptée dans tes stats"},
es:{title:"Tesoro del día",l1:"muy caliente",l2:"tibio",l3:"frío",l4:"helado",l5:"roca",share:"Compartir resultado",practice:"Ronda de práctica",hTitle:"Cómo jugar",
 h1:"Cada día hay un tesoro escondido en el mar. Tienes 6 excavaciones para encontrarlo.",h2:"Cada excavación te da una brújula: una flecha hacia el tesoro y un color que indica lo cerca que está.",
 h3:"Rojo = a un paso",h4:"Naranja = dos pasos",h5:"Azul = 3 o 4 pasos",h6:"Hielo = 5 pasos o más",
 h7:"🪨 Las rocas no se pueden excavar. 🌀 El remolino rompe la brújula en esa excavación. Un paso es una casilla en cualquier dirección, diagonales incluidas.",
 h8:"El mismo tesoro para todos los jugadores del mundo cada día — ¡comparte tu resultado y compara!",sTitle:"Tus estadísticas",played:"Jugadas",winp:"% victorias",streak:"Racha",max:"Mejor racha",distT:"Distribución de excavaciones",
 start:"Toca cualquier casilla de mar para excavar",left:n=>`Quedan ${n} excavaciones`,left1:"¡Última excavación!",whirl:"🌀 ¡Remolino! La brújula giró y no dijo nada",win:n=>`🎉 ¡Encontraste el tesoro en ${n} excavaciones!`,winT:"¡Bien hecho, capitán!",
 lose:"💀 Sin excavaciones… el tesoro estaba aquí",loseT:"Hundido hoy",next:"Próximo tesoro en",copied:"✅ Copia el texto y compártelo",copiedOk:"✅ ¡Copiado!",practiceT:"Práctica",practiceMsg:"Ronda de práctica — no cuenta en tus estadísticas"},
pt:{title:"Tesouro do dia",l1:"muito quente",l2:"morno",l3:"frio",l4:"congelante",l5:"rocha",share:"Partilhar resultado",practice:"Ronda de treino",hTitle:"Como jogar",
 h1:"Todos os dias há um tesouro escondido no mar. Tens 6 escavações para o encontrar.",h2:"Cada escavação dá-te uma bússola: uma seta a apontar para o tesouro e uma cor que indica a distância.",
 h3:"Vermelho = a um passo",h4:"Laranja = dois passos",h5:"Azul = 3 ou 4 passos",h6:"Gelo = 5 passos ou mais",
 h7:"🪨 As rochas não se escavam. 🌀 O redemoinho estraga a bússola nessa escavação. Um passo é uma casa em qualquer direção, diagonais incluídas.",
 h8:"O mesmo tesouro para todos os jogadores do mundo todos os dias — partilha o teu resultado e compara!",sTitle:"As tuas estatísticas",played:"Jogos",winp:"% vitórias",streak:"Sequência",max:"Melhor sequência",distT:"Distribuição de escavações",
 start:"Toca numa casa de mar para escavar",left:n=>`Faltam ${n} escavações`,left1:"Última escavação!",whirl:"🌀 Redemoinho! A bússola girou e não disse nada",win:n=>`🎉 Encontraste o tesouro em ${n} escavações!`,winT:"Muito bem, capitão!",
 lose:"💀 Acabaram as escavações… o tesouro estava aqui",loseT:"Afundado hoje",next:"Próximo tesouro em",copied:"✅ Copia o texto e partilha",copiedOk:"✅ Copiado!",practiceT:"Treino",practiceMsg:"Ronda de treino — não conta nas estatísticas"},
de:{title:"Schatz des Tages",l1:"sehr heiß",l2:"warm",l3:"kalt",l4:"eiskalt",l5:"Fels",share:"Ergebnis teilen",practice:"Übungsrunde",hTitle:"So wird gespielt",
 h1:"Jeden Tag ist ein Schatz im Meer versteckt. Du hast 6 Grabungen, um ihn zu finden.",h2:"Jede Grabung gibt dir einen Kompass: einen Pfeil Richtung Schatz und eine Farbe, die zeigt, wie nah er ist.",
 h3:"Rot = einen Schritt entfernt",h4:"Orange = zwei Schritte",h5:"Blau = 3 oder 4 Schritte",h6:"Eisig = 5 Schritte oder mehr",
 h7:"🪨 Felsen kann man nicht ausgraben. 🌀 Der Strudel verwirrt den Kompass bei dieser Grabung. Ein Schritt ist ein Feld in jede Richtung, auch diagonal.",
 h8:"Jeden Tag derselbe Schatz für alle Spieler weltweit — teile dein Ergebnis und vergleiche!",sTitle:"Deine Statistik",played:"Gespielt",winp:"Siegquote",streak:"Serie",max:"Beste Serie",distT:"Verteilung der Grabungen",
 start:"Tippe auf ein Meeresfeld, um zu graben",left:n=>`Noch ${n} Grabungen`,left1:"Letzte Grabung!",whirl:"🌀 Strudel! Der Kompass drehte sich und verriet nichts",win:n=>`🎉 Schatz in ${n} Grabungen gefunden!`,winT:"Gut gemacht, Kapitän!",
 lose:"💀 Keine Grabungen mehr… der Schatz war hier",loseT:"Heute gesunken",next:"Nächster Schatz in",copied:"✅ Kopiere den Text und teile ihn",copiedOk:"✅ Kopiert!",practiceT:"Übung",practiceMsg:"Übungsrunde — zählt nicht für deine Statistik"},
tr:{title:"Günün hazinesi",l1:"çok sıcak",l2:"ılık",l3:"soğuk",l4:"buz gibi",l5:"kaya",share:"Sonucu paylaş",practice:"Alıştırma turu",hTitle:"Nasıl oynanır?",
 h1:"Her gün denizde bir hazine saklı. Onu bulmak için 6 kazı hakkın var.",h2:"Her kazı sana bir pusula verir: hazineye doğru bir ok ve ne kadar yakın olduğunu gösteren bir renk.",
 h3:"Kırmızı = bir adım uzakta",h4:"Turuncu = iki adım",h5:"Mavi = 3 veya 4 adım",h6:"Buz = 5 adım veya daha fazla",
 h7:"🪨 Kayalar kazılamaz. 🌀 Girdap o kazıda pusulayı bozar. Bir adım, çapraz dahil her yöne bir karedir.",
 h8:"Her gün dünyadaki tüm oyuncular için aynı hazine — sonucunu paylaş ve karşılaştır!",sTitle:"İstatistiklerin",played:"Oynanan",winp:"Kazanma %",streak:"Seri",max:"En uzun seri",distT:"Kazı dağılımı",
 start:"Kazmak için bir deniz karesine dokun",left:n=>`${n} kazı kaldı`,left1:"Son kazı!",whirl:"🌀 Girdap! Pusula döndü ve hiçbir şey söylemedi",win:n=>`🎉 Hazineyi ${n} kazıda buldun!`,winT:"Aferin kaptan!",
 lose:"💀 Kazılar bitti… hazine buradaydı",loseT:"Bugün battın",next:"Sonraki hazine",copied:"✅ Metni kopyala ve paylaş",copiedOk:"✅ Kopyalandı!",practiceT:"Alıştırma",practiceMsg:"Alıştırma turu — istatistiklere sayılmaz"},
ru:{title:"Клад дня",l1:"очень горячо",l2:"тепло",l3:"холодно",l4:"ледяно",l5:"скала",share:"Поделиться результатом",practice:"Тренировка",hTitle:"Как играть",
 h1:"Каждый день в море спрятан один клад. У тебя 6 попыток, чтобы его найти.",h2:"Каждая попытка даёт компас: стрелку к кладу и цвет, показывающий, насколько он близко.",
 h3:"Красный = в одном шаге",h4:"Оранжевый = два шага",h5:"Синий = 3 или 4 шага",h6:"Ледяной = 5 шагов и больше",
 h7:"🪨 Скалы копать нельзя. 🌀 Водоворот ломает компас на эту попытку. Шаг — одна клетка в любую сторону, включая диагонали.",
 h8:"Один и тот же клад для всех игроков мира каждый день — поделись результатом и сравни!",sTitle:"Твоя статистика",played:"Сыграно",winp:"% побед",streak:"Серия",max:"Лучшая серия",distT:"Распределение попыток",
 start:"Нажми на любую клетку моря, чтобы копать",left:n=>`Осталось попыток: ${n}`,left1:"Последняя попытка!",whirl:"🌀 Водоворот! Компас закрутился и ничего не показал",win:n=>`🎉 Клад найден за ${n} попыток!`,winT:"Отлично, капитан!",
 lose:"💀 Попытки кончились… клад был здесь",loseT:"Сегодня ко дну",next:"Следующий клад через",copied:"✅ Скопируй текст и поделись",copiedOk:"✅ Скопировано!",practiceT:"Тренировка",practiceMsg:"Тренировка — не идёт в статистику"},
ur:{title:"آج کا خزانہ",l1:"بہت گرم",l2:"گرم",l3:"ٹھنڈا",l4:"برفیلا",l5:"چٹان",share:"نتیجہ شیئر کریں",practice:"مشق کا راؤنڈ",hTitle:"کیسے کھیلیں",
 h1:"ہر دن سمندر میں ایک خزانہ چھپا ہوتا ہے۔ اسے ڈھونڈنے کے لیے آپ کے پاس 6 کھدائیاں ہیں۔",h2:"ہر کھدائی ایک قطب نما دیتی ہے: خزانے کی طرف تیر اور ایک رنگ جو بتاتا ہے کہ وہ کتنا قریب ہے۔",
 h3:"سرخ = ایک قدم دور",h4:"نارنجی = دو قدم",h5:"نیلا = 3 یا 4 قدم",h6:"برفیلا = 5 قدم یا زیادہ",
 h7:"🪨 چٹانیں کھودی نہیں جا سکتیں۔ 🌀 بھنور اس کھدائی کا قطب نما خراب کر دیتا ہے۔ ایک قدم = کسی بھی سمت میں ایک خانہ، ترچھا بھی۔",
 h8:"ہر دن دنیا کے تمام کھلاڑیوں کے لیے ایک ہی خزانہ — نتیجہ شیئر کریں اور موازنہ کریں!",sTitle:"آپ کے اعداد و شمار",played:"کھیلے",winp:"جیت %",streak:"سلسلہ",max:"طویل ترین سلسلہ",distT:"کھدائیوں کی تقسیم",
 start:"کھودنے کے لیے سمندر کے کسی خانے پر ٹیپ کریں",left:n=>`${n} کھدائیاں باقی`,left1:"آخری کھدائی!",whirl:"🌀 بھنور! قطب نما گھوم گیا اور کچھ نہ بتایا",win:n=>`🎉 آپ نے ${n} کھدائیوں میں خزانہ پا لیا!`,winT:"شاباش کپتان!",
 lose:"💀 کھدائیاں ختم… خزانہ یہاں تھا",loseT:"آج ڈوب گئے",next:"اگلا خزانہ",copied:"✅ متن کاپی کر کے شیئر کریں",copiedOk:"✅ کاپی ہو گیا!",practiceT:"مشق",practiceMsg:"مشق کا راؤنڈ — اعداد و شمار میں شمار نہیں ہوتا"},
fa:{title:"گنج امروز",l1:"خیلی داغ",l2:"گرم",l3:"سرد",l4:"یخ‌زده",l5:"صخره",share:"اشتراک نتیجه",practice:"دور تمرینی",hTitle:"چطور بازی کنیم",
 h1:"هر روز یک گنج در دریا پنهان است. ۶ حفر فرصت داری تا پیدایش کنی.",h2:"هر حفر یک قطب‌نما می‌دهد: فلشی به سمت گنج و رنگی که می‌گوید چقدر نزدیک است.",
 h3:"قرمز = یک قدم فاصله",h4:"نارنجی = دو قدم",h5:"آبی = ۳ یا ۴ قدم",h6:"یخی = ۵ قدم یا بیشتر",
 h7:"🪨 صخره‌ها را نمی‌شود کند. 🌀 گرداب قطب‌نمای آن حفر را خراب می‌کند. هر قدم یک خانه در هر جهت است، حتی مورب.",
 h8:"هر روز یک گنج برای همه بازیکنان دنیا — نتیجه‌ات را به اشتراک بگذار و مقایسه کن!",sTitle:"آمار تو",played:"بازی‌ها",winp:"درصد برد",streak:"رکورد پیاپی",max:"بهترین رکورد",distT:"توزیع حفرها",
 start:"روی یکی از خانه‌های دریا بزن تا حفر کنی",left:n=>`${n} حفر مانده`,left1:"آخرین حفر!",whirl:"🌀 گرداب! قطب‌نما چرخید و چیزی نگفت",win:n=>`🎉 گنج را با ${n} حفر پیدا کردی!`,winT:"آفرین کاپیتان!",
 lose:"💀 حفرها تمام شد… گنج اینجا بود",loseT:"امروز غرق شدی",next:"گنج بعدی تا",copied:"✅ متن را کپی کن و به اشتراک بگذار",copiedOk:"✅ کپی شد!",practiceT:"تمرین",practiceMsg:"دور تمرینی — در آمار حساب نمی‌شود"},
hi:{title:"आज का खज़ाना",l1:"बहुत गर्म",l2:"गर्म",l3:"ठंडा",l4:"बर्फीला",l5:"चट्टान",share:"नतीजा साझा करें",practice:"अभ्यास राउंड",hTitle:"कैसे खेलें",
 h1:"हर दिन समुद्र में एक खज़ाना छिपा होता है। उसे खोजने के लिए आपके पास 6 खुदाई हैं।",h2:"हर खुदाई एक कम्पास देती है: खज़ाने की ओर तीर और एक रंग जो बताता है कि वह कितना पास है।",
 h3:"लाल = एक कदम दूर",h4:"नारंगी = दो कदम",h5:"नीला = 3 या 4 कदम",h6:"बर्फीला = 5 कदम या ज़्यादा",
 h7:"🪨 चट्टानें खोदी नहीं जा सकतीं। 🌀 भँवर उस खुदाई का कम्पास बिगाड़ देता है। एक कदम = किसी भी दिशा में एक खाना, तिरछा भी।",
 h8:"हर दिन दुनिया के सभी खिलाड़ियों के लिए एक ही खज़ाना — नतीजा साझा करें और तुलना करें!",sTitle:"आपके आँकड़े",played:"खेले",winp:"जीत %",streak:"सिलसिला",max:"सबसे लंबा सिलसिला",distT:"खुदाई का वितरण",
 start:"खोदने के लिए समुद्र के किसी खाने पर टैप करें",left:n=>`${n} खुदाई बाकी`,left1:"आख़िरी खुदाई!",whirl:"🌀 भँवर! कम्पास घूम गया और कुछ नहीं बताया",win:n=>`🎉 आपने ${n} खुदाई में खज़ाना पा लिया!`,winT:"शाबाश कप्तान!",
 lose:"💀 खुदाई ख़त्म… खज़ाना यहाँ था",loseT:"आज डूब गए",next:"अगला खज़ाना",copied:"✅ टेक्स्ट कॉपी करके साझा करें",copiedOk:"✅ कॉपी हो गया!",practiceT:"अभ्यास",practiceMsg:"अभ्यास राउंड — आँकड़ों में नहीं गिना जाता"},
bn:{title:"আজকের গুপ্তধন",l1:"খুব গরম",l2:"গরম",l3:"ঠান্ডা",l4:"বরফঠান্ডা",l5:"পাথর",share:"ফলাফল শেয়ার করুন",practice:"অনুশীলন রাউন্ড",hTitle:"কীভাবে খেলবেন",
 h1:"প্রতিদিন সমুদ্রে একটি গুপ্তধন লুকানো থাকে। এটি খুঁজে পেতে আপনার ৬টি খোঁড়ার সুযোগ আছে।",h2:"প্রতিটি খোঁড়া আপনাকে একটি কম্পাস দেয়: গুপ্তধনের দিকে একটি তীর, আর একটি রং যা বলে এটি কত কাছে।",
 h3:"লাল = এক ধাপ দূরে",h4:"কমলা = দুই ধাপ",h5:"নীল = ৩ বা ৪ ধাপ",h6:"বরফ = ৫ ধাপ বা বেশি",
 h7:"🪨 পাথর খোঁড়া যায় না। 🌀 ঘূর্ণি সেই খোঁড়ার কম্পাস নষ্ট করে দেয়। এক ধাপ মানে যেকোনো দিকে এক ঘর, কোনাকুনিও।",
 h8:"প্রতিদিন সারা বিশ্বের সব খেলোয়াড়ের জন্য একই গুপ্তধন — ফলাফল শেয়ার করুন আর তুলনা করুন!",sTitle:"আপনার পরিসংখ্যান",played:"খেলেছেন",winp:"জয় %",streak:"ধারা",max:"সেরা ধারা",distT:"খোঁড়ার বণ্টন",
 start:"খুঁড়তে সমুদ্রের যেকোনো ঘরে চাপ দিন",left:n=>`${n}টি খোঁড়া বাকি`,left1:"শেষ খোঁড়া!",whirl:"🌀 ঘূর্ণি! কম্পাস ঘুরে গেল, কিছুই বলল না",win:n=>`🎉 ${n} খোঁড়ায় গুপ্তধন পেয়ে গেছেন!`,winT:"সাবাশ, ক্যাপ্টেন!",
 lose:"💀 খোঁড়া শেষ… গুপ্তধন এখানে ছিল",loseT:"আজ ডুবে গেলেন",next:"পরের গুপ্তধন আসছে",copied:"✅ লেখাটি কপি করে শেয়ার করুন",copiedOk:"✅ কপি হয়েছে!",practiceT:"অনুশীলন",practiceMsg:"অনুশীলন রাউন্ড — পরিসংখ্যানে গণনা হয় না"},
id:{title:"Harta hari ini",l1:"sangat panas",l2:"hangat",l3:"dingin",l4:"beku",l5:"batu",share:"Bagikan hasil",practice:"Ronde latihan",hTitle:"Cara bermain",
 h1:"Setiap hari satu harta karun tersembunyi di laut. Kamu punya 6 galian untuk menemukannya.",h2:"Setiap galian memberi kompas: panah ke arah harta dan warna yang menunjukkan seberapa dekat.",
 h3:"Merah = satu langkah",h4:"Oranye = dua langkah",h5:"Biru = 3 atau 4 langkah",h6:"Es = 5 langkah atau lebih",
 h7:"🪨 Batu tidak bisa digali. 🌀 Pusaran air merusak kompas untuk galian itu. Satu langkah = satu kotak ke arah mana pun, termasuk diagonal.",
 h8:"Harta yang sama untuk semua pemain di dunia setiap hari — bagikan hasilmu dan bandingkan!",sTitle:"Statistikmu",played:"Dimainkan",winp:"% menang",streak:"Beruntun",max:"Beruntun terbaik",distT:"Sebaran galian",
 start:"Ketuk kotak laut mana pun untuk menggali",left:n=>`Sisa ${n} galian`,left1:"Galian terakhir!",whirl:"🌀 Pusaran! Kompas berputar dan tidak memberi petunjuk",win:n=>`🎉 Harta ditemukan dalam ${n} galian!`,winT:"Hebat, Kapten!",
 lose:"💀 Galian habis… hartanya ada di sini",loseT:"Tenggelam hari ini",next:"Harta berikutnya dalam",copied:"✅ Salin teks dan bagikan",copiedOk:"✅ Tersalin!",practiceT:"Latihan",practiceMsg:"Ronde latihan — tidak dihitung dalam statistik"},
zh:{title:"今日宝藏",l1:"非常近",l2:"较近",l3:"较远",l4:"很远",l5:"岩石",share:"分享结果",practice:"练习模式",hTitle:"玩法说明",
 h1:"每天海里都藏着一个宝藏，你有6次挖掘机会找到它。",h2:"每次挖掘都会给你一个罗盘：指向宝藏的箭头，以及表示远近的颜色。",
 h3:"红色 = 相距1格",h4:"橙色 = 相距2格",h5:"蓝色 = 相距3或4格",h6:"冰色 = 相距5格或更远",
 h7:"🪨 岩石无法挖掘。🌀 漩涡会让这次挖掘的罗盘失灵。一格指任意方向（含斜向）的一个方块。",
 h8:"每天全世界玩家面对同一个宝藏——分享你的结果来比一比！",sTitle:"你的统计",played:"已玩",winp:"胜率",streak:"连胜",max:"最高连胜",distT:"挖掘次数分布",
 start:"点击任意海面方块开始挖掘",left:n=>`还剩 ${n} 次挖掘`,left1:"最后一次挖掘！",whirl:"🌀 漩涡！罗盘乱转，什么也没告诉你",win:n=>`🎉 你用 ${n} 次挖掘找到了宝藏！`,winT:"干得好，船长！",
 lose:"💀 挖掘次数用完了……宝藏在这里",loseT:"今天沉船了",next:"下一个宝藏倒计时",copied:"✅ 复制文字并分享",copiedOk:"✅ 已复制！",practiceT:"练习",practiceMsg:"练习模式——不计入统计"},
sw:{title:"Hazina ya leo",l1:"moto sana",l2:"vuguvugu",l3:"baridi",l4:"baridi kali",l5:"mwamba",share:"Shiriki matokeo",practice:"Mchezo wa mazoezi",hTitle:"Jinsi ya kucheza",
 h1:"Kila siku hazina moja imefichwa baharini. Una nafasi 6 za kuchimba ili kuipata.",h2:"Kila uchimbaji unakupa dira: mshale unaoelekea hazina, na rangi inayokuambia iko karibu kiasi gani.",
 h3:"Nyekundu = hatua moja",h4:"Rangi ya machungwa = hatua mbili",h5:"Bluu = hatua 3 au 4",h6:"Barafu = hatua 5 au zaidi",
 h7:"🪨 Miamba haichimbwi. 🌀 Kimbunga cha maji huharibu dira kwa uchimbaji huo. Hatua moja ni kisanduku kimoja upande wowote, hata kwa mshazari.",
 h8:"Hazina ileile kwa wachezaji wote duniani kila siku — shiriki matokeo yako na ulinganishe!",sTitle:"Takwimu zako",played:"Umecheza",winp:"% ya ushindi",streak:"Mfululizo",max:"Mfululizo bora",distT:"Mgawanyo wa uchimbaji",
 start:"Gusa kisanduku chochote cha bahari ili kuchimba",left:n=>`Zimebaki nafasi ${n}`,left1:"Uchimbaji wa mwisho!",whirl:"🌀 Kimbunga! Dira ilizunguka na haikusema chochote",win:n=>`🎉 Umeipata hazina kwa uchimbaji ${n}!`,winT:"Hongera, Kapteni!",
 lose:"💀 Nafasi zimeisha… hazina ilikuwa hapa",loseT:"Umezama leo",next:"Hazina ijayo baada ya",copied:"✅ Nakili maandishi na ushiriki",copiedOk:"✅ Imenakiliwa!",practiceT:"Mazoezi",practiceMsg:"Mchezo wa mazoezi — hauhesabiwi kwenye takwimu zako"},
am:{title:"የዛሬው ሀብት",l1:"በጣም ሞቃት",l2:"ሞቃት",l3:"ቀዝቃዛ",l4:"በረዶ",l5:"ዓለት",share:"ውጤቱን አጋራ",practice:"የልምምድ ዙር",hTitle:"እንዴት እንደሚጫወቱ",
 h1:"በየቀኑ አንድ ሀብት በባሕር ውስጥ ተደብቋል። ለማግኘት 6 ቁፋሮዎች አሉህ።",h2:"እያንዳንዱ ቁፋሮ ኮምፓስ ይሰጥሃል፡ ወደ ሀብቱ የሚያመለክት ቀስት እና ምን ያህል እንደቀረበ የሚነግር ቀለም።",
 h3:"ቀይ = አንድ እርምጃ ይርቃል",h4:"ብርቱካናማ = ሁለት እርምጃ",h5:"ሰማያዊ = 3 ወይም 4 እርምጃ",h6:"በረዶ = 5 እርምጃ ወይም ከዚያ በላይ",
 h7:"🪨 ዓለቶች አይቆፈሩም። 🌀 አዙሪት የዚያን ቁፋሮ ኮምፓስ ያበላሻል። አንድ እርምጃ በማንኛውም አቅጣጫ አንድ ሳጥን ነው፣ ሰያፍም ጭምር።",
 h8:"በየቀኑ ለዓለም ተጫዋቾች ሁሉ አንድ ዓይነት ሀብት — ውጤትህን አጋራና አወዳድር!",sTitle:"ስታቲስቲክስህ",played:"የተጫወትክ",winp:"የድል %",streak:"ተከታታይ",max:"ምርጥ ተከታታይ",distT:"የቁፋሮ ስርጭት",
 start:"ለመቆፈር ማንኛውንም የባሕር ሳጥን ንካ",left:n=>`${n} ቁፋሮዎች ቀርተዋል`,left1:"የመጨረሻው ቁፋሮ!",whirl:"🌀 አዙሪት! ኮምፓሱ ዞረና ምንም አልተናገረም",win:n=>`🎉 ሀብቱን በ${n} ቁፋሮ አገኘህ!`,winT:"ጎበዝ፣ ካፒቴን!",
 lose:"💀 ቁፋሮዎች አለቁ… ሀብቱ እዚህ ነበር",loseT:"ዛሬ ሰጠምክ",next:"ቀጣዩ ሀብት በ",copied:"✅ ጽሑፉን ቅዳና አጋራ",copiedOk:"✅ ተቀድቷል!",practiceT:"ልምምድ",practiceMsg:"የልምምድ ዙር — በስታቲስቲክስ አይቆጠርም"},
ha:{title:"Taskar yau",l1:"zafi sosai",l2:"ɗumi",l3:"sanyi",l4:"sanyi ƙwarai",l5:"dutse",share:"Raba sakamako",practice:"Zagayen atisaye",hTitle:"Yadda ake wasa",
 h1:"Kowace rana an ɓoye taska ɗaya a teku. Kana da haƙa 6 don samunta.",h2:"Kowace haƙa tana ba ka kamfas: kibiya zuwa ga taskar, da launi da ke nuna kusancinta.",
 h3:"Ja = mataki ɗaya",h4:"Lemo = matakai biyu",h5:"Shuɗi = matakai 3 ko 4",h6:"Ƙanƙara = matakai 5 ko fiye",
 h7:"🪨 Ba a haƙa duwatsu. 🌀 Guguwar ruwa tana ɓata kamfas a wannan haƙar. Mataki ɗaya shi ne murabba'i ɗaya ta kowace hanya, har da gefe.",
 h8:"Taska ɗaya ce ga dukkan 'yan wasa a duniya kowace rana — raba sakamakonka ka kwatanta!",sTitle:"Ƙididdigarka",played:"An buga",winp:"% nasara",streak:"Jere",max:"Mafi tsawon jere",distT:"Rabon haƙa",
 start:"Taɓa kowane murabba'in teku don haƙa",left:n=>`Haƙa ${n} sun rage`,left1:"Haƙa ta ƙarshe!",whirl:"🌀 Guguwar ruwa! Kamfas ya juya bai faɗi komai ba",win:n=>`🎉 Ka sami taskar a haƙa ${n}!`,winT:"Madalla, Kyaftin!",
 lose:"💀 Haƙa ta ƙare… taskar tana nan",loseT:"Ka nutse yau",next:"Taska ta gaba cikin",copied:"✅ Kwafi rubutun ka raba",copiedOk:"✅ An kwafa!",practiceT:"Atisaye",practiceMsg:"Zagayen atisaye — ba a ƙidaya shi a ƙididdiga"},
yo:{title:"Ìṣúra òní",l1:"gbóná gan-an",l2:"lọ́wọ́rọ́",l3:"tutù",l4:"tutù yinyin",l5:"àpáta",share:"Pín àbájáde",practice:"Ìyípo ìdánrawò",hTitle:"Bí a ṣe ń ṣeré",
 h1:"Lójoojúmọ́, a fi ìṣúra kan pamọ́ sínú òkun. O ní ìgbà mẹ́fà láti wà kí o rí i.",h2:"Ìwalẹ̀ kọ̀ọ̀kan ń fún ọ ní kọ́mpáàsì: ọfà tó ń tọ́ka sí ìṣúra, àti àwọ̀ tó ń sọ bí ó ti súnmọ́ tó.",
 h3:"Pupa = ìgbésẹ̀ kan",h4:"Ọsàn = ìgbésẹ̀ méjì",h5:"Búlúù = ìgbésẹ̀ 3 tàbí 4",h6:"Yinyin = ìgbésẹ̀ 5 tàbí jù bẹ́ẹ̀ lọ",
 h7:"🪨 A kò le wa àpáta. 🌀 Ìjì omi ń ba kọ́mpáàsì jẹ́ fún ìwalẹ̀ náà. Ìgbésẹ̀ kan ni àpótí kan sí ọ̀nà yòówù, pẹ̀lú ìgun.",
 h8:"Ìṣúra kan náà fún gbogbo olùṣeré lágbàáyé lójoojúmọ́ — pín àbájáde rẹ kí o sì fi wé ti àwọn ẹlòmíràn!",sTitle:"Ìṣirò rẹ",played:"Tí o ti ṣe",winp:"% ìṣẹ́gun",streak:"Ìtẹ̀léra",max:"Ìtẹ̀léra tó gùn jù",distT:"Ìpín ìwalẹ̀",
 start:"Tẹ àpótí òkun èyíkéyìí láti wa",left:n=>`Ìwalẹ̀ ${n} ló kù`,left1:"Ìwalẹ̀ ìkẹyìn!",whirl:"🌀 Ìjì omi! Kọ́mpáàsì yí, kò sì sọ nǹkan kan",win:n=>`🎉 O rí ìṣúra náà ní ìwalẹ̀ ${n}!`,winT:"Kú iṣẹ́, Ọ̀gá ọkọ̀!",
 lose:"💀 Ìwalẹ̀ ti tán… ìṣúra wà níbí",loseT:"O rì lónìí",next:"Ìṣúra tó kàn ní",copied:"✅ Dá ọ̀rọ̀ náà kọ kí o pín in",copiedOk:"✅ Ti dà kọ!",practiceT:"Ìdánrawò",practiceMsg:"Ìyípo ìdánrawò — kò ka sínú ìṣirò rẹ"},
ig:{title:"Akụ̀ taa",l1:"ọkụ nke ukwuu",l2:"ọkụ",l3:"oyi",l4:"oyi ice",l5:"nkume",share:"Kesaa nsonaazụ",practice:"Agba omume",hTitle:"Otu esi egwu ya",
 h1:"Kwa ụbọchị, e zoro otu akụ̀ n'oké osimiri. I nwere ohere 6 igwu ala iji chọta ya.",h2:"Ogwugwu ọ bụla na-enye gị kompas: ube na-atụ aka n'akụ̀ ahụ, na agba na-egosi otú o si dị nso.",
 h3:"Uhie = otu nzọụkwụ",h4:"Oroma = nzọụkwụ abụọ",h5:"Anụnụ anụnụ = nzọụkwụ 3 ma ọ bụ 4",h6:"Ice = nzọụkwụ 5 ma ọ bụ karịa",
 h7:"🪨 A naghị egwu nkume. 🌀 Mgbalị mmiri na-emebi kompas maka ogwugwu ahụ. Otu nzọụkwụ bụ otu igbe n'akụkụ ọ bụla, gụnyere n'akụkụ.",
 h8:"Otu akụ̀ ahụ maka ndị egwuregwu niile n'ụwa kwa ụbọchị — kesaa nsonaazụ gị ma tụnyere!",sTitle:"Ọnụọgụ gị",played:"Egwuru",winp:"% mmeri",streak:"Usoro",max:"Usoro kachasị",distT:"Nkesa ogwugwu",
 start:"Pịa igbe oké osimiri ọ bụla iji gwuo",left:n=>`Ogwugwu ${n} fọdụrụ`,left1:"Ogwugwu ikpeazụ!",whirl:"🌀 Mgbalị mmiri! Kompas tụgharịrị ma kwughị ihe ọ bụla",win:n=>`🎉 Ị chọtara akụ̀ ahụ n'ogwugwu ${n}!`,winT:"Ọ dị mma, Kaptin!",
 lose:"💀 Ogwugwu agwụla… akụ̀ ahụ dị ebe a",loseT:"I mikpuru taa",next:"Akụ̀ ọzọ n'ime",copied:"✅ Depụta ederede ma kesaa ya",copiedOk:"✅ Edepụtara ya!",practiceT:"Omume",practiceMsg:"Agba omume — anaghị agụnye ya n'ọnụọgụ gị"},
so:{title:"Khasnadda maanta",l1:"aad u kulul",l2:"diiran",l3:"qabow",l4:"baraf",l5:"dhagax",share:"La wadaag natiijada",practice:"Wareegga tababarka",hTitle:"Sida loo ciyaaro",
 h1:"Maalin kasta khasnad ayaa badda ku qarsoon. Waxaad haysataa 6 qodis si aad u hesho.",h2:"Qodis kasta waxay ku siinaysaa kombas: fallaadh u tilmaamaysa khasnadda, iyo midab sheegaya inta ay u dhow dahay.",
 h3:"Casaan = hal tallaabo",h4:"Oranji = laba tallaabo",h5:"Buluug = 3 ama 4 tallaabo",h6:"Baraf = 5 tallaabo ama ka badan",
 h7:"🪨 Dhagaxyada lama qodi karo. 🌀 Dabaysha biyaha waxay jabisaa kombaska qodistaas. Hal tallaabo waa hal sanduuq dhinac kasta, iyo gees ahaanba.",
 h8:"Khasnad isku mid ah ciyaartoyda adduunka oo dhan maalin kasta — la wadaag natiijadaada oo is barbar dhig!",sTitle:"Tirokoobkaaga",played:"La ciyaaray",winp:"% guul",streak:"Isdaba-joog",max:"Isdaba-joog ugu dheer",distT:"Qaybinta qodista",
 start:"Taabo sanduuq kasta oo bad ah si aad u qodo",left:n=>`${n} qodis ayaa hadhay`,left1:"Qodistii u dambaysay!",whirl:"🌀 Dabayl biyo! Kombasku wuu wareegay waxbana ma sheegin",win:n=>`🎉 Khasnadda waxaad ku heshay ${n} qodis!`,winT:"Hambalyo, Kabtan!",
 lose:"💀 Qodistii way dhammaatay… khasnaddu halkan bay ahayd",loseT:"Maanta waad degtay",next:"Khasnadda xigta waxay imanaysaa",copied:"✅ Koobi qoraalka oo la wadaag",copiedOk:"✅ Waa la koobiyeeyay!",practiceT:"Tababar",practiceMsg:"Wareegga tababarka — kuma xisaabtamo tirokoobkaaga"},
zu:{title:"Umcebo wanamuhla",l1:"kushisa kakhulu",l2:"kufudumele",l3:"kuyabanda",l4:"kuyaqanda",l5:"idwala",share:"Yabelana ngomphumela",practice:"Umzuliswano wokuzilolonga",hTitle:"Indlela yokudlala",
 h1:"Nsuku zonke kunomcebo owodwa ofihlwe olwandle. Unamathuba ayi-6 okumba ukuze uwuthole.",h2:"Ukumba ngakunye kukunika ikhampasi: umcibisholo okhomba umcebo, nombala okutshela ukuthi useduze kangakanani.",
 h3:"Okubomvu = isinyathelo esisodwa",h4:"Okusawolintshi = izinyathelo ezimbili",h5:"Okuluhlaza okwesibhakabhaka = izinyathelo ezi-3 noma ezi-4",h6:"Iqhwa = izinyathelo ezi-5 noma ngaphezulu",
 h7:"🪨 Amadwala awambiwa. 🌀 Isivunguvungu samanzi siphula ikhampasi kulokho kumba. Isinyathelo esisodwa yibhokisi elilodwa kunoma yisiphi isiqondiso, nanxa kuyisikhwele.",
 h8:"Umcebo ofanayo kubo bonke abadlali emhlabeni nsuku zonke — yabelana ngomphumela wakho bese uqhathanisa!",sTitle:"Izibalo zakho",played:"Okudlaliwe",winp:"% yokunqoba",streak:"Ukulandelana",max:"Ukulandelana okude kunakho konke",distT:"Ukusabalala kokumba",
 start:"Thinta noma yiliphi ibhokisi lolwandle ukuze umbe",left:n=>`Kusele ukumba okungu-${n}`,left1:"Ukumba kokugcina!",whirl:"🌀 Isivunguvungu samanzi! Ikhampasi yajikeleza ayishongo lutho",win:n=>`🎉 Uwutholile umcebo ngokumba okungu-${n}!`,winT:"Kuhle, Kaputeni!",
 lose:"💀 Ukumba kuphelile… umcebo ubulapha",loseT:"Ucwilile namuhla",next:"Umcebo olandelayo ngemva kwe-",copied:"✅ Kopisha umbhalo bese wabelana ngawo",copiedOk:"✅ Kukopishiwe!",practiceT:"Ukuzilolonga",practiceMsg:"Umzuliswano wokuzilolonga — awubalwa ezibalweni zakho"}};
const dt=(k,...a)=>{const d=DT[LANG]||(DICT[LANG]||{}).$daily||DT.en,v=d[k]??DT.en[k];return typeof v=='function'?v(...a):v.replace(/\{(\d)\}/g,(_,i)=>a[i])};
DAILY.t=dt;

// ---- the puzzle of the day: the same seed as the first public version, so every player digs the same sea
const mulberry32=a=>function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pad=n=>String(n).padStart(2,'0');
const todayKey=()=>{const d=new Date();return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const numOf=k=>{const[y,m,d]=k.split('-').map(Number);return Math.floor((Date.UTC(y,m-1,d)-EPOCH)/86400000)+1},dayNumber=()=>numOf(todayKey());
DAILY.dayNumber=dayNumber;
function makePuzzle(seed){const r=mulberry32(seed),cells=[];for(let i=0;i<N*N;i++)cells.push(i);for(let i=cells.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}return{treasure:cells[0],whirl:cells[1],rocks:cells.slice(2,2+5+Math.floor(r()*3))}}
const seedFromKey=k=>{let h=2166136261;for(const c of k){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const prevKey=k=>{const[y,m,d]=k.split('-').map(Number),x=new Date(y,m-1,d-1);return`${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`};

// ---- state. The keys on the phone are the ones the first public version used, so nobody loses a streak
const store={get(k,f){try{const v=localStorage.getItem(k);return v?JSON.parse(v):f}catch(e){return f}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const STATS0={played:0,wins:0,streak:0,maxStreak:0,dist:[0,0,0,0,0,0],lastWinKey:'',lastKey:''};const stats=()=>{const s=store.get('kanz.stats',null),o={...STATS0,dist:[0,0,0,0,0,0]},num=v=>Number.isInteger(v)&&v>=0?v:0;if(!s||typeof s!=='object'||Array.isArray(s))return o;for(const k of ['played','wins','streak','maxStreak'])o[k]=num(s[k]);o.dist=[0,1,2,3,4,5].map(i=>num(Array.isArray(s.dist)?s.dist[i]:0));o.lastWinKey=typeof s.lastWinKey==='string'?s.lastWinKey:'';o.lastKey=typeof s.lastKey==='string'?s.lastKey:'';return o};// a dig as the game records it: the treasure, the whirlpool, or a clue computed from the cell (never trusted from storage)
const digAt=cell=>cell===puzzle.treasure?{cell,win:true}:cell===puzzle.whirl?{cell,whirl:true}:{cell,...clue(cell)};
// today's saved record, rebuilt from its cells: each cell must be an integer on the board, not a rock, not repeated, at most MAXD, a win only last; done/won follow from the digs
const dayRec=key=>{const s=store.get('kanz.day',null);if(!s||typeof s!=='object'||s.key!==key||!Array.isArray(s.digs))return null;const cells=[];
  for(const g of s.digs){const c=g&&typeof g==='object'?g.cell:g;if(!Number.isInteger(c)||c<0||c>=N*N||puzzle.rocks.includes(c)||cells.includes(c)||cells.length>=MAXD)return null;cells.push(c)}
  const digs=cells.map(digAt),won=digs.some(g=>g.win);if(won&&!digs[digs.length-1].win)return null;return {key,digs,done:won||digs.length>=MAXD,won}};
let puzzle,mode='daily',day={key:'',digs:[],done:false,won:false},practiceSeed=1,fromTitle=1,view='',lastMsg='';
DAILY.oldLang=()=>{const l=store.get('kanz.lang',null);return l&&LANGS.some(L=>L[0]==l)?l:null};
function clue(cell){const x=cell%N,y=Math.floor(cell/N),tx=puzzle.treasure%N,ty=Math.floor(puzzle.treasure/N),dx=Math.sign(tx-x),dy=Math.sign(ty-y),d=Math.max(Math.abs(tx-x),Math.abs(ty-y));return{arrow:ARROWS[dx+','+dy],band:BAND(d),d}}
function loadDaily(){mode='daily';const key=todayKey();puzzle=makePuzzle(seedFromKey('kanz:'+key));day=dayRec(key)||{key,digs:[],done:false,won:false};if(day.done)recordResult()}
function startPractice(){mode='practice';practiceSeed=(Date.now()%1e9)|0;puzzle=makePuzzle(practiceSeed);day={key:'practice',digs:[],done:false,won:false};render();box().scrollTop=0}
function recordResult(){const s=stats();if(s.lastKey===day.key)return;s.played++;s.lastKey=day.key;if(day.won){s.streak=s.lastWinKey===prevKey(day.key)?s.streak+1:1;s.maxStreak=Math.max(s.maxStreak,s.streak);s.wins++;s.dist[day.digs.length-1]++;s.lastWinKey=day.key}else s.streak=0;store.set('kanz.stats',s)}
function dig(cell){if(day.done||puzzle.rocks.includes(cell)||day.digs.some(g=>g.cell===cell))return;if(mode==='daily'){if(day.key!==todayKey()){loadDaily();render();return}const st=dayRec(day.key);if(st&&st.digs.length>day.digs.length){day=st;render();return}}if(!SND.ctx){SND.start();SND.mute(S.mute)}
  const g=digAt(cell);day.digs.push(g);
  if(g.win){day.done=true;day.won=true}else if(day.digs.length>=MAXD){day.done=true;day.won=false}
  if(mode==='daily'){const saved=store.set('kanz.day',day);if(saved&&day.done)recordResult()}
  SND.fx(g.win?'good':g.whirl?'whoosh':'dig',.8);if(day.done&&!day.won)SND.fx('bad',.7);render()}
function shareText(){const head=mode==='daily'?`🏴‍☠️ Mofi #${numOf(day.key)} — ${day.won?day.digs.length:'X'}/${MAXD}`:`🏴‍☠️ Mofi practice — ${day.won?day.digs.length:'X'}/${MAXD}`;return head+'\n'+day.digs.map(g=>g.win?'💰':g.whirl?'🌀':BEMO[g.band]+AEMO[g.arrow]).join('\n')}

// ---- the sheet
const box=()=>$('daily').firstElementChild;
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
function build(){const d=$('daily');d.innerHTML=`<div class="sheet dsheet">
<header class="dtop"><h2>${icon('shovel',30)}<span id="dTitle"></span><small id="dNo"></small></h2><div class="dico"><button class="alt" id="dHelp" aria-label="?">?</button><button class="alt" id="dStats" aria-label="${String(dt('sTitle')).replace(/"/g,'&quot;')}">${icon('star',22)}</button><button class="alt" id="dLang"></button><button class="alt" id="dBack" aria-label="✕">✕</button></div></header>
<p id="dMsg"></p><div id="dBoard" class="dboard"></div><div id="dDigs" class="ddigs"></div><div id="dLegend" class="dlegend"></div>
<section id="dRes" hidden><h3 id="dResT"></h3><pre id="dResX"></pre><div class="row"><button class="go" id="dShare"></button><button class="alt" id="dPrac"></button></div><div id="dShareBox" class="dsharebox" hidden></div><div id="dTimer"></div></section>
<div id="dPanel" class="dpanel" hidden></div></div>`;
  const on=(i,f)=>$(i).onclick=e=>{e.stopPropagation();SND.fx('tap');f()};
  on('dBack',DAILY.close);on('dHelp',()=>panel('help'));on('dStats',()=>panel('stats'));on('dLang',()=>panel('lang'));on('dPrac',startPractice);
  on('dShare',async()=>{const txt=shareText()+'\n'+SHARE_URL,b=$('dShareBox');b.textContent=txt;b.hidden=false;let ok=0;try{if(navigator.share){await navigator.share({text:txt});ok=1}}catch(e){if(e&&e.name=='AbortError')return}if(!ok)try{await navigator.clipboard.writeText(txt);ok=1}catch(e){}say(ok?dt('copiedOk'):dt('copied'));SND.fx('coin',.6)});
  d.onclick=e=>{if(e.target===d&&view)panel('')}}
function say(m){$('dMsg').textContent=m;if(m!==lastMsg){lastMsg=m;VOX.auto(m.replace(/^[^\p{L}\p{N}]+/u,''))}}
function render(){if(!DAILY.on)return;$('dTitle').textContent=dt('title');$('dNo').textContent=mode==='daily'?'#'+numOf(day.key):dt('practiceT');$('dLang').textContent=LNAME[LANG];
  const B=$('dBoard'),ae=document.activeElement,fi=ae&&ae.classList.contains('dcell')?[...B.children].indexOf(ae):-1;B.innerHTML='';const dug=new Map(day.digs.map((g,i)=>[g.cell,{...g,i}]));
  for(let c=0;c<N*N;c++){const b=el('button','dcell');const lab=[];
    if(puzzle.rocks.includes(c)){b.classList.add('rock');b.textContent='🪨';lab.push(dt('l5'))}
    else if(dug.has(c)){const g=dug.get(c);b.classList.add('dug');if(g.win){b.classList.add('win');b.textContent='💰';lab.push('💰')}else if(g.whirl){b.classList.add('whirl');b.textContent='🌀';lab.push(dt('whirl'))}else{b.classList.add('b'+g.band);b.innerHTML='<span class="arrow"></span><span class="dot"></span>';b.firstChild.textContent=g.arrow;b.lastChild.textContent=g.i+1;lab.push(dt('l'+g.band)+' '+g.arrow)}}
    else if(day.done&&!day.won&&c===puzzle.treasure){b.classList.add('win');b.textContent='💰';b.style.opacity=.75;lab.push('💰')}
    else{b.classList.add('sea');if(!day.done)b.onclick=()=>dig(c)}b.setAttribute('aria-label',`${Math.floor(c/N)+1}-${c%N+1}${lab.length?': '+lab.join(' '):''}`);B.append(b)}if(fi>=0&&B.children[fi])B.children[fi].focus();
  const D=$('dDigs');D.innerHTML='';for(let i=0;i<MAXD;i++){const s=el('span',i<day.digs.length?'used':'',icon('shovel',22));D.append(s)}
  $('dLegend').innerHTML=[['🔥','l1'],['🌡️','l2'],['💧','l3'],['🧊','l4'],['🪨','l5']].map(([e,k])=>`<span>${e} ${dt(k)}</span>`).join('');
  const last=day.digs[day.digs.length-1],leftN=MAXD-day.digs.length;let m=day.digs.length===0?dt('start'):last&&last.whirl?dt('whirl'):leftN===1?dt('left1'):dt('left',leftN);
  if(mode==='practice'&&!day.done)m=dt('practiceMsg')+' · '+m;if(day.done)m=day.won?dt('win',day.digs.length):dt('lose');say(m);
  const R=$('dRes');R.hidden=!day.done;if(day.done){$('dResT').textContent=day.won?dt('winT'):dt('loseT');$('dResX').textContent=shareText();$('dShare').innerHTML=icon('talk',24)+' '+dt('share');$('dPrac').textContent='🎲 '+dt('practice');$('dShareBox').hidden=true}tick();if(view)panel(view)}
function tick(){const t=$('dTimer');if(!t)return;if(mode==='daily'&&day.key!==todayKey()){loadDaily();render();return}if(mode!=='daily'||!day.done){t.textContent='';return}const now=new Date(),nx=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1),s=Math.floor((nx-now)/1000);t.textContent=`${dt('next')} ${pad(Math.floor(s/3600))}:${pad(Math.floor(s%3600/60))}:${pad(s%60)}`}
setInterval(()=>{if(DAILY.on)tick()},1000);
// help, stats and the language list, inside the same sheet
function panel(v){view=v;const p=$('dPanel');p.hidden=!v;if(!v){p.innerHTML='';return}const X=`<button class="alt dx" id="dX" aria-label="✕">✕</button>`;
  if(v=='help'){const ex=(c,a,k)=>`<p><span class="dex" style="background:${c}">${a}</span> ${dt(k)}</p>`;p.innerHTML=X+`<h2>${dt('hTitle')}</h2><p>${dt('h1')}</p><p>${dt('h2')}</p>${ex('var(--red)','↗','h3')}${ex('var(--ap);color:#3a1d00','↑','h4')}${ex('#4fc3f7;color:#062b45','←','h5')}${ex('#dbeefe;color:#0b3d6b','↓','h6')}<p>${dt('h7')}</p><p>${dt('h8')}</p>`}
  else if(v=='stats'){const s=stats(),mx=Math.max(1,...s.dist);p.innerHTML=X+`<h2>${dt('sTitle')}</h2><div class="dstats">${[[s.played,'played'],[s.played?Math.round(100*s.wins/s.played):0,'winp'],[s.streak,'streak'],[s.maxStreak,'max']].map(([v,k])=>`<div><b>${v}</b><small>${dt(k)}</small></div>`).join('')}</div><h3>${dt('distT')}</h3><div class="ddist">${s.dist.map((n,i)=>`<div><span>${i+1}</span><i style="width:${12+88*n/mx}%">${n}</i></div>`).join('')}</div>`}
  else if(v=='lang'){p.innerHTML=X+`<h2>${T('اللغة','Language')}</h2><div id="lgs">${LANGS.map(([c,n,d])=>`<button class="alt${c==LANG?' on':''}" data-l="${c}" lang="${c}" dir="${d||'ltr'}">${n}</button>`).join('')}</div>`;
    {const c=p.querySelector('#lgs .on');c&&c.scrollIntoView&&c.scrollIntoView({block:'center'})}p.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{SND.fx('tap');b.classList.add('wait');setLang(b.dataset.l,ok=>{panel('');render()})})}
  $('dX').onclick=()=>{SND.fx('tap');panel('')}}

DAILY.open=(gesture)=>{if(DAILY.on)return;if(!$('dBoard'))build();fromTitle=G.mode=='title';if(!fromTitle){G.pause=1;G.busy=true}if(gesture){SND.start();SND.mute(S.mute)}
  if(mode!=='practice'||day.done)loadDaily();DAILY.on=1;view='';show($('daily'),1);render();box().scrollTop=0;if(!store.get('kanz.seen',false)){panel('help');store.set('kanz.seen',true)}};
DAILY.close=()=>{if(!DAILY.on)return;DAILY.on=0;VOX.stop();show($('daily'),0);if(!fromTitle){G.pause=0;G.busy=false;if(hud.menu&&G.mode!='title')hud.menu()}};
DAILY.refresh=()=>{if(DAILY.on){if(!fromTitle){G.pause=1;G.busy=true}render()}};
addEventListener('keydown',e=>{if(DAILY.on&&e.code=='Escape'){e.preventDefault();view?panel(''):DAILY.close()}});
window.__kanz={get puzzle(){return puzzle},get day(){return day},get mode(){return mode},dig,loadDaily,startPractice,clue,open:DAILY.open,close:DAILY.close,share:shareText};}
