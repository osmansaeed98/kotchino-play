/* كوتشينو — the surprises: talking players, live oud music, flying cards, fire, haboob, coffee, trophies, the Nile sky. */
const Fun = (() => {
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { localStorage.setItem(k, JSON.stringify(v)); } };

  M.addStrings({
    cups: { ar: 'الكاسات', en: 'Trophies' }, cupNew: { ar: 'كاس جديد: {n}', en: 'New trophy: {n}' }, backNew: { ar: 'اتفتح ليك ضهر كوتشينة جديد: {n}', en: 'New card back unlocked: {n}' },
    heat: { ar: 'التريقة', en: 'Teasing' }, heat_off: { ar: 'بدون', en: 'off' }, heat_light: { ar: 'خفيفة', en: 'light' }, heat_hot: { ar: 'حارّة', en: 'hot' },
    music: { ar: 'الموسيقى', en: 'Music' }, coffee: { ar: 'صبّ جبنة', en: 'Pour coffee' }, backs: { ar: 'ضهر الكوتشينة', en: 'Card back' },
    needCups: { ar: 'داير {n} كاسات', en: 'Needs {n} trophies' }, cupsHave: { ar: 'عندك {n} من {t}', en: 'You have {n} of {t}' },
  });

  // ---------- the players: faces, moods, talk ----------
  const LINES = {
    start: [{ ar: 'يلا يا جماعة، اللعب بدا', en: "Come on people, let's play" }, { ar: 'الليلة ما في رحمة', en: 'No mercy tonight' }, { ar: 'ورقي سمح الليلة', en: 'My cards look lovely tonight' }],
    down: [{ ar: 'نزلت ليكم! اللعب ولّع', en: "I'm down! Now it's on" }, { ar: 'بسم الله، ده نزولي', en: 'Here we go, this is my opening' }, { ar: 'شوفو الورق البيلمع ده', en: 'Look at these beauties' }],
    youDown: [{ ar: 'لسّه بدري على الفرحة', en: 'Too early to celebrate' }, { ar: 'ما شاء الله، يدّك حارّة!', en: 'Your hand is on fire!' }],
    take: [{ ar: 'تسلم! دي زاتا الورقة', en: "Thanks! That's the very card" }, { ar: 'في زول بيرمي ورقة زي دي؟', en: 'Who throws away a card like that?' }],
    low: [{ ar: 'شامّين ريحة الحريق؟', en: 'Do you smell smoke?' }, { ar: 'ورقي بقى خفيف خفيف', en: 'My hand is getting light' }],
    fear: [{ ar: 'ألحقونا! اللعبة حتنتهي', en: 'Help! This is about to end' }, { ar: 'أعملو حسابكم من الزول ده', en: 'Watch out for this one' }],
    burn: [{ ar: 'حرييييق! ألحقو الموية!', en: 'FIRE! Get the water!' }],
    burned: [{ ar: 'يا ساتر! اتحرقنا كلنا', en: "Oh no! We're all burned" }, { ar: 'ده ما لعب، ده حريق جد جد', en: "That's not a game, that's arson" }],
    win: [{ ar: 'بالبساطة دي', en: 'Simple as that' }, { ar: 'ده اللعب الصاح', en: "That's how it's done" }],
    lose: [{ ar: 'المرة الجاية إن شاء الله', en: 'Next time, God willing' }, { ar: 'الورق ما معانا الليلة', en: 'The cards hate us tonight' }],
    joker: [{ ar: 'جوكر! منو البيرمي جوكر يا عالم؟', en: 'A joker! Who throws away a joker?' }],
    swap: [{ ar: 'الجوكر رجع لأهلو', en: 'The joker comes home' }],
    idle: [{ ar: 'يا زول، القهوة بردت!', en: 'Hey, the coffee is getting cold!' }, { ar: 'نجيب ليك مخدّة؟', en: 'Shall we bring you a pillow?' }, { ar: 'نعسنا والله…', en: "We're falling asleep here…" }, { ar: 'النيل زاتو وقف منتظرك', en: 'Even the Nile stopped to wait for you' }],
    coffee: [{ ar: 'تسلم يدّك! جبنة مظبوطة', en: 'Bless your hands! Perfect coffee' }, { ar: 'الزنجبيل فيها عديل', en: 'Just the right ginger' }, { ar: 'دي بتردّ الروح', en: 'This brings me back to life' }],
    haboob: [{ ar: 'هبوووب! غطّو الورق!', en: 'Haboob! Cover the cards!' }, { ar: 'قفّلو الشبابيك!', en: 'Close the windows!' }],
    big: [{ ar: 'اللعب الكبير للكبار', en: 'Big bids for big players' }, { ar: 'التسمية دي عليّ أنا', en: 'This one is on me' }],
    mate: [{ ar: 'تسلم يا زميل!', en: 'Well played, partner!' }, { ar: 'كدة ولا بلاش', en: 'Now that is how we do it' }],
    trump: [{ ar: 'قطعناها!', en: 'Trumped!' }, { ar: 'الأتو سيد الورق', en: 'Trump is king' }],
    made: [{ ar: 'جبنا تسميتنا!', en: 'We made it!' }], failed: [{ ar: 'سقطنا… حصل خير', en: 'We went down… oh well' }], kaboot: [{ ar: 'سيييك!', en: 'SIIIK!' }],
  };
  const OWN = {
    hamid: { big: [{ ar: 'أنا ما بخاف من التسمية العالية', en: "High bids don't scare me" }], low: [{ ar: 'أنا منتظر الحريق', en: "I'm waiting for the Hareeg" }] },
    abdo: { take: [{ ar: 'حسبتها صاح', en: 'I counted that right' }], win: [{ ar: 'الدفاتر ما بتكذب', en: 'The books never lie' }] },
    babiker: { idle: [{ ar: 'خد راحتك يا ولدي، الصبر سمح', en: 'Take your time, patience is good' }], lose: [{ ar: 'اللعب بيجمعنا، والكسب ما مهم', en: 'We play to be together, winning is extra' }] },
    gafar: { coffee: [{ ar: 'كباية جبنة وأوصّلك لحدّي الخسارة', en: 'One coffee and I drive you all the way to defeat' }], start: [{ ar: 'اركب يا عمك، المشوار طويل', en: 'Hop in, it is a long ride' }] },
    mustafa: { win: [{ ar: 'قايلين شنو؟ صوّروني!', en: 'What did I say? Take my picture!' }], down: [{ ar: 'دي حركة محترفين', en: 'That was a pro move' }] },
    taha: { win: [{ ar: '…بس.', en: '…done.' }], take: [{ ar: 'كنت منتظرها من الصباح', en: 'I have waited for it since morning' }] },
  };
  // Extra lines: [Arabic, English]. MORE is gentle fun, HOT is the cheeky teasing (menu: التريقة).
  const MORE = {
    start: [['الخسران يغسل الكبابي', 'Loser washes the cups'], ['كل زول يمسك ورقو ويمسك أعصابو', 'Hold your cards, and hold your temper'], ['ممنوع الزعل، ممنوع البكا', 'No sulking and no crying']],
    down: [['افسحو الطربيزة، البضاعة وصلت', 'Clear the table, the goods have arrived'], ['ورق مكوي ومعطّر', 'Cards ironed and perfumed']],
    youDown: [['أخيراً! قلنا نمت', 'Finally! We thought you fell asleep'], ['حركة سمحة، بس ما تكبّر راسك', "Nice move, but don't let it go to your head"]],
    take: [['هدية مقبولة، والله ما قصّرت', 'Gift accepted, how generous'], ['رزق ساقو الله', 'Free gifts from heaven']],
    low: [['جهّزو المنديل', 'Get the tissues ready'], ['باقي لي نفخة وأخلّص', 'One more puff and I am done']],
    lose: [['الورق دا مغشوش!', 'These cards are fake!'], ['الكهربا قطعت، ما شفت الورق', "The power went out, I couldn't see my cards"], ['كنت بجاملك بس', 'I was only being polite']],
    win: [['صفّقو يا جماعة، ما تخجلو', "Clap, everyone, don't be shy"], ['التوقيعات بعد اللعبة', 'Autographs after the game']],
    idle: [['بتفكّر ولا بتحسب الديون؟', 'Thinking, or counting your debts?'], ['الورقة دي ما بتبيض، ارميها', "That card won't lay an egg, throw it"], ['العيد جا وإنت لسّه بتفكّر', "It's Eid already and you're still thinking"]],
    pass: [['باص، والساكت سالم', 'Pass. Quiet people stay safe'], ['ورقي دا للزينة بس', 'My cards are only for decoration'], ['باص، عندي ضغط', 'Pass, I have blood pressure']],
    failed: [['الشمس كانت في عيني', 'The sun was in my eyes'], ['غلطة مطبعية', 'A printing error']],
    made: [['قلنا وعملنا، ما كلام ساي', 'Said it and did it, no empty talk'], ['سجّلو يا جماعة، بالخط العريض', 'Write it down, in bold']],
    youMade: [['حظ مبتدئين', "Beginner's luck"], ['طيب طيب، عرفناك', 'Alright, alright, we get it']],
    reply: [['ههههه حرام عليك', 'Hahaha, have mercy'], ['خلّو الزول في حالو', 'Leave the poor thing alone'], ['كلام كبير والله', 'Big words!'], ['سجّل عندك الكلام دا', 'Write that one down'], ['وأنا مالي؟', 'What did I do?']],
    hint: [['بنشوف فيك، على فكرة', 'We can see you, by the way'], ['الاستعانة بصديق؟', 'Phoning a friend?']],
    haboob: [['الحقو الغسيل!', 'Save the laundry!']],
    tease: [['ساكت مالك؟ الورق بلع لسانك؟', 'Why so quiet? Did the cards eat your tongue?'], ['وشّك فاضح ورقك', 'Your face is showing your cards']],
  };
  const HOT = {
    start: [['جيت تخسر تاني؟ مرحب بيك يا فردة', 'Back to lose again? Welcome, buddy'], ['منو الجاب الزول دا؟ وديتوهو وين ورجع؟', 'Who brought this guy back?'], ['الليلة شتات! كل زول يمسك مكانو', 'Tonight is chaos! Hold your seats'], ['دقن بدقن، والبدقس يعمل الشاي', 'Man to man, and whoever blunders makes the tea'], ['يا عمك، التأمين دفعتو؟ الليلة في حوادث', 'Is your insurance paid? Accidents tonight'], ['اكسر الحنك واقسم الورق', 'Cut the chatter and deal'], ['سلّم على أهلك قبل ما نبدا', 'Say goodbye to your folks before we start']],
    youDown: [['نزلت؟ دا نزول ولا وقوع من ركشة؟', 'Going down, or falling out of a rickshaw?'], ['حتى الساعة الواقفة بتصيب مرتين', 'Even a stopped clock is right twice a day'], ['أيوااا، الزول طلع شفت!', 'Ohoo, turns out he is a sharp one!'], ['منو الغشّشك؟ قول الصراحة', 'Who whispered that to you? Be honest'], ['نزّلت عفش البيت كلو؟', 'Did you unload the whole house?'], ['نزلت بعد ما الناس اتعشّت ونامت', 'You went down after everyone ate and slept']],
    down: [['وسّعو الشارع، الموكب نزل!', 'Clear the road, the parade is here!'], ['دي نزلة شفوت، صوّرو واتعلّمو', 'That is how sharp guys go down, film it'], ['نزلنا، والباقي على الله وعليكم', 'We are down, the rest is on God and on you']],
    take: [['بترمي لي في الدهب وإنت مبسوط', 'Throwing me gold with a smile'], ['واصل كدا يا فردة، إنت شغّال معاي', 'Keep going buddy, you work for me'], ['دقست! دي كانت ورقتي', 'You slipped! That was my card'], ['دا كرم حاتمي ولا دقسة؟', 'Is that generosity or a blunder?'], ['شكراً يا منظمة الإغاثة', 'Thank you, relief agency'], ['والله لو طلبتها منك ما كنت بتديني ليها', 'If I had asked, you would never have given it']],
    joker: [['رميت الجوكر؟ إنت الجوكر!', "You threw the joker? You're the joker!"], ['يا عوير! دا جوكر، ما فاتورة كهربا!', 'You fool! That is a joker, not an electricity bill!'], ['زول يرمي جوكر، يرمي موبايلو في النيل', 'Throw a joker, throw your phone in the Nile'], ['لا لا لا… دي دقسة تتدرّس في الجامعة', 'No no no… they will teach that blunder at university'], ['ألحقو! الزول فكّت منو صامولة', 'Help! He has a screw loose']],
    tease: [['يا فردة إنت داقس ولا نايم؟', 'Buddy, are you blundering or asleep?'], ['إنت ماسورة عديل كدا', 'You are a pure letdown, my friend'], ['لعبك دا بيضحّك الشايب في الورق', 'Even the king on the card is laughing at you'], ['جدّي بيلعب أحسن منك، والله يرحمو', 'My grandpa plays better, may he rest in peace'], ['لو الدقسة قروش كان اشتريت برج الفاتح', 'If blunders were money you would own the Corinthia tower'], ['دافن دقن مالك؟ أرفع راسك وشوف المصيبة', 'Why hide your chin? Look up at this disaster'], ['حنك كتير وورق فاضي', 'All talk and empty cards'], ['بتلعب زي ركشة بلا فرامل', 'You play like a rickshaw with no brakes'], ['إنت ماشي وين؟ الطريق دا مقفول', 'Where are you going? That road is closed'], ['والله البنبر البتقعد فيهو أشطر منك', 'The stool under you is smarter than you'], ['الحركة دي جبتها من ياتو كوكب؟', 'Which planet is that move from?'], ['ورقك دا اشتريتو من سوق ستة؟', 'Did you buy those cards at Souk Sitta?'], ['يا عمك المكنة وقفت، عايزة دفرة', 'Your engine stopped, it needs a push'], ['بتفكّر بالتقسيط؟', 'Are you thinking in instalments?'], ['لعبك دا داير ليهو سماية جديدة: كارثة', 'Your style needs a new name: disaster'], ['إنت بتلعب معانا ولا ضد نفسك؟', 'Playing against us, or against yourself?'], ['وشّك زي الزول الكهربتو قطعت في الشوط التاني', 'You look like the power cut out in the second half'], ['مخك دا في وضع الطيران؟', 'Is your brain on airplane mode?'], ['خطة محكمة… لو كنت داير تخسر', 'A solid plan… if you wanted to lose'], ['أمسك ورقك كويس، شايفو من هنا', 'Hold your cards up, I can see them from here'], ['يا زول ارحمنا، بطني وجعتني من الضحك', 'Have mercy, my stomach hurts from laughing'], ['لعب زي دا بيطلعو منو في السجل المدني', 'They strike people off the register for playing like that'], ['إنت لو سكتّ كان افتكرناك شفت', 'If you had stayed quiet we would think you were sharp'], ['الزول دا بيلعب بالنيّة', 'This guy plays on good intentions'], ['رصيدك انتهى، اشحن وتعال', 'You are out of credit, top up and come back']],
    fear: [['دا غش ولا شنو؟ فتّشو كمّو!', 'Is this cheating? Check those sleeves!'], ['منو الأداهو الورق دا؟ اعترفو!', 'Who dealt those cards? Confess!'], ['يا جماعة اعملو نايمين، يمكن يمشي', 'Pretend to sleep, maybe he will leave'], ['الحقو! العوير قرّب يكسب', 'Help! The fool is about to win'], ['طفّو النور! قولو الكهربا قطعت', 'Switch off the light! Say the power went']],
    low: [['الشنطة جاهزة، مسافر على الفوز', 'My bag is packed, off to victory'], ['ودّعوني يا جماعة، فضل لي شوية', 'Say goodbye, I am nearly out']],
    win: [['تعالو بكرة، الدرس بالمجّان', 'Come back tomorrow, the lesson is free'], ['ما تبكو في الطربيزة، الورق بيتبلّ', "Don't cry on the table, the cards get wet"], ['أسهل من شراب الموية', 'Easier than drinking water'], ['غلبتكم وأنا نص نايم', 'I beat you half asleep'], ['المدرسة فتحت يا شفّع، أقعدو في الواطة', 'School is open kids, sit on the floor'], ['بوبار؟ آي بوبار! البيكسب يتبوبر', 'Showing off? Yes! Winners show off'], ['القروش في الجيب والدموع في المنديل', 'Money in the pocket, tears in the tissue']],
    neverDown: [['100 نقطة وما نزلت؟ إنت كنت ضيف؟', '100 points and never went down? Were you a guest?'], ['شايل ورقك كلو للذكرى؟', 'Keeping all your cards as a souvenir?'], ['ما نزلت؟ منتظر الأسانسير؟', 'Never went down? Waiting for the lift?'], ['مية نقطة! زغردو للعريس!', 'A hundred points! Cheer for the groom!'], ['فتحت مكتبة بالورق دا؟', 'Opening a library with all those cards?'], ['قعدت فوق لمن الناس مشت بيوتها', 'You stayed up there until everyone went home']],
    burn: [['الريحة دي ريحتكم إنتو!', 'That burning smell is you!'], ['أدّوهم مرهم حروق', 'Somebody bring them burn cream'], ['شواء! منو داير سلطة؟', 'Barbecue! Who wants salad?'], ['اتصلو بالمطافي، وقولو ليهم اتأخرتو', 'Call the fire brigade and tell them they are late']],
    burned: [['حريق بالغلط، والله ما قاصدو', 'He burned us by accident, I swear'], ['حواجبي راحت يا جماعة', 'My eyebrows are gone']],
    lose: [['غلبتنا؟ حتحكيها لأحفادك', "You beat us? You'll tell your grandchildren"], ['الليلة خليناك، بكرة ما في', 'We let you tonight, not tomorrow'], ['دي ما شطارة، دي دعوة الوالد', "That's not skill, that's your father's prayers"], ['كسبت مرة وعملت لينا فيها بطل', 'Won once and now you are a champion'], ['أنا مستقيل من القعدة دي', 'I resign from this gathering']],
    eaten: [['جضمتها ليك جضم!', 'I gobbled it right up!'], ['وين الكبيرة بتاعتك؟ في بطني!', 'Where is your big card? In my belly!'], ['لقمة واحدة، بدون ملاح', 'One bite, no sauce needed'], ['شلتها منك زي موبايل في المواصلات', 'Lifted it like a phone on the bus'], ['تاني عندك زيها؟ جيب، ما تخجل', "Got another? Bring it, don't be shy"], ['كنت فاكرها ماشة؟ يا مسكين', 'You thought it would win? Poor thing']],
    trump: [['قطعتها ليك زي البصل، ما تبكي', "Chopped it like an onion, don't cry"], ['الأتو جا، شيل عفشك', 'Trump is here, pack your things'], ['قطع الخط! حاول لاحقاً', 'Line cut! Please try again later'], ['مقص يا معلّم!', 'Snip snip, boss!']],
    big: [['شوفو واتعلّمو يا مواسير', 'Watch and learn, you letdowns'], ['تسمية ما للركب الخفيفة', 'Not a bid for shaky knees'], ['الشفوت بيسمّو كدا', 'This is how sharp guys bid']],
    pass: [['باص، خلّيت ليكم الحنك', 'Pass, I leave the talking to you'], ['ورقي دا بليلة بدون سمسم', 'My cards are plain beans with no sesame'], ['باص، والقسم الورق دا حسابو عندي', 'Pass, and I will settle with whoever dealt this']],
    youPass: [['باص؟ خفت ولا شنو؟', 'Pass? Scared, are we?'], ['باص باص، زي حافلة أم درمان', 'Pass, pass, like the Omdurman bus'], ['الركب بتصكّ ولا شنو؟', 'Are those knees knocking?'], ['قلبك دا قلب جدادة', 'You have the heart of a chicken'], ['باص؟ أمال جيت ليه، تشرب الشاي؟', 'Pass? So you came for the tea?'], ['سمعتو؟ دا صوت زول بيتراجع', 'Hear that? The sound of a man backing off']],
    youBig: [['التسمية دي أكبر منك', 'That bid is bigger than you'], ['ربنا يستر على زميلك', 'Heaven help your partner'], ['الزول دا شارب شنو؟', 'What has this guy been drinking?'], ['دي تسمية ولا رقم تلفون؟', 'Is that a bid or a phone number?'], ['حنك ساي، حنشوفك في الواطة', 'Just talk, we will see you on the ground'], ['سجّلوها عليهو قبل ما ينكر', 'Write it down before he denies it']],
    youFail: [['سقطت؟ صوتها وصل بورتسودان', 'That crash was heard in Port Sudan'], ['سمّيت بخشمك ولعبت بكراعك', 'You bid with your mouth and played with your foot'], ['الزول دا بيلعب لصالحنا، ما تزعّلوهو', "He plays for us, don't upset him"], ['طلعت ماسورة يا فردة!', 'You turned out to be a letdown, buddy!'], ['دقسة تاريخية، علّقوها في المتحف', 'A historic blunder, hang it in the museum'], ['ملحق يا بطل، ملحق في المادة دي', 'You need to resit this exam, champ'], ['وين الحنك الكان قبيل؟', 'Where is all that talk from before?']],
    youMade: [['سرقتها، والسرقة ما شطارة', 'You stole that, and stealing is not skill'], ['ورق بيلعب براهو، وإنت بس شايلو', 'The cards play themselves, you just hold them'], ['طلعت شفت بالغلط', 'Sharp, but by accident']],
    mate: [['أيوا كدا يا فردة!', 'That is it, buddy!'], ['زميلي شفت، ما تتكلّمو معاهو', "My partner is sharp, don't even talk to him"]],
    failed: [['زميلي السبب، أنا بريء', 'Blame my partner, I am innocent'], ['دقسنا يا جماعة، ما تنشروها', "We blundered, don't spread it"]],
    hint: [['الكمبيوتر بيلعب بدلك هسي؟', 'So the computer plays for you now?'], ['ساعدوهو، حالتو صعبة', 'Help him, it is a hard case'], ['بتغش عيني عينك كدا؟', 'Cheating in broad daylight?'], ['إسعااااف! الزول محتاج مساعدة', 'Ambulance! This guy needs help']],
    idle: [['لو الورق لبن كان رَوَّب', 'If the cards were milk they would be yoghurt by now'], ['صحّو الزول دا، بيشخّر', 'Wake him up, I hear snoring'], ['الرغيف وصل والزول لسّه بيفكّر', 'Even the bread arrived and he is still thinking'], ['يا عمك دي كوتشينة، ما امتحان شهادة', 'It is a card game, not the school certificate'], ['أنا حلقت دقني وقامت تاني', 'I shaved and my beard grew back'], ['نوم العوافي يا فردة', 'Sweet dreams, buddy'], ['شبكتك واقعة ولا مخك؟', 'Is your network down, or your brain?']],
    reply: [['أووووف! دي بتوجع', 'Ooof! That one hurts'], ['زيدو، زيدو، مبسوطين', 'More, more, we love it'], ['شوف منو البيتكلّم! آخر مرة بكيت', 'Look who is talking! You cried last time'], ['قصف جبهة عديل كدا!', 'Direct hit!'], ['اكسر الحنك يا زول', 'Drop it, man'], ['دا كلام ولا كسير تلج؟', 'Is that talk or just flattery?'], ['خلّو الشمارات والعبو', 'Leave the gossip and play'], ['يا ساتر! الزول داسوهو', 'Good grief! He got run over'], ['صبّو ليهو موية بسكّر', 'Give the man some sugar water'], ['أنا شاهد، ما عندي دخل', 'I am only a witness'], ['والله كسرتو خاطرو', 'You broke his heart'], ['سجّل هدف!', 'Goal!']],
    answer: [['خشمك أسرع من ورقك', 'Your mouth is faster than your cards'], ['اللسان طويل والورق قصير', 'Long tongue, short cards'], ['قول الكلام دا بعد ما تكسب', 'Say that after you win'], ['ههههه، والله إنت مسلّي', "Hahaha, at least you're entertaining"], ['حنكك دا بيتباع بالكيلو؟', 'Do you sell that talk by the kilo?'], ['اكسر الحنك وارمي ورقتك', 'Cut the talk and throw your card'], ['سمعتك، بس ما اهتمّيت', "I heard you, I just don't care"], ['كلام شفوت ولعب مواسير', 'Talks sharp, plays like a letdown'], ['تعال قولها لي في وشّي، أنا قدّامك', 'Say it to my face, I am right here'], ['دي حافظها من منو؟', 'Who taught you that one?'], ['طيب، والنقاط بتقول شنو؟', 'Fine, and what does the score say?']],
  };
  Object.assign(OWN.hamid, { tease: [{ ar: 'أنا بخسر بمزاج، إنت بتخسر بالمجّان', en: 'I lose with style, you lose for free' }], pass: [{ ar: 'باص؟ أول مرة أقولها في حياتي', en: 'Pass? First time I ever said it' }], youPass: [{ ar: 'أنا بسمّي مغمّض، وإنت خايف مفتّح', en: 'I bid with my eyes shut, you are scared with yours open' }] });
  Object.assign(OWN.abdo, { tease: [{ ar: 'حسبت ليك فرصتك: صفر، وشوية', en: 'I calculated your chances: zero, and a bit' }, { ar: 'رصيدك في الشطارة سالب', en: 'Your skill balance is negative' }], youFail: [{ ar: 'واحد زايد واحد كم؟ جرّب تاني', en: 'What is one plus one? Try again' }], neverDown: [{ ar: 'مية نقطة، أكتب ليك وصل؟', en: 'A hundred points, shall I write you a receipt?' }] });
  Object.assign(OWN.babiker, { tease: [{ ar: 'زمان كنا بندّي الزيّك شاي ونرسّلو البيت', en: 'In my day we gave players like you tea and sent them home' }, { ar: 'يا ولدي اللعب دا ما ليك، شوف ليك كورة', en: 'Son, this game is not for you, try football' }], answer: [{ ar: 'أنا لعبت مع جدّك، وبرضو كان داقس', en: 'I played with your grandpa, he blundered too' }] });
  Object.assign(OWN.gafar, { tease: [{ ar: 'أنا بعمل يوترن أحسن من حركتك دي', en: 'My U-turns are better than that move' }, { ar: 'يا عمك نزّل رجلك من البنزين', en: 'Take your foot off the gas, uncle' }], idle: [{ ar: 'العدّاد شغّال يا زول!', en: 'The meter is running, man!' }], answer: [{ ar: 'أنزل من الركشة وأدفع حسابك', en: 'Get out of the rickshaw and pay your fare' }] });
  Object.assign(OWN.mustafa, { tease: [{ ar: 'لعبك دا قديم، نزّل التحديث', en: 'Your game is outdated, install the update' }, { ar: 'حركتك دي حأنزّلها ستوري', en: 'I am posting that move on my story' }], lose: [{ ar: 'النت كان ضعيف', en: 'My connection was slow' }], win: [{ ar: 'لايك واشتراك يا مواسير', en: 'Like and subscribe, letdowns' }] });
  Object.assign(OWN.taha, { tease: [{ ar: 'ما حأقول حاجة… بس شفت', en: "I won't say anything… but I saw that" }, { ar: '…عوير.', en: '…fool.' }], answer: [{ ar: 'سكتّ ليك عشان المسافة بيناتنا', en: 'I stay silent because the gap between us is big' }], youFail: [{ ar: '…كنت عارف.', en: '…I knew it.' }] });
  const pair = a => (a || []).map(([ar, en]) => ({ ar, en }));
  const HEAT = ['off', 'light', 'hot']; let heat = localStorage.getItem('majlis.heat'); if (!HEAT.includes(heat)) heat = 'hot';
  const pool = k => [...(LINES[k] || []), ...pair(MORE[k]), ...(heat === 'hot' ? pair(HOT[k]) : [])];
  const said = []; // the last lines used, so nobody repeats themselves
  const fresh = l => { const f = l.filter(x => !said.includes(x.ar)), x = rnd(f.length ? f : l); said.push(x.ar); if (said.length > 90) said.shift(); return x; };
  let people = [], faces = [], lastTalk = 0;
  function seatPeople(list) { // list[i] = person or null for you
    people = list; faces = list.map(p => { if (!p) return null; const d = document.createElement('div'); d.className = 'pface'; d.innerHTML = Deck.portrait(p); return d; });
    document.querySelectorAll('.say').forEach(e => e.remove());
  }
  const faceEl = i => faces[i];
  function mood(i, m, ms = 2600) {
    const f = faces[i] && faces[i].firstElementChild; if (!f) return;
    f.dataset.mood = m; clearTimeout(f._t); if (ms) f._t = setTimeout(() => { f.dataset.mood = 'flat'; }, ms);
  }
  const moodAll = (m, except = [], ms) => faces.forEach((f, i) => f && !except.includes(i) && mood(i, m, ms));
  function talk(kind, i, chance = 1) {
    if (i == null || i < 0) { const c = people.map((p, k) => (p && !p.human ? k : -1)).filter(k => k >= 0); i = rnd(c); }
    const p = people[i], now = Date.now();
    if (!p || p.human || Math.random() > chance || (chance < 1 && now - lastTalk < 4500)) return;
    if (heat === 'off') return;
    const jab = ['tease', 'youFail', 'neverDown', 'answer'].includes(kind), own = heat === 'hot' || !jab ? (OWN[p.id] || {})[kind] : null, all = pool(kind);
    if (!all.length && !own) return;
    lastTalk = now; say(i, M.nm(fresh(own && (!all.length || Math.random() < .35) ? own : all)));
    if (SPICY.includes(kind) && Math.random() < .6) { // somebody else at the table answers back
      const others = people.map((x, k) => (x && !x.human && k !== i ? k : -1)).filter(k => k >= 0), list = people;
      if (others.length) setTimeout(() => { if (people === list && !document.querySelector('.modal-back')) { lastTalk = Date.now(); say(rnd(others), M.nm(fresh(pool('reply')))); } }, 2500);
    }
  }
  const SPICY = ['tease', 'eaten', 'youPass', 'youBig', 'answer', 'take', 'trump', 'start', 'joker', 'hint', 'idle', 'youDown', 'big'];
  function say(i, text) {
    const f = faces[i]; if (!f || !f.isConnected) return;
    document.querySelectorAll('.say').forEach(e => e.remove());
    const r = f.getBoundingClientRect(), b = document.createElement('div');
    b.className = 'say'; b.dir = M.getLang() === 'ar' ? 'rtl' : 'ltr'; b.textContent = text; document.body.appendChild(b);
    const w = b.offsetWidth, cx = r.left + r.width / 2, x = Math.max(8, Math.min(innerWidth - w - 8, cx - w / 2));
    b.style.left = x + 'px'; b.style.top = Math.max(64, r.bottom + 8) + 'px'; b.style.setProperty('--tail', Math.max(12, Math.min(w - 12, cx - x)) + 'px');
    setTimeout(() => b.remove(), 3400);
  }

  // ---------- flying cards ----------
  const flights = new Map(), forced = new Map(); let dealing = null;
  const vis = el => el.closest('#hand,#table,#discard,#trick,#staged');
  function snap() {
    const m = new Map();
    document.querySelectorAll('.card[data-id]').forEach(el => { const c = vis(el); if (c) m.set(el.dataset.id, { r: el.getBoundingClientRect(), c: c.id }); });
    forced.forEach((r, id) => m.set(id, { r, c: 'drag' })); forced.clear();
    return m;
  }
  function fly(prev, origin = new Map()) {
    if (calm() || document.hidden) return;
    let k = 0;
    document.querySelectorAll('.card[data-id]').forEach(el => {
      const c = vis(el); if (!c) return;
      const id = el.dataset.id;
      if (flights.has(id)) { el.style.visibility = 'hidden'; return; }
      const to = el.getBoundingClientRect(); let from = prev.get(id), delay = 0;
      if (!from) { const o = origin.get(+id) || (dealing && c.id === 'hand' ? dealing : null); if (!o) return; const r = o.getBoundingClientRect ? o.getBoundingClientRect() : o; if (!r.width) return; from = { r, c: 'x' }; if (o === dealing) delay = k++ * 38; }
      const dx = from.r.left + from.r.width / 2 - to.left - to.width / 2, dy = from.r.top + from.r.height / 2 - to.top - to.height / 2;
      if (Math.hypot(dx, dy) < 3) return;
      if (from.c === c.id) { el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' }); return; }
      launch(el, from.r, to, dx, dy, delay, id);
    });
    dealing = null;
  }
  function launch(el, r, to, dx, dy, delay, id) {
    const g = el.cloneNode(true); g.removeAttribute('data-id');
    g.className = el.className.replace(/selected|newcard|selectable|hint|glow/g, '') + ' flying';
    Object.assign(g.style, { left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px', visibility: 'visible' });
    document.body.appendChild(g); if (id) { el.style.visibility = 'hidden'; flights.set(id, g); }
    const k = Math.min(1.6, Math.max(.4, Math.min(r.width, 110) / to.width)), spin = Math.max(-14, Math.min(14, dx / 18));
    const a = g.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${k}) rotate(${spin}deg)` },
      { transform: `translate(${dx * .42}px,${dy * .42 - 34}px) scale(${(k + 1) / 2 + .1}) rotate(${spin * .5}deg)`, offset: .55 },
      { transform: 'none' }], { duration: 380 + Math.min(180, Math.hypot(dx, dy) / 4), delay, easing: 'cubic-bezier(.3,.7,.25,1)', fill: 'backwards' });
    const end = () => { g.remove(); if (id) { flights.delete(id); document.querySelectorAll(`.card[data-id="${id}"]`).forEach(e => { e.style.visibility = ''; }); } };
    a.onfinish = a.oncancel = end; setTimeout(end, 1600 + delay);
  }
  function toss(fromEl, toEl, card) { // stock -> opponent (face down)
    if (calm() || !fromEl || !toEl) return;
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(); if (!a.width || !b.width) return;
    const el = M.cardEl(card || null, { size: 'sm' }), to = { left: b.left + b.width / 2 - 21, top: b.top + b.height / 2 - 30, width: 42, height: 60 };
    launch(el, a, to, a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2, 0, null);
  }

  // ---------- drag or flick a card; also handles tap and double tap ----------
  let lastTap = { id: 0, t: 0 };
  function handle(el, id, { tap, dbl, drop, near }) {
    el.tabIndex = 0; el.setAttribute('role', 'button');
    el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } };
    el.onpointerdown = e => {
      if (e.button) return;
      const x0 = e.clientX, y0 = e.clientY, r = el.getBoundingClientRect(); let g = null, hist = [[x0, y0, e.timeStamp]], rot = 0;
      const move = ev => {
        if (ev.pointerId !== e.pointerId) return;
        const dx = ev.clientX - x0, dy = ev.clientY - y0;
        if (!g && Math.hypot(dx, dy) > 9 && drop) {
          g = el.cloneNode(true); g.removeAttribute('data-id'); g.className = el.className.replace(/selected|newcard/g, '') + ' flying held';
          Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
          document.body.appendChild(g); el.style.opacity = .25; document.body.classList.add('dragging');
        }
        if (g) {
          hist.push([ev.clientX, ev.clientY, ev.timeStamp]); if (hist.length > 6) hist.shift();
          const h = hist[0], vx = (ev.clientX - h[0]) / Math.max(16, ev.timeStamp - h[2]); rot += (Math.max(-22, Math.min(22, vx * 16)) - rot) * .3;
          g.style.transform = `translate(${dx}px,${dy}px) scale(1.12) rotate(${rot.toFixed(1)}deg)`; if (near) near(ev.clientX, ev.clientY);
        }
      };
      const done = ev => {
        if (ev.pointerId !== e.pointerId) return;
        removeEventListener('pointermove', move); removeEventListener('pointerup', done); removeEventListener('pointercancel', done);
        document.body.classList.remove('dragging'); if (near) near(-1, -1);
        if (!g) {
          if (ev.type === 'pointercancel') return;
          const t = Date.now(); if (dbl && lastTap.id === id && t - lastTap.t < 340) { lastTap.id = 0; dbl(); } else { lastTap = { id, t }; tap(); }
          return;
        }
        const h = hist[0], dt = Math.max(16, ev.timeStamp - h[2]), v = { vx: (ev.clientX - h[0]) / dt, vy: (ev.clientY - h[1]) / dt };
        const gr = g.getBoundingClientRect(); forced.set(String(id), gr);
        const ok = ev.type === 'pointerup' && drop(ev.clientX, ev.clientY, v); forced.delete(String(id));
        if (ok) g.remove(); else { el.style.opacity = ''; const a = g.animate([{ transform: g.style.transform }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); a.onfinish = () => g.remove(); setTimeout(() => g.remove(), 400); }
      };
      addEventListener('pointermove', move); addEventListener('pointerup', done); addEventListener('pointercancel', done);
    };
  }
  const over = (el, x, y, pad = 0) => { if (!el) return false; const r = el.getBoundingClientRect(); return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad; };

  // ---------- music: an oud (plucked-string physics) and a daluka drum, composed live in the Sudanese five-note scale ----------
  const Music = (() => {
    let on = localStorage.getItem('majlis.music') !== 'off', out = null, timer = 0, next = 0, step = 0, tension = .1, motif = [], bar = 0; const cache = new Map();
    const SCALE = [0, 2, 4, 7, 9];
    const hz = d => 146.83 * 2 ** ((SCALE[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5)) / 12);
    function pluck(f) {
      const key = Math.round(f * 10); if (cache.has(key)) return cache.get(key);
      const ac = M.actx(), sr = ac.sampleRate, n = Math.floor(sr * 1.5), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), N = Math.round(sr / f), line = new Float32Array(N);
      let lp = 0; for (let i = 0; i < N; i++) { lp += (Math.random() * 2 - 1 - lp) * .55; line[i] = lp; }
      for (let i = 0, k = 0; i < n; i++) { const j = (k + 1) % N; d[i] = line[k]; line[k] = (line[k] * .52 + line[j] * .48) * .9965; k = j; }
      for (let i = 0; i < 900; i++) d[n - 1 - i] *= i / 900;
      cache.set(key, b); return b;
    }
    function play(buf, t, v) { const ac = M.actx(), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; g.gain.value = v; s.connect(g); g.connect(out); s.start(t); }
    function drum(t, low, v) {
      const ac = M.actx(), g = ac.createGain(); g.connect(out); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + (low ? .24 : .07));
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(low ? 130 : 420, t); o.frequency.exponentialRampToValueAtTime(low ? 58 : 260, t + .1); o.connect(g); o.start(t); o.stop(t + .26);
    }
    function compose() { // a two-bar idea: a wandering line that likes to come home
      let d = rnd([0, 2, 3, 5]); motif = [];
      for (let i = 0; i < 12; i++) { const w = [1, .22, .5, .85, .3, .5][i % 6]; if (Math.random() < w) { d = Math.max(-2, Math.min(9, d + rnd([-2, -1, -1, 0, 1, 1, 2]))); motif[i] = d; } }
      motif[9] = rnd([0, 0, 3, 5]);
    }
    function tick() {
      const ac = M.actx(); if (!ac || !out) return;
      if (next < ac.currentTime) next = ac.currentTime + .05;
      while (next < ac.currentTime + .25) {
        const s = step % 12, len = 60 / (150 + tension * 62), phrase = Math.floor(step / 12) % 4, t = next + Math.random() * .006;
        if (step % 48 === 0) compose();
        let d = motif[s]; if (d != null) { if (phrase === 1 && s > 8) d += 1; if (phrase === 2) d += 2; const v = .3 + Math.random() * .1; play(pluck(hz(d)), t, v); if (s % 6 === 0) play(pluck(hz(d % 5 - 5)), t, .2); if (Math.random() < .1 + tension * .15) play(pluck(hz(d)), t + len / 2, v * .6); }
        const beat = [1, 0, .45, .8, .5, 0][s % 6]; if (beat && bar > 1) drum(t, s % 3 === 0, beat * (.1 + tension * .28) * (s % 3 ? .55 : 1));
        next += len; step++; if (step % 12 === 0) bar++;
      }
    }
    function start() {
      if (!on || !M.isSoundOn() || timer || document.hidden) return; const ac = M.actx(); if (!ac) return; ac.resume();
      if (!out) { out = ac.createGain(); out.gain.value = .34; const dl = ac.createDelay(), fb = ac.createGain(); dl.delayTime.value = .19; fb.gain.value = .26; out.connect(ac.destination); out.connect(dl); dl.connect(fb); fb.connect(dl); fb.connect(ac.destination); }
      timer = setInterval(tick, 90);
    }
    function stop() { clearInterval(timer); timer = 0; }
    addEventListener('pointerdown', start); addEventListener('keydown', start);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : actx0() && start()));
    addEventListener('soundchange', () => (M.isSoundOn() ? start() : stop()));
    const actx0 = () => out;
    return { set(v) { on = v; localStorage.setItem('majlis.music', v ? 'on' : 'off'); v ? start() : stop(); }, isOn: () => on, tension(x) { tension += (Math.max(0, Math.min(1, x)) - tension) * .5; }, playing: () => !!timer };
  })();
  function noise(dur, f0, f1, vol) {
    const ac = M.isSoundOn() && M.actx(); if (!ac) return;
    const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = b; f.type = 'bandpass'; f.Q.value = .8;
    f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + dur * .5); f.frequency.linearRampToValueAtTime(f0, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .35); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
  }

  // ---------- full-screen effects ----------
  function layer(ms, draw, z = 99) {
    if (calm()) return;
    const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight; c.className = 'fx'; c.style.zIndex = z; document.body.appendChild(c);
    const t0 = performance.now(); let last = t0;
    (function loop(t) { const p = (t - t0) / ms; if (p >= 1) { c.remove(); return; } draw(x, W, H, Math.max(0, p), Math.min(50, t - last)); last = t; requestAnimationFrame(loop); })(t0);
    setTimeout(() => c.remove(), ms + 1500);
  }
  function fire() {
    noise(4, 300, 900, .22);
    const P = [], cols = ['255,236,170', '255,178,64', '240,96,36', '170,28,24'];
    layer(4600, (x, W, H, p, dt) => {
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
      const rise = Math.min(1, p * 4) * (p > .7 ? (1 - p) / .3 : 1);
      const g = x.createLinearGradient(0, H, 0, H * .35); g.addColorStop(0, `rgba(232,86,42,${.5 * rise})`); g.addColorStop(1, 'rgba(232,86,42,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < W / 34 * rise; i++) P.push({ x: Math.random() * W, y: H + 20, r: 34 + Math.random() * 56, v: .3 + Math.random() * .55, a: 0, l: 480 + Math.random() * 760, s: Math.random() * 9, e: Math.random() < .12 });
      for (let i = P.length; i--;) {
        const q = P[i]; q.a += dt; const k = q.a / q.l; if (k >= 1) { P.splice(i, 1); continue; }
        q.y -= q.v * dt * (q.e ? 1.5 : 1); q.x += Math.sin(q.a / 130 + q.s) * (q.e ? 2 : 1.1);
        const r = q.e ? 2 : q.r * (1 - k * .8), c = cols[Math.min(3, Math.floor(k * 4))];
        if (q.e) { x.fillStyle = `rgba(255,210,120,${1 - k})`; x.beginPath(); x.arc(q.x, q.y, r, 0, 7); x.fill(); continue; }
        x.save(); x.translate(q.x, q.y); x.scale(.48, 1.7 - k * .5); const f = x.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, `rgba(${c},${.34 * (1 - k)})`); f.addColorStop(1, `rgba(${c},0)`); x.fillStyle = f; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore();
      }
    });
  }
  function haboob() {
    noise(3.6, 260, 720, .3); cup('haboob'); talk('haboob'); moodAll('shock');
    const G = [...Array(260)].map(() => [Math.random(), Math.random(), .4 + Math.random() * 1.6, Math.random() * 7]);
    if (!calm()) document.body.classList.add('shaking'); setTimeout(() => document.body.classList.remove('shaking'), 3000);
    layer(3800, (x, W, H, p) => {
      x.clearRect(0, 0, W, H); const a = Math.sin(Math.PI * p) ** .7;
      const front = (p * 2.4 - .5) * W, g = x.createLinearGradient(front - W * .9, 0, front + W * .25, 0); g.addColorStop(0, `rgba(150,96,44,${.72 * a})`); g.addColorStop(.72, `rgba(196,132,64,${.8 * a})`); g.addColorStop(1, 'rgba(214,160,92,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 7; i++) { const cx = front - i * W * .13 + Math.sin(p * 9 + i) * 30, cy = H * (.1 + i * .14), r = 90 + i * 26, b = x.createRadialGradient(cx, cy, 0, cx, cy, r * 1.7); b.addColorStop(0, `rgba(222,168,100,${.5 * a})`); b.addColorStop(1, 'rgba(222,168,100,0)'); x.fillStyle = b; x.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4); }
      x.strokeStyle = `rgba(255,226,176,${.55 * a})`; for (const q of G) { const X = ((q[0] + p * 2.6 * q[2]) % 1.2) * W - 40, Y = q[1] * H + Math.sin(p * 16 + q[3]) * 14; if (X > front + W * .15) continue; x.lineWidth = q[2]; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 16 * q[2], Y + 2); x.stroke(); }
    });
  }

  // ---------- coffee ----------
  const POT = '<svg viewBox="0 0 40 44"><path class="pf" d="M20 13C31 17 34 26 32 33C30 40 10 40 8 33C6 26 9 17 20 13Z"/><path class="pf" d="M17 14L16.5 4H23.5L23 14Z"/><path d="M24 7L34 3" stroke-width="3"/><path d="M10 20C2 20 2 31 9 31" fill="none" stroke-width="2.4"/><path d="M10 26h20M12 30l3 -3l3 3l3 -3l3 3l3 -3l2 2" stroke="#e9c46a" stroke-width="1.3" fill="none"/></svg>';
  let lastCoffee = 0;
  function coffee(btn) {
    if (Date.now() - lastCoffee < 5000) return; lastCoffee = Date.now();
    const n = store.get('majlis.coffee', 0) + 1; store.set('majlis.coffee', n); if (n >= 5) cup('coffee');
    noise(1.1, 900, 2200, .1); moodAll('happy', [], 5000); talk('coffee');
    if (calm()) return;
    const a = btn.getBoundingClientRect();
    faces.forEach((f, i) => {
      if (!f || !f.isConnected) return; const b = f.getBoundingClientRect(), c = document.createElement('div'); c.className = 'cupfly'; c.innerHTML = '<i></i><i></i><i></i><b></b>';
      c.style.left = b.right - 16 + 'px'; c.style.top = b.bottom - 26 + 'px'; document.body.appendChild(c);
      c.animate([{ transform: `translate(${a.left - b.right + 16}px,${a.top - b.bottom + 26}px) scale(.4)` }, { transform: 'none' }], { duration: 700, delay: i * 120, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }); setTimeout(() => c.remove(), 6000);
    });
  }

  // ---------- trophies and card backs ----------
  const CUPS = [
    { id: 'firstH', ar: 'أول جولة', en: 'First round', d: { ar: 'اكسب جولة حريق', en: 'Win a round of Hareeg' } },
    { id: 'firstW', ar: 'جبت تسميتك', en: 'Bid made', d: { ar: 'جيب تسميتك في الويست', en: 'Make your bid in West' } },
    { id: 'champ', ar: 'البطل', en: 'Champion', d: { ar: 'اكسب لعبة كاملة', en: 'Win a full game' } },
    { id: 'fire', ar: 'حريقة', en: 'Arsonist', d: { ar: 'خلّص ورقك كلو مرة واحدة (حريق)', en: 'Go out in one go (a Hareeg)' } },
    { id: 'big', ar: 'نزول تقيل', en: 'Heavy opening', d: { ar: 'انزل بـ 80 نقطة ولا أكتر', en: 'Go down with 80+ points' } },
    { id: 'swap', ar: 'صيّاد الجوكر', en: 'Joker hunter', d: { ar: 'شيل جوكر من الواطة', en: 'Swap a joker off the table' } },
    { id: 'nt', ar: 'بدون أتو', en: 'No trump', d: { ar: 'جيب تسميتك بدون أتو', en: 'Make a No Trump bid' } },
    { id: 'kaboot', ar: 'سيك', en: 'Sik', d: { ar: 'أكل الـ 13 يد كلهن', en: 'Take all 13 tricks' } },
    { id: 'sharp', ar: 'عين الصقر', en: 'Falcon eye', d: { ar: 'العب شوتة ويست بدقّة 97% ولا أكتر', en: 'Play a West hand at 97%+ accuracy' } },
    { id: 'master', ar: 'غلبت الأستاذ', en: 'Beat the Master', d: { ar: 'اكسب شوتة ويست في مستوى الأستاذ', en: 'Win a West hand on Master level' } },
    { id: 'streak', ar: 'تلاتة أيام', en: 'Three days', d: { ar: 'العب تحدّي اليوم 3 أيام ورا بعض', en: 'Play the daily challenge 3 days in a row' } },
    { id: 'coffee', ar: 'سيد الجبنة', en: 'Coffee host', d: { ar: 'صبّ جبنة للناس 5 مرات', en: 'Pour coffee 5 times' } },
    { id: 'haboob', ar: 'زول هبوب', en: 'Storm survivor', d: { ar: 'العب في نص الهبوب', en: 'Play through a haboob' } },
  ];
  const cups = () => store.get('majlis.cups', {});
  const cupN = () => Object.keys(cups()).length;
  function cup(id) {
    const c = cups(); if (c[id]) return; const before = Object.keys(c).length; c[id] = new Date().toISOString().slice(0, 10); store.set('majlis.cups', c);
    const k = CUPS.find(x => x.id === id), b = Deck.BACKS.find(x => x.need === before + 1);
    setTimeout(() => { M.toast(M.t('cupNew', { n: M.nm(k) }), 'cup'); M.sfx.win(); if (b) setTimeout(() => M.toast(M.t('backNew', { n: M.nm(b) }), 'cup'), 1200); }, 700);
  }
  function showCups() {
    const c = cups(), n = cupN(); let cur = localStorage.getItem('majlis.back') || 'classic';
    const list = CUPS.map(k => `<div class="cupi${c[k.id] ? ' got' : ''}"><svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4c0 4 1 5 3.4 5.4M17 5h3c0 4-1 5-3.4 5.4M12 14v4M8 20h8"/></svg><div><b>${M.nm(k)}</b><span>${M.nm(k.d)}</span></div></div>`).join('');
    const backs = Deck.BACKS.map(b => `<button class="bk" data-b="${b.id}" ${n < b.need ? 'disabled' : ''} aria-pressed="${b.id === cur}"><span data-back="${b.id}"><span class="card back"></span></span><small>${M.nm(b)}</small><small class="sub">${n < b.need ? M.t('needCups', { n: b.need }) : ''}</small></button>`).join('');
    M.modal(`<h2>${M.t('cups')}</h2><p class="sub">${M.t('cupsHave', { n, t: CUPS.length })}</p><div class="cupl">${list}</div><h3>${M.t('backs')}</h3><div class="bks">${backs}</div>`, [{ label: M.t('close'), value: 1 }]);
    document.querySelectorAll('.bk').forEach(b => { b.onclick = () => { localStorage.setItem('majlis.back', b.dataset.b); document.documentElement.dataset.back = b.dataset.b; document.querySelectorAll('.bk').forEach(o => o.setAttribute('aria-pressed', o === b)); M.sfx.select(); }; });
  }

  // ---------- the table light and the sky follow the real clock ----------
  const hourNow = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const part = h => (h < 5 || h >= 19.5 ? 'night' : h < 7.5 ? 'dawn' : h < 16.5 ? 'day' : 'dusk');
  const lightUp = h => { document.documentElement.dataset.time = part(h); };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const SKY = [[0, [9, 13, 34], [24, 30, 62]], [4.8, [18, 22, 54], [66, 48, 84]], [6, [70, 88, 140], [244, 158, 104]], [8, [84, 152, 200], [226, 218, 190]], [13, [58, 140, 202], [184, 216, 222]], [16.5, [84, 140, 184], [244, 206, 140]], [18.3, [92, 62, 106], [240, 118, 62]], [19.6, [28, 26, 62], [120, 60, 82]], [21, [10, 14, 38], [30, 32, 66]], [24, [9, 13, 34], [24, 30, 62]]];
  function sky(cv, onHour) {
    const x = cv.getContext('2d'); let h = hourNow(), W, H, px = 1, drag = false, raf = 0; const stars = [...Array(90)].map(() => [Math.random(), Math.random() * .62, Math.random() * 6, .5 + Math.random()]);
    const size = () => { px = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * px; cv.height = H * px; draw(performance.now()); };
    function draw(t) {
      if (!W) return; x.setTransform(px, 0, 0, px, 0, 0);
      let i = 1; while (SKY[i][0] < h) i++; const A = SKY[i - 1], B = SKY[i], k = (h - A[0]) / (B[0] - A[0]), top = mix(A[1], B[1], k), low = mix(A[2], B[2], k), rgb = (c, a = 1) => `rgba(${c},${a})`;
      const hz = H * .72, night = Math.max(0, Math.min(1, h < 12 ? (6 - h) / 1.4 : (h - 18.4) / 1.4));
      let g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, rgb(top)); g.addColorStop(1, rgb(low)); x.fillStyle = g; x.fillRect(0, 0, W, hz);
      if (night) for (const s of stars) { x.fillStyle = `rgba(255,248,224,${night * (.45 + .4 * Math.sin(t / 700 + s[2]))})`; x.fillRect(s[0] * W, s[1] * hz, s[3] * 1.6, s[3] * 1.6); }
      const arc = (f, r, c) => { const X = W * (.06 + .88 * f), Y = hz - Math.sin(Math.PI * f) * hz * .8; g = x.createRadialGradient(X, Y, 0, X, Y, r * 5); g.addColorStop(0, `rgba(${c},.55)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, W, hz); x.fillStyle = rgb(c); x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); return X; };
      const day = h > 5.4 && h < 18.8; let sx;
      x.save(); x.beginPath(); x.rect(0, 0, W, hz); x.clip();
      if (day) sx = arc((h - 5.4) / 13.4, 22, h < 7.4 || h > 16.8 ? '255,196,120' : '255,240,196'); else { const f = ((h + 24 - 18.8) % 24) / 10.6; sx = arc(f, 15, '236,232,214'); const Y = hz - Math.sin(Math.PI * f) * hz * .8; x.fillStyle = rgb(mix(top, low, .3)); x.beginPath(); x.arc(sx + 7, Y - 4, 13, 0, 7); x.fill(); }
      x.restore();
      const land = mix(mix(low, [122, 82, 44], .55), [14, 12, 20], night * .72 + .08), dark = mix(land, [20, 12, 10], .45);
      x.fillStyle = rgb(mix(land, low, .35)); x.beginPath(); x.moveTo(0, hz); for (let X = 0; X <= W; X += 12) x.lineTo(X, hz - 14 - Math.sin(X / 97) * 9 - Math.sin(X / 41 + 2) * 4); x.lineTo(W, hz); x.fill();
      [[.09, 44], [.145, 66], [.21, 52], [.265, 34], [.77, 40], [.83, 60], [.89, 46]].forEach(([f, s]) => { const X = f * W, k2 = Math.min(1, W / 760) * .35 + .65, a = s * k2, w = a * .44, b = hz - 6, lit = sx < X; // the steep pyramids of Meroe
        x.fillStyle = rgb(lit ? land : dark); x.beginPath(); x.moveTo(X, b - a); x.lineTo(X - w, b); x.lineTo(X + w * .25, b); x.fill(); x.fillStyle = rgb(lit ? dark : land); x.beginPath(); x.moveTo(X, b - a); x.lineTo(X + w * .25, b); x.lineTo(X + w, b); x.fill(); x.fillStyle = rgb(dark); x.fillRect(X - w * .34, b - a * .17, w * .3, a * .17); });
      x.fillStyle = rgb(land); x.fillRect(0, hz - 7, W, 8);
      g = x.createLinearGradient(0, hz, 0, H); g.addColorStop(0, rgb(mix(low, [30, 60, 80], .35))); g.addColorStop(1, rgb(mix(top, [12, 26, 38], .6))); x.fillStyle = g; x.fillRect(0, hz, W, H - hz);
      for (let j = 0; j < 26; j++) { const Y = hz + 4 + (j / 26) ** 1.5 * (H - hz), sp = 8 + j * 3.2, w = 14 + 26 * Math.abs(Math.sin(t / 900 + j * 1.7)); x.fillStyle = `rgba(255,236,190,${(day ? .34 : .2) * (1 - j / 32)})`; x.fillRect(sx - w / 2 + Math.sin(t / 1100 + j * 2.1) * sp, Y, w, 1.6); }
      const bx = ((t / 190) % (W + 160)) - 80, by = hz + (H - hz) * .42 + Math.sin(t / 1300) * 1.6; // felucca
      x.save(); x.translate(bx, by); x.rotate(Math.sin(t / 1500) * .02); x.fillStyle = rgb(mix([250, 240, 214], low, .25 + night * .35)); x.beginPath(); x.moveTo(-6, -6); x.quadraticCurveTo(16, -30, 26, -62); x.quadraticCurveTo(34, -30, 26, -6); x.fill(); x.strokeStyle = rgb(dark); x.lineWidth = 2; x.beginPath(); x.moveTo(6, 0); x.lineTo(6, -34); x.moveTo(-8, -4); x.lineTo(27, -64); x.stroke(); x.fillStyle = rgb(mix(dark, [40, 20, 12], .6)); x.beginPath(); x.moveTo(-32, -7); x.quadraticCurveTo(0, 14, 40, -9); x.quadraticCurveTo(4, 0, -32, -7); x.fill(); x.restore();
      g = x.createLinearGradient(0, H * .82, 0, H); g.addColorStop(0, 'rgba(43,34,22,0)'); g.addColorStop(1, '#2b2216'); x.fillStyle = g; x.fillRect(0, H * .82, W, H);
    }
    const loop = t => { draw(t); raf = requestAnimationFrame(loop); };
    const setH = e => { const r = cv.getBoundingClientRect(); h = Math.max(.01, Math.min(23.99, (e.clientX - r.left) / r.width * 24)); lightUp(h); if (onHour) onHour(h); if (calm()) draw(0); };
    cv.onpointerdown = e => { drag = true; cv.setPointerCapture(e.pointerId); setH(e); }; cv.onpointermove = e => drag && setH(e); cv.onpointerup = cv.onpointercancel = () => { drag = false; };
    new ResizeObserver(size).observe(cv); size(); if (!calm()) raf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden && !calm()) raf = requestAnimationFrame(loop); });
    return { set(v) { h = v; lightUp(v); draw(performance.now()); } };
  }

  // ---------- daily challenge ----------
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function rng(text) { let a = 2166136261; for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const daily = {
    today: () => { const d = store.get('majlis.daily', {}); return d.date === dayKey() ? d : null; },
    streak: () => { const d = store.get('majlis.daily', {}), y = new Date(); y.setDate(y.getDate() - 1); return d.date === dayKey() || d.date === dayKey(y) ? d.streak : 0; },
    save(r) { if (daily.today()) return daily.today(); const v = { ...r, date: dayKey(), streak: daily.streak() + 1 }; store.set('majlis.daily', v); if (v.streak >= 3) cup('streak'); return v; },
  };

  // ---------- "you're taking your time" ----------
  let idleT = 0;
  function idle(mine) { clearTimeout(idleT); if (mine) idleT = setTimeout(() => { talk('idle'); idleT = setTimeout(() => talk('idle'), 45000); }, 26000); }

  function init() {
    const n = cupN(), b = Deck.BACKS.find(k => k.id === localStorage.getItem('majlis.back')); document.documentElement.dataset.back = b && n >= b.need ? b.id : 'classic';
    lightUp(hourNow());
    document.querySelectorAll('[data-act="heat"]').forEach(el => { const p = () => { el.textContent = M.t('heat') + ': ' + M.t('heat_' + heat); }; p(); el.onclick = () => { heat = HEAT[(HEAT.indexOf(heat) + 1) % 3]; localStorage.setItem('majlis.heat', heat); p(); }; addEventListener('langchange', p); });
    document.querySelectorAll('[data-act="music"]').forEach(el => { const p = () => { el.textContent = M.t('music') + ': ' + (Music.isOn() ? '✓' : '✕'); }; p(); el.onclick = () => { Music.set(!Music.isOn()); p(); }; addEventListener('langchange', p); });
    document.querySelectorAll('[data-act="cups"]').forEach(el => { el.onclick = showCups; });
    document.querySelectorAll('.jabana').forEach(el => { el.insertAdjacentHTML('afterbegin', POT); el.onclick = () => coffee(el); });
  }
  addEventListener('DOMContentLoaded', init);
  return { seatPeople, faceEl, mood, moodAll, talk, say, snap, fly, toss, handle, over, dealFrom: el => { dealing = el; }, music: Music, fire, haboob, coffee, cup, cups, cupN, CUPS, showCups, sky, hourNow, daily, dayKey, rng, idle, store };
})();
