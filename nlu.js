/* Question understanding without a server or libraries: normalisation, a synonym and transliteration dictionary per topic,
   typo tolerance (Levenshtein) and scoring of knowledge base entries. Used by the chat engine in app.js. */

/* ---------- normalisation ---------- */
/* Kazakh letters are folded to their nearest Russian letters for comparison, so "тіркелу" and "тиркелу" match */
const KK_FOLD={'і':'и','ү':'у','ұ':'у','қ':'к','ғ':'г','ң':'н','ә':'а','ө':'о','һ':'х'};
const nluNorm=t=>t.toLowerCase().replace(/ё/g,'е').replace(/['’`]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim();
/* a Latin "i" typed inside a Cyrillic word is read as Kazakh "і" */
const nluFold=w=>(/[а-я]/.test(w)?w.replace(/i/g,'и'):w).replace(/[іүұқғңәөһ]/g,c=>KK_FOLD[c]);
const nluToks=t=>{const s=nluNorm(t);return s?s.split(' ').map(nluFold):[]};

/* filler words: matched only exactly and never counted as content */
const NSTOP=new Set(('i me my mine the a an is are am was be to of in on at for from by with about do does did can could will would should shall '+
  'how what when where which who why please pls and or it its this that there here you your have has had need want get see not dont doesnt cant '+
  'я мне меня мой моя мои мое как где когда что это в во на по с со к ко о об от до за и или а но не ли же бы можно нужно надо хочу '+
  'пожалуйста подскажите скажите какой какая какое какие какого каких сколько есть у уже ещё еще мы вы ты он она они будет будут '+
  'мен маган менин сен сиз калай кайда кашан не ма ме ба бе па пе бар кандай керек ушин жане осы сол бул немесе туралы бойынша '+
  'кажет келеди').split(' ').map(nluFold));

/* ---------- topics: synonyms, slang and transliteration in EN / RU / KK ----------
   intent: chat handler in app.js (personal answers or actions); kb: id of the knowledge base entry that answers the topic.
   A word starting with "=" is matched exactly only (no prefix or typo matching). Short stems such as "тіркел" match word endings.
   A word starting with "~" is weak: exact only, and used only when the question has no stronger topic ("office" alone, but not "portal does not work"). */
const TOPICS={
 adddrop:{kb:'adddrop',syn:['add drop','adddrop','add and drop','drop a course','add a course','change a course','swap a course','drop','add drop deadline',
   'эдд дроп','адд дроп','эд дроп','ад дроп','эддроп','адддроп','дроп','добавить предмет','убрать предмет','поменять предмет','сменить предмет','заменить предмет',
   'добавить курс','убрать курс','поменять курс','дропнуть','пән қосу','пәнді алып тастау','пәнді ауыстыру','пән ауыстыру','соңғы мерзім','~deadline','~дедлайн']},
 pw:{kb:'pw',syn:['password','forgot password','reset password','change password','pasword','passcode','parol',
   'пароль','парол','забыл пароль','забыла пароль','не помню пароль','сбросить пароль','поменять пароль','восстановить пароль','пароль от портала',
   'құпиясөз','құпия сөз','парольді ұмыттым','құпиясөзді ұмыттым']},
 wifi:{kb:'wifi',syn:['wifi','wi fi','wireless','internet','no internet','wifi not working','vaifai',
   'вайфай','вай фай','вафля','интернет','инет','не ловит','сеть не ловит','вайфай не работает','интернет не работает','нет интернета',
   'ғаламтор','интернет жоқ','вайфай жоқ']},
 portal:{kb:'portal',syn:['portal','student portal','log in','login','cant log in','cannot log in','sign in','cant sign in',
   'портал','войти','не могу войти','не могу зайти','зайти в портал','не заходит','вход','логин','личный кабинет',
   'порталға кіру','порталға кіре алмаймын','кіре алмай','кіре алмаймын','жүйеге кіру','cant log']},
 grant:{intent:'bill',kb:'grant',syn:['grant','state grant','keep grant','lose grant','on a grant',
   'грант','на гранте','госгрант','гос грант','грантник','грантница','потерять грант','сохранить грант','мемлекеттік грант','грантпен','грантта']},
 scholarship:{intent:'bill',kb:'pay',syn:['scholarship','stipend','merit scholarship','stipendiya','financial aid','=financial','=aid','финансовая помощь','қаржылық көмек',
   'стипендия','стипенд','степуха','стипуха','стипа','шәкіртақы']},
 pay:{intent:'bill',kb:'pay',syn:['pay','payment','pay tuition','tuition','tuition fee','fee','fees','balance','bill','billing','how much','owe','debt',
   'оплата','оплат','платить','заплатить','сколько платить','сколько стоит','=долг','=долги','задолженност','баланс','=счет','деньги','стоимость обучения',
   'төлем','төлеу','ақы','оқу ақысы','қарыз','қанша төлеу']},
 /* "transcript" alone is the grades topic (US17); getting or ordering a transcript document stays with the Registrar */
 /* US12: "is my certificate ready" before the request itself */
 docstatus:{intent:'docstatus',syn:['is my certificate ready','certificate status','is my transcript ready','is my document ready','document request status','status of my document request',
   'spravka gotova',
   'справка готова','готова ли справка','готова ли моя справка','статус справки','статус заявки на справку','транскрипт готов',
   'анықтамам дайын ба','анықтама дайын ба','анықтаманың мәртебесі','құжатым дайын ба']},
 cert:{intent:'docreq',kb:'registrar',syn:'student status letter|status letter|order a certificate|request a document|заказать справку|справка о статусе студента|анықтама алу|анықтамаға тапсырыс'.split('|').concat(['certificate','enrollment certificate','reference letter','registrar','get transcript','official transcript','copy of transcript','request transcript','order transcript',
   'справка','справк','справка с места учебы','выписка','регистратор','получить транскрипт','заказать транскрипт','копия транскрипта','нужен транскрипт',
   'анықтама','оқу орнынан анықтама','транскрипт алу','транскрипт керек'])},
 grades:{intent:'grades',syn:['grade','grades','my grades','final grade','gpa','credits','credit','credits earned','transcript','my transcript','marks','academic progress',
   'otsenki','ocenki','bagalarym','bagalar','kredit','transkript',
   'оценк','мои оценки','итоговая оценка','средний балл','гпа','джипиэй','кредит','сколько кредитов','транскрипт','мой транскрипт','успеваемост',
   '=баға','=бағам','бағалар','менің бағаларым','қорытынды баға','баға қойыл','орташа балл','кредит саны']},
 /* listed before sched, so "пропустил пары" is about attendance; pay is listed earlier, so "пропустил оплату" stays with billing */
 attend:{intent:'attend',syn:['missed','missed classes','how many classes','=miss','absen','attendance','skipped','skip class','absence limit',
   'propusk','propuski','poseshaemost','bosattym','sabak bosattym',
   'пропуск','пропуст','посещаемост','прогул','пропущенные занятия','лимит пропусков','не был на паре',
   'сабақ босат','босат','сабақ қалдыр','сабаққа қатысу','=қатысу','келмеген сабақ','босатқан сабақ','қатыспады','қатыспадым','сабаққа қатыспады','келмеді деп']},
 /* US6: how to pay (general, also for visitors); stronger than the single word "pay" */
 paym:{intent:'paym',syn:['how can i pay','how to pay','how do i pay','payment methods','payment options','ways to pay','pay by card','pay online','bank transfer',
   'kak oplatit','sposoby oplaty',
   'как оплатить','как заплатить','способы оплаты','чем оплатить','оплатить картой','оплата картой','как внести оплату',
   'қалай төлеуге болады','қалай төлеймін','төлем тәсілдері','төлеу жолдары','картамен төлеу']},
 reg:{intent:'reg',kb:'reg',syn:['registration','register','registering','enroll','enrol','enrollment','course registration','sign up for courses','sign up for classes',
   'prerequisite','prereq','hold','registraciya',
   'регистрация','регистрац','зарегистр','рега','регаться','записаться на курсы','запись на курсы','записаться на предметы','выбор курсов','выбрать курсы',
   'пререквизит','блокировк','тіркел','тіркеу','курсқа жазылу','пәнге жазылу','=пән','пәнге','пәндер','курс']},
 /* US22 teachers: before adv, so "консультация когда" and "meeting with my teacher" come here; "консультация" alone stays with the advisor.
   "prof", "dr" and "lecturer" are exact ("profile" is not a teacher, "lecture hall" is a room) */
 teacher:{intent:'teacher',syn:['teacher','teachers','my teacher','professor','=prof','=lecturer','instructor','office hours','consultation hours','teacher email','teacher contact','=dr','who teaches',
   'prepod','prepodavatel','okytushy','oqytushy','okytushym','oqytushym','mugalim','ustaz','konsultaciya kogda','pochta prepoda',
   'преподавател','препод','преподша','учител','почта преподавателя','почта препода','часы консультаций','консультация когда','кабинет препода','кабинет преподавателя','кто ведет',
   'оқытушы','оқытушым','мұғалім','ұстаз','консультация қашан','консультация уақыты','кеңес беру уақыты','оқытушының поштасы','оқытушының кабинеті','кім жүргізеді']},
 adv:{intent:'adv',syn:['advisor','adviser','advising','appointment','advisor meeting','meeting with advisor','book advisor','edvaizer',
   'meeting','эдвайзер','адвайзер','эдвизор','эдвайзор','советник','куратор','записаться к эдвайзеру','встреча с эдвайзером','консультац','встреч',
   'кеңесші','кеңесшіге жазылу','кездесу']},
 /* US19 library: listed after adv, so "book a meeting" stays with the advisor; "book" is exact only ("look" is not a typo of it); "my books" / "return books" (longer phrases) go to loans */
 loans:{intent:'loans',syn:['my books','my loans','my library books','return books','return my books','books due','when return books','renew a book','borrowed books','books i borrowed',
   'kitaptarym','moi knigi',
   'мои книги','мои займы','сдавать книги','сдать книги','вернуть книги','вернуть книгу','когда сдавать','срок сдачи книг','взятые книги','продлить книгу',
   'менің кітаптарым','кітаптарым','кітапты қайтару','кітаптарды қайтару','кітап қайтару','қашан қайтару','алған кітаптарым']},
 lib:{intent:'lib',syn:['library','=book','=books','available','availability','borrow','=author','=authors','textbook','catalog','kitap','kniga','knigi','biblioteka',
   'библиотек','книг','учебник','=автор','=автора','каталог','доступн','в наличии','кітап','кітапхана','оқулық','авторы']},
 /* taking an exam later, moving it or retaking it: before exams, so "can I take the exam later" gets the rules, not the schedule */
 examre:{intent:'examre',syn:['retake','=resit','retake an exam','retake the exam','postpone exam','postpone my exam','reschedule exam','reschedule my exam','take the exam later',
   'take an exam later','exam later','missed exam','missed my exam','miss the exam','make up exam','makeup exam','move my exam','move the exam',
   '=peresdacha','=peresdat','keiin tapsyru','kaita tapsyru',
   '=пересдать','=пересдача','=пересдачу','=пересдачи','=досдать','=досдачу','перенести экзамен','перенос экзамена','сдать экзамен позже','сдать позже','экзамен позже','пропустил экзамен','пропустила экзамен',
   'емтиханды кейін тапсыру','кейін тапсыру','кейінірек тапсыру','қайта тапсыру','емтиханды қайта тапсыру','емтиханды ауыстыру','емтиханды кейінге қалдыру','кейінге қалдыру',
   'емтиханнан қалдым','емтиханға келмедім']},
 /* US9 exams: before the schedule, so "exam schedule" is about exams */
 exams:{intent:'exams',syn:['=exam','=exams','final exam','my exams','exam schedule','exam date','when is my exam','midterm','=finals',
   'ekzamen','emtihan',
   'экзамен','экзамены','мои экзамены','расписание экзаменов','когда экзамен','сессия','=сессии',
   'емтихан','емтихандар','емтихан кестесі','емтихан қашан','менің емтихандарым']},
 sched:{intent:'sched',kb:'sched',syn:['schedule','timetable','class schedule','my classes','classes today','=what classes do i have','classes tomorrow','where is my class','my next class','raspisanie',
   'какие пары','пары завтра','где у меня пара','следующая пара','ertengi sabaktarym',
   'ертеңгі сабақтарым','менің сабақтарым','бүгінгі сабақтар','келесі сабақ',
   'расписание','расписан','расписание пар','пары','когда пары','занятия','кесте','сабақ кестесі','сабақ']},
 /* US21 campus events and clubs: after sched, so "пары в пятницу" stays the schedule; before rooms, so "in which room does the club meet" is a club question.
   Event and club names ("hackathon", "programming club") are matched from the knowledge base entries in app.js */
 events:{intent:'events',syn:['event','events','campus events','upcoming events','whats on','what is happening','happening on campus','activities','=fair','festival','concert','workshop','meetup',
   'sobytiya','sobytie','meropriyatiya','meropriyatie','ivent','ivents','sharalar','is shara',
   'событи','мероприяти','ивент','афиша','движ','тусовк','фестивал','концерт','воркшоп',
   'іс шара','іс шаралар','шаралар','кампуста не болады']},
 clubs:{intent:'clubs',syn:['club','clubs','student club','student clubs','society','kruzhok','klub','klubtar','uiirme','uyirme','uiirmesi',
   'клуб','кружок','кружк','секци','студенческий клуб','үйірме','клубтар','студенттік клуб']},
 /* US20 housing: after wifi, so "wifi в общаге" stays Wi-Fi; before rooms and tkstatus, so "in my room" and "статус заявки по ремонту" come here.
   Risky short words are exact ("=light" is not a typo of "right", "=dorm" not of "form", "=свет" not of "совет") */
 hstatus:{intent:'hstatus',syn:['status of my repair request','repair request status','status of my housing request','housing request status','repair status','status of my dorm request',
   'status remonta',
   'статус заявки по ремонту','статус заявки на ремонт','статус ремонта','что с ремонтом','статус заявки в общежитие','статус заявки в общагу',
   'жөндеу мәртебесі','жөндеу өтінімінің мәртебесі','жөндеу өтінімі қайда','жатақхана өтінімінің мәртебесі']},
 housing:{intent:'housing',kb:'housing',syn:['=dorm','=dorms','dormitory','dorm room','residence hall','hostel','housing request','repair request','dorm request','in my room',
   '=light','=lights','light bulb','=lamp','=tap','faucet','=leak','leaking','broken','=repair','=repairs','=heating','radiator','=socket','room change','change my room','move to another room','roommate',
   'zhatakhana','obshaga','obshchezhitie','obshezhitie','remont',
   'общежити','общаг','=свет','=света','лампочк','=кран','=крана','течет','протекает','сломал','сломан','ремонт','почин','отоплени','батаре','розетк','переселени',
   'сменить комнату','поменять комнату','в комнате','в моей комнате','заявка на ремонт','заявку на ремонт',
   'жатақхана','=жарық','жарығы','=шам','сынды','сынған','бұзылды','жөндеу','ағып жатыр','бөлмемде','бөлме ауыстыру','басқа бөлмеге']},
 rooms:{intent:'rooms',syn:['room','classroom','lecture hall','auditorium','building',
   'кабинет','аудитори','корпус','=ауд','бөлме','дәрісхана']},
 tkstatus:{intent:'tkstatus',syn:['status of my ticket','ticket status','where is my ticket','check my ticket','my tickets','what happened to my ticket',
   'статус заявки','статус моей заявки','где моя заявка','мои заявки','что с заявкой','что с моей заявкой','статус тикета','где мой тикет',
   'өтінім мәртебесі','өтінімнің мәртебесі','өтінімім қайда','менің өтінімім','менің өтінімдерім']},
 remoff:{intent:'remoff',syn:['stop reminders','stop sending reminders','turn off reminders','disable reminders','no more reminders',
   'отключи напоминания','отключить напоминания','выключи напоминания','не присылай напоминания','не напоминай','хватит напоминать',
   'ескертулерді өшіру','ескертуді өшір','ескерту жібермеңіз']},
 remon:{intent:'remon',syn:['turn on reminders','enable reminders','start reminders','включи напоминания','включить напоминания','ескертулерді қосу','ескертуді қос']},
 ticket:{intent:'ticket',syn:['ticket','create ticket','open a ticket','submit a request','request','complaint',
   'тикет','заявка','заявк','создать заявку','подать заявку','оставить заявку','жалоба','өтінім','өтініш','өтінім ашу']},
 human:{intent:'human',syn:['human','operator','staff member','real person','live agent','talk to staff','talk to a person','speak to someone',
   'оператор','человек','живой человек','сотрудник','позовите оператора','связаться с сотрудником','поговорить с человеком',
   'адам','адаммен','қызметкер','оператормен сөйлесу','~staff','~person','~agent','~live']},
 hours:{kb:'hours',syn:['hours','opening hours','working hours','when open','open hours',
   'часы работы','график работы','во сколько открывается','до скольки работает','режим работы',
   'жұмыс уақыты','қашан ашылады','жұмыс кестесі','~open','~office','~часы','~работает','~офис','~кеңсе']},
 offices:{kb:'offices',syn:['which office','what office','who to contact','who should i contact','contact','department',
   'в какой отдел','какой отдел','к кому обратиться','куда обращаться','куда обратиться','отдел',
   'who can help','who should i ask','who can','who should','к кому','қай бөлім','кімге хабарласу','кімге хабарлас','кімге жүгіну','бөлім']},
 /* US24 accessibility: how to make the text bigger, high contrast, voice input, screen reader */
 a11y:{intent:'a11y',syn:['large text','bigger text','font size','increase font','make text bigger','high contrast','accessibility','screen reader','voice input','speak instead of typing','dictate',
   'krupnyi shrift','golosovoi vvod',
   'крупный шрифт','крупный текст','увеличить шрифт','размер шрифта','большой текст','высокий контраст','контрастн','голосовой ввод','голосом','диктовать','экранный диктор','доступность','плохо вижу',
   'үлкен мәтін','қаріпті үлкейту','қаріп өлшемі','жоғары контраст','дауыспен енгізу','дауыспен','қолжетімділік','нашар көремін']},
 /* US27 study room booking: no intent of their own, app.js (rbRoute) decides; "where is the study room" stays a campus question.
   Phrases need a booking verb or the group ("room for 4 people", "4 адамға бөлме"), so "book an advisor meeting" and "Where are the study rooms?" keep their topics */
 mybook:{syn:['my bookings','my booking','my reservations','my room booking','cancel my booking','cancel my reservation',
   'moi broni','menin bronym',
   'мои брони','моя бронь','мои бронирования','отменить бронь','отмени бронь','отменить бронирование',
   'менің броньдарым','броньдарым','брондарым','менің брондарым','броньды болдырмау','брондауды болдырмау']},
 roombook:{syn:['book a room','book a study room','reserve a room','room booking','book a table in the library','study room booking','group study room','room for people','place for group work','quiet place to study',
   'zabronirovat komnatu','bolme brondau',
   'заброн комнат','заброн аудитори','заброн место','брон комнат','бронирование комнат','комнат на человек','комнат для учеб','комнат для групп','место в библиотеке','тихое место',
   'бөлме брондау','бөлмені брондау','бөлме брондағым','адамға бөлме','оқу бөлмесін брондау','топпен оқу','кітапханадан орын']},
 /* US28 personal data: wins over the history topic when it is as strong ("delete my history", "удали мою историю"); the bot only opens My data */
 mydata:{syn:['=my data','=my personal data','=delete my data','=delete my history','=delete my conversations','=what data do you store','=what do you know about me','=personal data','=privacy','=data protection',
   'moi dannye','udali moyu istoriyu','menin derekterim',
   'мои данные','мои персональные данные','удали мою историю','удалить историю','удалить мою историю','удали мои данные','удалить мои данные','какие данные','данные обо мне','персональные данные','конфиденциальност',
   'менің деректерім','деректерімді жою','тарихты жою','тарихымды жою','жеке деректер','мен туралы деректер','қандай деректер']},
 /* US25 Lost & Found: near the end, so a tie with an older topic keeps that topic ("поменял пароль" is not "потерял").
   app.js (lfRoute) decides between a lost item, a found item, the status of a request and the desk itself; "lost my password" stays IT.
   No intent of their own: only lfRoute answers them. English words are exact ("=lost" is not a typo of "list", "=found" not of "round"), "=нашли" not of "нашла" */
 lfstatus:{syn:['=lost item status','=status of my lost item','=lost and found status','=status of my lost item request','=was my item found','=has my item been found','=did anyone find my',
   'status poteri','nashli moi',
   'статус потерянной вещи','статус заявки о потере','нашли мою вещь','=нашли','нашлась ли','нашёлся ли','была ли найдена','найдена ли',
   'жоғалған зат мәртебесі','жоғалған зат өтінімінің мәртебесі','затым табылды ма','табылды ма','табылмады ма']},
 lostfound:{syn:['=lost','=i lost','=lost item','=lost things','=lost property','=lost and found','=lost something','=found','=i found','=found item','=found something','=lostandfound',
   'poteryal','poteryala','nashel','nashla','zhogalttym','zhogaltyp aldym','taptym',
   'потерял','потеряла','потерялся','потерялась','потерянные вещи','потерянная вещь','бюро находок','стол находок','=находки','найденные вещи','=нашел','=нашла','=нашёл','подобрал',
   'жоғалттым','жоғалтып алдым','жоғалып кетті','жоғалған зат','жоғалған заттар','табылған зат','табылған заттар','таптым','тауып алдым']},
 /* US23 history: last in the list; app.js lets a phrase of two words or more win ("what did I ask about add/drop").
   "history" and "история" are exact, so "History of Kazakhstan" and "оценка по истории" stay with their topics */
 history:{intent:'history',syn:['=history','my history','show my history','chat history','conversation history','previous conversations','past conversations','my previous questions','what did i ask','what i asked','old chats',
   'istoriya perepiski','moi proshlye voprosy','menin suraktarym',
   '=история','история переписки','история чата','история разговоров','мои прошлые вопросы','прошлые вопросы','прошлые разговоры','что я спрашивал','что я спрашивала','мои вопросы','мои чаты',
   'менің сұрақтарым','сұрақтарым','чат тарихы','сөйлесу тарихы','хат алмасу тарихы','бұрынғы сұрақтарым','мен не сұрадым','не сұрадым','бұрынғы сұрақтар']},
 greet:{intent:'greet',syn:['hi','hello','hey','good morning','привет','здравствуйте','здравствуй','здравств','добрый день','салам','сәлем','салем','сәлеметсіз','қайырлы күн']}
};
/* flat phrase index, built once */
const NLU_PHRASES=[];
Object.entries(TOPICS).forEach(([topic,o])=>o.syn.forEach(p=>{
  const weak=p[0]==='~',exact=weak||p[0]==='=',words=nluToks(exact?p.slice(1):p);if(words.length)NLU_PHRASES.push({topic,words,exact,weak})}));

/* ---------- typo tolerance ---------- */
function lev(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  let prev=Array.from({length:b.length+1},(_,j)=>j);
  for(let i=1;i<=a.length;i++){const cur=[i];let low=i;
    for(let j=1;j<=b.length;j++){cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));if(cur[j]<low)low=cur[j]}
    if(low>max)return max+1;prev=cur}
  return prev[b.length]}
/* cost of reading token t as dictionary word w: 0 same, 0.5 same stem with another ending, 1–2 typos, Infinity no match.
   1 typo is allowed for words of 4–6 letters, 2 for longer ones; filler words and short words must match exactly. */
function wcost(t,w,exact){
  if(t===w)return 0;
  if(exact||NSTOP.has(t)||NSTOP.has(w))return Infinity;
  if(w.length>=4&&t.startsWith(w))return .5;
  if(t.length>=5&&w.startsWith(t))return .5;
  const max=t.length>=7?2:t.length>=4?1:0;if(!max)return Infinity;
  const d=lev(t,w,max);return d<=max?d:Infinity}

/* ---------- analysis of one text ---------- */
const nluCache=new Map();
/* -> {toks, tags: Map topic -> weight, weak: the same for weak words, words: content tokens not explained by a topic} */
function nluAnalyze(text){
  if(nluCache.has(text))return nluCache.get(text);
  const toks=nluToks(text),matches=[];
  const weak=new Map();
  for(const p of NLU_PHRASES){
    if(p.weak){if(toks.includes(p.words[0]))weak.set(p.topic,1);continue}
    const used=[],costs=[];let ok=true;
    for(const w of p.words){let best=Infinity,bi=-1;
      toks.forEach((t,i)=>{if(used.includes(i))return;const c=wcost(t,w,p.exact);if(c<best){best=c;bi=i}});
      if(bi<0){ok=false;break}used.push(bi);costs.push(best)}
    if(ok)matches.push({topic:p.topic,len:p.words.length,used,costs,total:costs.reduce((a,c)=>a+c,0)})}
  matches.sort((a,b)=>a.total-b.total);   /* on a tie for a token, the phrase with fewer typos keeps it */
  /* each token belongs to the topic that explains it best: lowest cost, then the longer phrase */
  const owner=toks.map(()=>null);
  matches.forEach(m=>m.used.forEach((i,k)=>{const o=owner[i],c=m.costs[k];
    if(!o||c<o.c||(c===o.c&&m.len>o.len))owner[i]={topic:m.topic,c,len:m.len}}));
  const tags=new Map();
  matches.forEach(m=>{if(m.used.every(i=>owner[i].topic===m.topic))tags.set(m.topic,Math.max(tags.get(m.topic)||0,m.len))});
  const words=toks.filter((t,i)=>!owner[i]&&!NSTOP.has(t)&&t.length>=3&&!/^\d+$/.test(t));
  const r={toks,tags,weak,words};nluCache.set(text,r);if(nluCache.size>2000)nluCache.clear();return r}
/* strongest topic of a question; ties go to the topic listed first in TOPICS */
function nluTopic(a){let best=null,bw=0;for(const t of Object.keys(TOPICS)){const w=a.tags.get(t)||0;if(w>bw){bw=w;best=t}}
  return best||[...a.weak.keys()][0]||null}

/* ---------- language of the question ---------- */
/* Kazakh written without its special letters ("мен грантпын ба"): common words, stems and the endings -пын / -мын / -бын, weighed against common Russian words */
const KK_WORDS=new Set('мен сен ба бе ма ме па пе керек калай кайда кашан канша жок рахмет салем сабак туралы жане кандай маган менин сиз сизге'.split(' '));
const KK_STEMS=['тиркел','купиясоз','кенесши','отиним','кесте','анык','толем','грантпын','багалар','босат','калдыр'];
const RU_WORDS=new Set('я мне меня как где что когда хочу это на не почему какой какая можно нужно надо у в и'.split(' '));
/* Kazakh typed in Latin letters ("kitap bar ma"): at least one clearly Kazakh word and two Kazakh words in all; "bar", "ma", "me" alone are English too */
const KK_LAT=new Set(('kitap kitaptarym kitapty kitaptar kerek kaida qaida kashan qashan kansha qansha menin sabak bagalarym bagalar kandai qandai zhatakhana zhataqhana zhatakhanada zhataqhanada syndy bolme bolmemde rakhmet salem bar ma me ba be '+
  'kitaphana kitaphanada asxana ashana asxanada ashanada zhogalttym zhogaltyp taptym tabyldy osy aptadagy aptada sharalar oqytushy okytushy oqytushym okytushym oqytushynyn okytushynyn poshtasy uiirme uiirmesi uyirme uyirmesi bagdarlamalau zhumada').split(' '));
const KK_LAT_WEAK=new Set(['bar','ma','me','ba','be']);
function isKazakh(t){
  if(/[әғқңөұүһі]/i.test(t))return true;
  if(!/[а-яё]/i.test(t)){const w=nluToks(t).filter(x=>KK_LAT.has(x));return w.length>=2&&w.some(x=>!KK_LAT_WEAK.has(x))}
  let kk=0,ru=0;
  nluToks(t).forEach(w=>{if(RU_WORDS.has(w))ru++;else if(KK_WORDS.has(w)||KK_STEMS.some(x=>w.startsWith(x))||(w.length>=6&&/(пын|мын|бын)$/.test(w)))kk++});
  return kk>ru}

/* ---------- knowledge base scoring ---------- */
/* similarity of a question to every question variant of the published entries (all languages).
   Shared topics weigh 3; content words weigh by rarity (idf), so rare words count more. Returns [{e,s,v}] best first. */
const NLU_TW=3;
function kbRank(q,entries){
  const vs=[];
  entries.forEach(e=>{const d=kbData(e);LANGS.forEach(l=>(d.q[l]||[]).forEach(v=>vs.push({e,v,a:nluAnalyze(v)})))});
  if(!vs.length)return[];
  const df=new Map();vs.forEach(x=>new Set(x.a.words).forEach(w=>df.set(w,(df.get(w)||0)+1)));
  const vocab=[...df.keys()],idf=w=>Math.log(1+vs.length/(df.get(w)||1));
  const near=(w,list)=>list.some(x=>wcost(w,x)<=2||wcost(x,w)<=2);
  /* question words unknown to the knowledge base are ignored instead of lowering the score */
  const qw=q.words.map(w=>{const k=vocab.find(x=>wcost(w,x)<=2||wcost(x,w)<=2);return k?{w,i:idf(k)}:null}).filter(Boolean);
  const qAll=q.toks.filter(t=>!NSTOP.has(t));
  const best=new Map();
  vs.forEach(({e,v,a})=>{
    let mV=0,tV=0,mQ=0,tQ=0;
    a.tags.forEach((_,t)=>{tV+=NLU_TW;if(q.tags.has(t))mV+=NLU_TW});
    a.words.forEach(w=>{const i=idf(w);tV+=i;if(near(w,qAll))mV+=i});
    q.tags.forEach((_,t)=>{tQ+=NLU_TW;if(a.tags.has(t))mQ+=NLU_TW});
    const vAll=a.toks.filter(t=>!NSTOP.has(t));
    qw.forEach(({w,i})=>{tQ+=i;if(near(w,vAll))mQ+=i});
    const s=tV&&tQ&&(mV||mQ)?.6*mV/tV+.4*mQ/tQ:0;
    const b=best.get(e);if(!b||s>b.s)best.set(e,{e,s,v})});
  return[...best.values()].filter(x=>x.s>0).sort((a,b)=>b.s-a.s)}
const NLU_HIGH=.6,NLU_MED=.35;

/* ---------- "whom do I contact" questions ----------
   "Кому написать, если преподаватель не ставит оценку?" asks whom to contact about a problem, not to see the grades. A who / where-to word
   (кому, куда, к кому, who, whom, where do I go, кімге, қайда) together with a problem ("не ставит", "ошибка", "missing", "wrong", "қойылмаған")
   or a contact verb ("написать", "обратиться", "contact", "хабарласу", "жүгіну") wins over the topic keyword; app.js answers with contacts and steps */
const WHO_Q=/(^|[^\p{L}])(кому|куда|к кому|у кого|who|whom|кімге|кімнен|қайда|қай жерге)([^\p{L}]|$)|where (do|should|can) i (go|write|turn|complain|ask)/iu;
const WHO_PROB=/не стави|не выстав|не постав|не отмети|отметили|не засчита|ошиб|неправильн|неверн|не согла|оспор|missing|wrong|incorrect|mistake|error|disagree|not (posted|given|showing|shown|correct)|hasn'?t|didn'?t|isn'?t|қойылмаған|қоймады|қойылмады|қате|келіспей|дұрыс емес|белгіленбе/i;
const WHO_ASK=/написать|обратиться|обращаться|пожаловаться|жаловаться|contact|write to|complain|turn to|жазу|жазамын|хабарлас|жүгін|шағымдан/i;
const nluWhoTo=t=>WHO_Q.test(t)&&(WHO_PROB.test(t)||WHO_ASK.test(t));
