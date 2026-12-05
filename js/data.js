/* ============================================================
   영어 문법 학습지 — 문제 생성기 & 학습지 정의
   모든 문항은 시드(seed)로 결정되므로 같은 학습지는 늘 같은 문제가 나오고,
   쌍둥이/다시풀기/약점 클리닉은 새 시드로 같은 규칙의 다른 문제를 만든다.
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------- 작은 유틸 ---------- */
  function mk(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  function shuf(r, a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = b[i]; b[i] = b[j]; b[j] = t;
    }
    return b;
  }
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  /* ---------- 어휘 ---------- */
  const KIDS = [
    { n: 'Tom', e: '👦', g: 'm', ko: '톰' },
    { n: 'Mina', e: '👧', g: 'f', ko: '미나' },
    { n: 'Amy', e: '🧒', g: 'f', ko: '에이미' },
    { n: 'Ben', e: '👦🏻', g: 'm', ko: '벤' },
    { n: 'Jinu', e: '🧑', g: 'm', ko: '지누' },
    { n: 'Sujin', e: '👩', g: 'f', ko: '수진' },
    { n: 'Dad', e: '👨', g: 'm', ko: '아빠' },
    { n: 'Mom', e: '👩‍🦰', g: 'f', ko: '엄마' },
    { n: 'Ella', e: '👧🏻', g: 'f', ko: '엘라' },
    { n: 'Sam', e: '👦🏽', g: 'm', ko: '샘' },
    { n: 'Yuna', e: '👧🏽', g: 'f', ko: '유나' },
    { n: 'Minho', e: '👦🏼', g: 'm', ko: '민호' },
    { n: 'Jisoo', e: '👩🏻', g: 'f', ko: '지수' },
    { n: 'Nara', e: '🧒🏽', g: 'f', ko: '나라' },
    { n: 'Leo', e: '👦🏾', g: 'm', ko: '레오' },
    { n: 'Hana', e: '👧🏼', g: 'f', ko: '하나' },
    { n: 'Doyun', e: '🧑🏻', g: 'm', ko: '도윤' },
    { n: 'Sora', e: '👩🏽', g: 'f', ko: '소라' },
    { n: 'Kevin', e: '👦🏿', g: 'm', ko: '케빈' },
    { n: 'Anna', e: '👧🏾', g: 'f', ko: '안나' },
    { n: 'Chris', e: '🧑🏽', g: 'm', ko: '크리스' },
    { n: 'Bomi', e: '👩🏼', g: 'f', ko: '보미' },
    { n: 'Jun', e: '👦🏻', g: 'm', ko: '준' },
    { n: 'Lily', e: '👧', g: 'f', ko: '릴리' }
  ];
  const BOYS = KIDS.filter(k => k.g === 'm');
  const GIRLS = KIDS.filter(k => k.g === 'f');
  const HeShe = k => (k.g === 'm' ? 'He' : 'She');
  const heShe = k => (k.g === 'm' ? 'he' : 'she');

  const VB = [
    { b: 'play', s: 'plays', ing: 'playing', past: 'played', objs: ['soccer', 'tennis', 'baseball', 'the piano', 'the guitar', 'with friends'] },
    { b: 'read', s: 'reads', ing: 'reading', past: 'read', objs: ['books', 'comics', 'a story', 'the news', 'a letter'] },
    { b: 'eat', s: 'eats', ing: 'eating', past: 'ate', objs: ['apples', 'rice', 'bread', 'breakfast', 'noodles'] },
    { b: 'go', s: 'goes', ing: 'going', past: 'went', objs: ['to school', 'to the park', 'to the zoo', 'to the library', 'home'] },
    { b: 'watch', s: 'watches', ing: 'watching', past: 'watched', objs: ['TV', 'movies', 'a game', 'videos'] },
    { b: 'study', s: 'studies', ing: 'studying', past: 'studied', objs: ['English', 'math', 'science', 'Korean'] },
    { b: 'clean', s: 'cleans', ing: 'cleaning', past: 'cleaned', objs: ['the room', 'the desk', 'the window', 'the floor'] },
    { b: 'make', s: 'makes', ing: 'making', past: 'made', objs: ['a cake', 'a snowman', 'a card', 'dinner'] },
    { b: 'drink', s: 'drinks', ing: 'drinking', past: 'drank', objs: ['milk', 'water', 'juice', 'tea'] },
    { b: 'draw', s: 'draws', ing: 'drawing', past: 'drew', objs: ['pictures', 'a cat', 'a house', 'a robot'] },
    { b: 'fix', s: 'fixes', ing: 'fixing', past: 'fixed', objs: ['bikes', 'the robot', 'the toy', 'the chair'] },
    { b: 'carry', s: 'carries', ing: 'carrying', past: 'carried', objs: ['a bag', 'the box', 'the books'] },
    { b: 'cook', s: 'cooks', ing: 'cooking', past: 'cooked', objs: ['dinner', 'pasta', 'rice', 'soup'] },
    { b: 'sing', s: 'sings', ing: 'singing', past: 'sang', objs: ['songs', 'a song', 'happy songs'] },
    { b: 'jump', s: 'jumps', ing: 'jumping', past: 'jumped', objs: ['high', 'over the rope', 'on the bed'] },
    { b: 'kick', s: 'kicks', ing: 'kicking', past: 'kicked', objs: ['the ball', 'a goal', 'the door'] },
    { b: 'wash', s: 'washes', ing: 'washing', past: 'washed', objs: ['the dishes', 'the dog', 'the car'] },
    { b: 'help', s: 'helps', ing: 'helping', past: 'helped', objs: ['Mom', 'the teacher', 'the friends', 'Dad'] },
    { b: 'open', s: 'opens', ing: 'opening', past: 'opened', objs: ['the window', 'the box', 'the door'] },
    { b: 'walk', s: 'walks', ing: 'walking', past: 'walked', objs: ['to school', 'the dog', 'in the park'] },
    { b: 'talk', s: 'talks', ing: 'talking', past: 'talked', objs: ['to me', 'with friends', 'on the phone'] },
    { b: 'swim', s: 'swims', ing: 'swimming', past: 'swam', objs: ['in the pool', 'very fast', 'with Dad'] },
    { b: 'run', s: 'runs', ing: 'running', past: 'ran', objs: ['to school', 'very fast', 'in the park'] },
    { b: 'write', s: 'writes', ing: 'writing', past: 'wrote', objs: ['a letter', 'the name', 'a story', 'an email'] },
    { b: 'sleep', s: 'sleeps', ing: 'sleeping', past: 'slept', objs: ['well', 'in the room', 'on the sofa'] },
    { b: 'teach', s: 'teaches', ing: 'teaching', past: 'taught', objs: ['English', 'math', 'us'] }
  ];
  const ING_VB = VB;

  const NOUNS = [
    { n: 'apple', e: '🍎', ko: '사과', pl: 'apples' },
    { n: 'egg', e: '🥚', ko: '달걀', pl: 'eggs' },
    { n: 'book', e: '📕', ko: '책', pl: 'books' },
    { n: 'banana', e: '🍌', ko: '바나나', pl: 'bananas' },
    { n: 'orange', e: '🍊', ko: '오렌지', pl: 'oranges' },
    { n: 'cat', e: '🐱', ko: '고양이', pl: 'cats' },
    { n: 'dog', e: '🐶', ko: '강아지', pl: 'dogs' },
    { n: 'umbrella', e: '☂️', ko: '우산', pl: 'umbrellas' },
    { n: 'ant', e: '🐜', ko: '개미', pl: 'ants' },
    { n: 'pencil', e: '✏️', ko: '연필', pl: 'pencils' },
    { n: 'igloo', e: '🛖', ko: '얼음집', pl: 'igloos' },
    { n: 'elephant', e: '🐘', ko: '코끼리', pl: 'elephants' },
    { n: 'insect', e: '🐛', ko: '곤충', pl: 'insects' },
    { n: 'ostrich', e: '🦤', ko: '타조', pl: 'ostriches' },
    { n: 'apron', e: '🥼', ko: '앞치마', pl: 'aprons' },
    { n: 'ball', e: '⚽', ko: '공', pl: 'balls' },
    { n: 'bag', e: '🎒', ko: '가방', pl: 'bags' },
    { n: 'cup', e: '🥛', ko: '컵', pl: 'cups' },
    { n: 'desk', e: '🪑', ko: '책상', pl: 'desks' },
    { n: 'hat', e: '🧢', ko: '모자', pl: 'hats' },
    { n: 'kite', e: '🪁', ko: '연', pl: 'kites' },
    { n: 'robot', e: '🤖', ko: '로봇', pl: 'robots' },
    { n: 'sticker', e: '⭐', ko: '스티커', pl: 'stickers' },
    { n: 'toy', e: '🧸', ko: '장난감', pl: 'toys' }
  ];
  const isVowel = w => /^[aeiou]/i.test(w);

  const IRREG = [
    { b: 'go', p: 'went', pp: 'gone', o: 'to school' },
    { b: 'eat', p: 'ate', pp: 'eaten', o: 'an apple' },
    { b: 'see', p: 'saw', pp: 'seen', o: 'a movie' },
    { b: 'make', p: 'made', pp: 'made', o: 'a cake' },
    { b: 'take', p: 'took', pp: 'taken', o: 'a bus' },
    { b: 'buy', p: 'bought', pp: 'bought', o: 'a book' },
    { b: 'write', p: 'wrote', pp: 'written', o: 'a letter' },
    { b: 'run', p: 'ran', pp: 'run', o: 'to the park' },
    { b: 'swim', p: 'swam', pp: 'swum', o: 'in the pool' },
    { b: 'sing', p: 'sang', pp: 'sung', o: 'a song' },
    { b: 'drink', p: 'drank', pp: 'drunk', o: 'some milk' },
    { b: 'come', p: 'came', pp: 'come', o: 'home early' },
    { b: 'get', p: 'got', pp: 'gotten', o: 'a gift' },
    { b: 'sleep', p: 'slept', pp: 'slept', o: 'well' },
    { b: 'teach', p: 'taught', pp: 'taught', o: 'us English' },
    { b: 'fly', p: 'flew', pp: 'flown', o: 'to Busan' },
    { b: 'ride', p: 'rode', pp: 'ridden', o: 'a bike' },
    { b: 'speak', p: 'spoke', pp: 'spoken', o: 'English' },
    { b: 'meet', p: 'met', pp: 'met', o: 'my friend' },
    { b: 'find', p: 'found', pp: 'found', o: 'a key' },
    { b: 'lose', p: 'lost', pp: 'lost', o: 'my pencil' },
    { b: 'throw', p: 'threw', pp: 'thrown', o: 'a ball' },
    { b: 'catch', p: 'caught', pp: 'caught', o: 'the ball' },
    { b: 'stand', p: 'stood', pp: 'stood', o: 'in line' },
    { b: 'give', p: 'gave', pp: 'given', o: 'a gift to Mom' },
    { b: 'know', p: 'knew', pp: 'known', o: 'the answer' },
    { b: 'begin', p: 'began', pp: 'begun', o: 'the game' },
    { b: 'break', p: 'broke', pp: 'broken', o: 'the cup' },
    { b: 'choose', p: 'chose', pp: 'chosen', o: 'a book' },
    { b: 'drive', p: 'drove', pp: 'driven', o: 'a car' },
    { b: 'fall', p: 'fell', pp: 'fallen', o: 'down on the ice' },
    { b: 'forget', p: 'forgot', pp: 'forgotten', o: 'my homework' },
    { b: 'hear', p: 'heard', pp: 'heard', o: 'a funny song' },
    { b: 'leave', p: 'left', pp: 'left', o: 'the house' },
    { b: 'say', p: 'said', pp: 'said', o: 'hello to her' },
    { b: 'sell', p: 'sold', pp: 'sold', o: 'a toy' },
    { b: 'send', p: 'sent', pp: 'sent', o: 'a letter' },
    { b: 'sit', p: 'sat', pp: 'sat', o: 'on the chair' },
    { b: 'tell', p: 'told', pp: 'told', o: 'a story' },
    { b: 'think', p: 'thought', pp: 'thought', o: 'about it' },
    { b: 'wear', p: 'wore', pp: 'worn', o: 'a yellow hat' },
    { b: 'win', p: 'won', pp: 'won', o: 'the game' },
    { b: 'bring', p: 'brought', pp: 'brought', o: 'my bag' },
    { b: 'build', p: 'built', pp: 'built', o: 'a sand castle' }
  ];

  /* 규칙 동사 (-ed / -ied) — 과거형 확장용 */
  const REG_VB = [
    { b: 'play', o: ['soccer', 'the piano', 'baseball', 'with my friends'] },
    { b: 'watch', o: ['TV', 'a movie', 'a baseball game', 'videos'] },
    { b: 'clean', o: ['my room', 'the desk', 'the window', 'the floor'] },
    { b: 'cook', o: ['dinner', 'pasta', 'rice', 'soup'] },
    { b: 'jump', o: ['high', 'on the bed', 'over the rope'] },
    { b: 'kick', o: ['the ball', 'a goal'] },
    { b: 'wash', o: ['the dishes', 'the dog', 'the car'] },
    { b: 'help', o: ['Mom', 'Dad', 'the teacher'] },
    { b: 'open', o: ['the window', 'the door', 'the box'] },
    { b: 'walk', o: ['to school', 'the dog', 'in the park'] },
    { b: 'talk', o: ['to my friend', 'on the phone'] },
    { b: 'study', o: ['English', 'math', 'science', 'Korean'] },
    { b: 'carry', o: ['a bag', 'the box', 'my books'] },
    { b: 'visit', o: ['grandma', 'the zoo', 'my friend'] },
    { b: 'paint', o: ['a picture', 'the wall', 'a flower'] },
    { b: 'climb', o: ['the tree', 'the hill', 'a ladder'] },
    { b: 'listen', o: ['to music', 'to the story'] },
    { b: 'wait', o: ['for the bus', 'for my mom'] },
    { b: 'dance', o: ['well', 'with friends', 'on the stage'] },
    { b: 'smile', o: ['happily', 'at the baby'] },
    { b: 'brush', o: ['the shoes', 'the floor', 'the car'] },
    { b: 'call', o: ['my friend', 'grandma'] },
    { b: 'pray', o: ['before bed', 'at church'] },
    { b: 'enjoy', o: ['the party', 'the movie'] }
  ];
  function regPast(v) {
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ied';
    if (/e$/.test(v)) return v + 'd';
    return v + 'ed';
  }
  REG_VB.forEach(x => { x.p = regPast(x.b); });

  /* 오답 태그 (약점 카운터 단위) */
  const TAGS = {
    pronoun_basic: { ko: 'I · You · He · She', step: 0 },
    a_an_s: { ko: 'a / an · -s', step: 0 },
    am_is_are_basic: { ko: 'am · is · are', step: 0 },
    dem_basic: { ko: 'This · That · These · Those', step: 0 },
    possess_adj: { ko: 'my · your · his · her', step: 0 },
    adjective_basic: { ko: 'big · small · fast', step: 0 },
    prep_basic: { ko: 'in · on · under (위치)', step: 0 },
    be_negative: { ko: 'be동사 부정문', step: 1 },
    be_question: { ko: 'be동사 의문문', step: 1 },
    this_that: { ko: 'This · That · These · Those', step: 1 },
    pronoun_replace: { ko: '인칭대명사 바꾸기', step: 1 },
    verb_basic: { ko: '일반동사 기본형', step: 1 },
    imperative: { ko: "명령문 Let's · Don't", step: 1 },
    there_is: { ko: 'There is · There are', step: 1 },
    possess_pron: { ko: '소유대명사 mine · yours', step: 1 },
    do_does: { ko: 'do / does', step: 2 },
    is_are: { ko: 'is·are / do·does 구분', step: 2 },
    pronoun_answer: { ko: '질문 속 인물 → 대명사 답', step: 2 },
    does_base_verb: { ko: 'does 뒤 동사원형', step: 2 },
    present_prog: { ko: '현재진행형 be + ~ing', step: 2 },
    do_neg: { ko: "don't · doesn't 부정", step: 2 },
    frequency: { ko: '빈도부사 always · usually', step: 2 },
    prog_negq: { ko: '현재진행형 의문·부정', step: 2 },
    past_be: { ko: 'was / were', step: 3 },
    past_did: { ko: 'did + 동사원형', step: 3 },
    irregular_past: { ko: '불규칙 과거형', step: 3 },
    past_prog: { ko: '과거진행형', step: 3 },
    past_reg: { ko: '규칙 과거형 -ed', step: 3 },
    past_neg: { ko: "didn't 부정", step: 3 },
    future_will: { ko: 'will 미래', step: 4 },
    going_to: { ko: 'be going to', step: 4 },
    modal: { ko: '조동사 can · must · should', step: 4 },
    comparative: { ko: '비교급 · 최상급', step: 4 },
    can_modal: { ko: 'can (할 수 있어요)', step: 4 },
    may_modal: { ko: 'may (해도 돼요)', step: 4 },
    must_modal: { ko: 'must (꼭 해야 해요)', step: 4 },
    should_modal: { ko: 'should (하는 게 좋아요)', step: 4 },
    superlative: { ko: '최상급 the -est', step: 4 },
    preposition: { ko: '전치사 in · on · at · under', step: 5 },
    conjunction: { ko: '접속사 and · but · because', step: 5 },
    word_order: { ko: '문장 어순', step: 5 },
    qna: { ko: '질문 ↔ 대답', step: 5 },
    time_prep: { ko: 'at · on · in (시간)', step: 5 },
    wh_question: { ko: 'what · who · where', step: 5 },
    infinitive: { ko: 'to부정사', step: 5 },
    gerund: { ko: '동명사 -ing', step: 5 },
    present_perfect: { ko: 'have p.p. 현재완료', step: 5 },
    passive: { ko: '수동태 be p.p.', step: 5 },
    relative: { ko: '관계대명사 who · which', step: 5 }
  };

  /* ---------- 만들기 도우미 ---------- */
  const ASK = {
    mc: '빈칸에 알맞은 말을 골라 보세요.',
    ox: '문장이 맞으면 O, 틀리면 X를 눌러 보세요.',
    fix: '문법이 틀린 단어를 콕 집어 보세요.',
    order: '단어 블록을 순서대로 눌러 문장을 완성하세요.',
    match: '서로 짝이 되는 것끼리 이어 보세요.'
  };
  function mc(o) { return Object.assign({ kind: 'mc', ask: ASK.mc }, o); }
  function ox(sentence, answer, why, extra) { return Object.assign({ kind: 'ox', ask: ASK.ox, sentence, answer, why }, extra || {}); }
  function fix(words, answer, to, toChoices, why, extra) {
    return Object.assign({ kind: 'fix', ask: ASK.fix, words, answer, to, toChoices, why }, extra || {});
  }
  function order(parts, why, ask) {
    return { kind: 'order', ask: ask || ASK.order, tokens: parts.map(p => ({ t: p[0], c: p[1] || 'x' })), why };
  }
  function match(pairs, why, ask) {
    return { kind: 'match', ask: ask || ASK.match, pairs: pairs.map(p => ({ l: p.l, r: p.r })), why };
  }
  const W = (t, c) => ({ t, c: c || 'x' });

  /* 3인칭 단수 만들기 (-s / -es / -ies) */
  function p3(v) {
    if (/(s|sh|ch|x|z|o)$/.test(v)) return v + 'es';
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
    return v + 's';
  }
  /* 주어에 어울리는 be동사 보어 */
  function beRest(r, s) {
    if (s === 'It') return pick(r, ['happy', 'a cat', 'a book', 'very cold', 'on the desk', 'in the box']);
    if (s === 'We' || s === 'They') return pick(r, ['happy', 'at school', 'very kind', 'hungry', 'ready', 'good students', 'my friends', 'late']);
    if (s === 'I') return pick(r, ['happy', 'at school', 'very kind', 'hungry', 'ready', 'a good student', 'a teacher', 'late']);
    return pick(r, ['happy', 'at school', 'very kind', 'hungry', 'ready', 'a good student', 'my friend', 'a teacher']);
  }

  const G = {};

  /* ============ STEP 0 ============ */
  G.s0_pron = {
    tag: 'pronoun_basic', step: 0, kinds: ['mc', 'ox', 'match'],
    build(kind, r) {
      const k = r() < 0.5 ? pick(r, BOYS) : pick(r, GIRLS);
      const P = HeShe(k);
      if (kind === 'ox') {
        const good = r() < 0.5;
        const shown = good ? P : (P === 'He' ? 'She' : 'He');
        return ox(`${k.e} ${k.n} → ${shown}`, good,
          `${k.n}는 ${k.g === 'm' ? '남자' : '여자'}예요. 남자는 He, 여자는 She로 가리켜요.`,
          { pic: k.e, ko: `${k.n} = ${k.ko}` });
      }
      if (kind === 'match') {
        const b = pick(r, BOYS), g = pick(r, GIRLS);
        return match([
          { l: `${b.e} ${b.n}`, r: 'He' },
          { l: `${g.e} ${g.n}`, r: 'She' },
          { l: '🙋 나', r: 'I' },
          { l: '👉 너', r: 'You' }
        ], '남자 → He, 여자 → She, 나 → I, 너 → You 로 짝지어요.');
      }
      const ch = ['I', 'You', 'He', 'She'];
      return mc({
        pic: k.e, stem: k.n, ko: `${k.n} = ${k.ko}`,
        ask: '그림 속 친구를 가리키는 말을 골라 보세요.',
        choices: ch, answer: ch.indexOf(P), subs: ['나', '너', '그', '그녀'],
        audio: `${P}. ${k.n}.`,
        why: `${k.n}는 ${k.g === 'm' ? '남자' : '여자'}라서 ${P}로 가리켜요.`
      });
    }
  };

  G.s0_article = {
    tag: 'a_an_s', step: 0, kinds: ['mc', 'ox', 'fix'],
    build(kind, r) {
      const one = r() < 0.62;
      if (kind === 'mc') {
        const n = pick(r, NOUNS);
        if (one) {
          const art = isVowel(n.n) ? 'an' : 'a';
          const ch = ['a', 'an', '-s'];
          return mc({
            pic: n.e, stem: `___ ${n.n}`, ko: `${n.ko} 하나`,
            ask: `${n.ko} 하나를 말할 때 알맞은 것을 고르세요.`,
            choices: ch, answer: ch.indexOf(art), subs: ['하나', '하나(모음 앞)', '여러 개'],
            audio: `${art} ${n.n}`,
            why: `${n.ko} 하나는 ${art} ${n.n}예요. ${isVowel(n.n) ? 'a, e, i, o, u 소리로 시작하면 an을 써요.' : '자음 소리로 시작하면 a를 써요.'}`
          });
        }
        const ch = ['a', 'an', '-s'];
        return mc({
          pic: n.e, stem: `___ ${n.pl}`, ko: `${n.ko} 여러 개`,
          ask: `${n.ko} 여러 개를 말할 때 알맞은 것을 고르세요.`,
          choices: ch, answer: 2, subs: ['하나', '하나(모음 앞)', '여러 개'],
          audio: n.pl,
          why: `여러 개를 말할 때는 명사 뒤에 -s를 붙여요. ${n.n} → ${n.pl}`
        });
      }
      if (kind === 'ox') {
        const n = pick(r, NOUNS);
        const good = r() < 0.5;
        const art = isVowel(n.n) ? 'an' : 'a';
        const badArt = isVowel(n.n) ? 'a' : 'an';
        const shown = good ? art : badArt;
        return ox(`${shown} ${n.n}`, good,
          `${n.ko} 하나는 ${art} ${n.n}이에요. ${isVowel(n.n) ? '모음 소리 앞에는 an' : '자음 소리 앞에는 a'}을 써요.`,
          { pic: n.e, ko: `${n.ko}` });
      }
      const n = pick(r, NOUNS.filter(x => isVowel(x.n)));
      return fix(
        [W('I'), W('eat'), W('a'), W(n.n), W('every'), W('day')],
        2, 'an', ['a', 'an', '-s'],
        `${n.ko}처럼 모음 소리(a·e·i·o·u)로 시작하는 말 앞에는 an을 써요. a ${n.n} → an ${n.n}`,
        { ko: `${n.ko} 하나 = an ${n.n}` }
      );
    }
  };

  G.s0_be = {
    tag: 'am_is_are_basic', step: 0, kinds: ['mc', 'fix', 'order', 'ox'],
    build(kind, r) {
      const s = pick(r, [['I', 'am'], ['You', 'are'], ['He', 'is'], ['She', 'is'], ['It', 'is'], ['We', 'are'], ['They', 'are']]);
      const rest = beRest(r, s[0]);
      const beList = ['am', 'is', 'are'];
      const wrong = beList.filter(x => x !== s[1])[0];
      if (kind === 'mc') {
        return mc({
          stem: `${s[0]} ___ ${rest}`,
          ask: '빈칸에 알맞은 be동사를 고르세요.',
          choices: beList, answer: beList.indexOf(s[1]), subs: ['I와 짝', 'He·She·It과 짝', 'You·We·They와 짝'],
          audio: `${s[0]} ${s[1]} ${rest}`,
          why: `${s[0]} 뒤에는 ${s[1]}을 써요. I → am, He·She·It → is, You·We·They → are.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${s[0]} ${good ? s[1] : wrong} ${rest}`, good,
          `${s[0]} 뒤에는 ${s[1]}이 와요. I → am, He·She·It → is, You·We·They → are.`);
      }
      if (kind === 'order') {
        return order([[s[0], 's'], [s[1], 'v'], ...rest.split(' ').map(w => [w, 'x'])],
          `${s[0]} ${s[1]} ${rest}. 순서로 써요.`);
      }
      return fix([W(s[0]), W(wrong), ...rest.split(' ').map(w => W(w))], 1, s[1], beList,
        `${s[0]} 뒤에는 ${s[1]}을 써요. ${wrong} → ${s[1]}`);
    }
  };

  /* ============ STEP 1 ============ */
  G.s1_be_neg = {
    tag: 'be_negative', step: 1, kinds: ['mc', 'fix', 'ox', 'order'],
    build(kind, r) {
      const s = pick(r, [['I', "am not"], ['You', "aren't"], ['He', "isn't"], ['She', "isn't"], ['It', "isn't"], ['We', "aren't"], ['They', "aren't"]]);
      const rest = beRest(r, s[0]);
      const negList = ["isn't", "aren't", "am not"];
      const wrong = negList.filter(x => x !== s[1])[0];
      if (kind === 'mc') {
        return mc({
          stem: `${s[0]} ___ ${rest}`,
          ask: '부정문 빈칸에 알맞은 말을 고르세요.',
          choices: negList, answer: negList.indexOf(s[1]),
          audio: `${s[0]} ${s[1]} ${rest}`,
          why: `be동사 부정문은 be동사 뒤에 not을 붙여요. ${s[0]} → ${s[1]}`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${s[0]} ${good ? s[1] : wrong} ${rest}`, good,
          `${s[0]}의 부정은 ${s[1]}이에요. I는 am not, He·She·It은 isn't, You·We·They는 aren't.`);
      }
      if (kind === 'order') {
        return order([[s[0], 's'], [s[1], 'v'], ...rest.split(' ').map(w => [w, 'x'])],
          `부정문은 「주어 + be동사 + not」 순서예요. ${s[0]} ${s[1]} ${rest}.`);
      }
      return fix([W(s[0]), W(wrong), ...rest.split(' ').map(w => W(w))], 1, s[1], negList,
        `${s[0]} 뒤에는 ${s[1]}이 와요. ${wrong} → ${s[1]}`);
    }
  };

  G.s1_be_q = {
    tag: 'be_question', step: 1, kinds: ['order', 'mc', 'ox', 'fix'],
    build(kind, r) {
      const t = pick(r, [
        { s: 'she', be: 'Is', rest: 'your sister', ko: '그녀는 네 언니야?' },
        { s: 'you', be: 'Are', rest: 'hungry', ko: '너 배고파?' },
        { s: 'he', be: 'Is', rest: 'a doctor', ko: '그는 의사야?' },
        { s: 'they', be: 'Are', rest: 'your friends', ko: '그들은 네 친구야?' },
        { s: 'it', be: 'Is', rest: 'a cat', ko: '그건 고양이야?' },
        { s: 'we', be: 'Are', rest: 'late', ko: '우리 늦었어?' },
        { s: 'she', be: 'Is', rest: 'at home', ko: '그녀는 집에 있어?' },
        { s: 'you', be: 'Are', rest: 'ready', ko: '너 준비됐어?' },
        { s: 'he', be: 'Is', rest: 'your brother', ko: '그는 네 형이야?' },
        { s: 'they', be: 'Are', rest: 'in the park', ko: '그들은 공원에 있어?' },
        { s: 'it', be: 'Is', rest: 'cold today', ko: '오늘 추워?' },
        { s: 'we', be: 'Are', rest: 'good friends', ko: '우리는 좋은 친구야?' },
        { s: 'she', be: 'Is', rest: 'happy', ko: '그녀는 행복해?' },
        { s: 'they', be: 'Are', rest: 'hungry', ko: '그들은 배고파?' },
        { s: 'he', be: 'Is', rest: 'at school', ko: '그는 학교에 있어?' },
        { s: 'she', be: 'Is', rest: 'a good student', ko: '그녀는 좋은 학생이야?' },
        { s: 'they', be: 'Are', rest: 'brothers', ko: '그들은 형제야?' },
        { s: 'it', be: 'Is', rest: 'your bag', ko: '그건 네 가방이야?' },
        { s: 'he', be: 'Is', rest: 'ready', ko: '그는 준비됐어?' },
        { s: 'it', be: 'Is', rest: 'in the box', ko: '그건 상자 안에 있어?' },
        { s: 'you', be: 'Are', rest: 'a student', ko: '너는 학생이야?' },
        { s: 'they', be: 'Are', rest: 'ready', ko: '그들은 준비됐어?' }
      ]);
      const wrong = t.be === 'Is' ? 'Are' : 'Is';
      if (kind === 'order') {
        return order([[t.be, 'q'], [t.s, 's'], ...t.rest.split(' ').map(w => [w, 'x'])],
          `의문문은 be동사를 주어 앞으로 보내요. ${t.be} ${t.s} ${t.rest}?`);
      }
      if (kind === 'mc') {
        const ch = ['Am', 'Is', 'Are', 'Do'];
        return mc({
          stem: `___ ${t.s} ${t.rest}?`, ko: t.ko,
          ask: '의문문 빈칸에 알맞은 말을 고르세요.',
          choices: ch, answer: ch.indexOf(t.be), audio: `${t.be} ${t.s} ${t.rest}?`,
          why: `${t.s}에 맞는 be동사 ${t.be}를 문장 맨 앞에 써요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${good ? t.be : wrong} ${t.s} ${t.rest}?`, good,
          `${t.s}에는 ${t.be}를 써요. be동사 의문문은 「be동사 + 주어」 순서예요.`);
      }
      return fix([W(wrong), W(t.s), ...t.rest.split(' ').map(w => W(w))], 0,
        t.be, ['Is', 'Are', 'Am'],
        `${t.s}에 맞는 be동사는 ${t.be}예요. ${wrong} → ${t.be}`);
    }
  };

  G.s1_dem = {
    tag: 'this_that', step: 1, kinds: ['mc', 'ox', 'fix'],
    build(kind, r) {
      const t = pick(r, [
        { w: 'This', ko: '가까이 있는 하나', ctx: '가까이에 있는', plural: false },
        { w: 'That', ko: '멀리 있는 하나', ctx: '멀리 있는', plural: false },
        { w: 'These', ko: '가까이 있는 여러 개', ctx: '가까이에 있는', plural: true },
        { w: 'Those', ko: '멀리 있는 여러 개', ctx: '멀리 있는', plural: true }
      ]);
      const noun = t.plural
        ? pick(r, [['pencils', '연필들'], ['shoes', '신발들'], ['books', '책들'], ['apples', '사과들'], ['cats', '고양이들'], ['cups', '컵들'], ['hats', '모자들'], ['stickers', '스티커들']])
        : pick(r, [['book', '책'], ['bag', '가방'], ['cat', '고양이'], ['ball', '공'], ['cup', '컵'], ['hat', '모자'], ['robot', '로봇'], ['kite', '연']]);
      const be = t.plural ? 'are' : 'is';
      const other = t.plural ? (t.w === 'These' ? 'Those' : 'These') : (t.w === 'This' ? 'That' : 'This');
      if (kind === 'mc') {
        const ch = ['This', 'That', 'These', 'Those'];
        return mc({
          stem: `___ ${be} my ${noun[0]}`, ko: `(${t.ko}) 내 ${noun[1]}`,
          ask: '괄호 설명에 맞는 말을 고르세요.',
          choices: ch, answer: ch.indexOf(t.w),
          audio: `${t.w} ${be} my ${noun[0]}`,
          why: `${t.ko}은 ${t.w}예요. 가까우면 this/these, 멀면 that/those, 여러 개면 these/those를 써요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${good ? t.w : other} ${be} my ${noun[0]}`, good,
          `(${t.ctx} 내 ${noun[1]}) → ${t.w} ${be} my ${noun[0]}. ${t.ko}은 ${t.w}를 써요.`,
          { ko: t.ctx + ' 내 ' + noun[1] });
      }
      const badBe = t.plural ? 'is' : 'are';
      return fix([W(t.w), W(badBe), W('my'), W(noun[0])], 1, be, ['is', 'are', 'am'],
        `${t.plural ? '여러 개' : '하나'}를 가리키는 ${t.w} 뒤에는 ${be}를 써요.`);
    }
  };

  G.s1_pron_replace = {
    tag: 'pronoun_replace', step: 1, kinds: ['mc', 'ox', 'match'],
    build(kind, r) {
      const b = pick(r, BOYS.filter(k => k.n !== 'Dad' && k.n !== 'Mom'));
      const g = pick(r, GIRLS);
      const set = [
        { l: b.n, r: 'He', ko: '그' },
        { l: g.n, r: 'She', ko: '그녀' },
        { l: 'the cat', r: 'It', ko: '그것' },
        { l: `${b.n} and ${g.n}`, r: 'They', ko: '그들' }
      ];
      const one = pick(r, set);
      if (kind === 'match') {
        return match(set, '사람 한 명은 He/She, 사물은 It, 둘 이상은 They로 바꿔요.');
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        const wrong = set.find(x => x.r !== one.r).r;
        return ox(`${one.l} → ${good ? one.r : wrong}`, good,
          `${one.l}은(는) ${one.r}로 바꿔요. (${one.ko})`);
      }
      const ch = ['He', 'She', 'It', 'They'];
      return mc({
        stem: `${one.l} → ___`, ask: '밑줄 친 부분을 대명사로 바꿔 보세요.',
        choices: ch, answer: ch.indexOf(one.r), audio: one.r,
        why: `${one.l}은(는) ${one.r}로 바꿔요. (${one.ko})`
      });
    }
  };

  /* ============ STEP 2 — 첫째 약점 클리닉 ============ */
  G.s2_do_does = {
    tag: 'do_does', step: 2, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const k = pick(r, KIDS);
      const v = pick(r, VB);
      const obj = pick(r, v.objs);
      const third = true; // 이름은 모두 3인칭 단수
      const aux = 'Does';
      if (kind === 'mc') {
        const ch = ['Do', 'Does', 'Is', 'Are'];
        return mc({
          stem: `___ ${k.n} ${v.b} ${obj}?`,
          ask: '의문문 빈칸에 알맞은 말을 고르세요.',
          choices: ch, answer: 1, audio: `Does ${k.n} ${v.b} ${obj}?`,
          why: `${k.n}처럼 한 사람(3인칭 단수)이 주어일 때는 Does, I·You·We·They일 때는 Do를 써요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        const wrongAux = 'Do';
        return ox(`${good ? aux : wrongAux} ${k.n} ${v.b} ${obj}?`, good,
          `${k.n}는 한 사람이라서 Does를 써요. Does 뒤에는 동사원형(${v.b})이 와요.`);
      }
      if (kind === 'order') {
        return order([['Does', 'q'], [k.n, 's'], [v.b, 'v'], ...obj.split(' ').map(w => [w, 'x'])],
          `Does + ${k.n} + ${v.b} ${obj}? 순서예요.`);
      }
      return fix([W('Do'), W(k.n), W(v.b), ...obj.split(' ').map(w => W(w))], 0, 'Does', ['Do', 'Does', 'Is'],
        `${k.n}는 3인칭 단수라서 Does를 써요. Do ${k.n} → Does ${k.n}`);
    }
  };

  G.s2_mix_be_do = {
    tag: 'is_are', step: 2, kinds: ['mc', 'fix', 'ox'],
    build(kind, r) {
      const t = pick(r, [
        { stem: 'your mom', tail: 'a teacher?', aux: 'Is', right: 'Is your mom a teacher?', typ: 'be' },
        { stem: 'they', tail: 'play soccer?', aux: 'Do', right: 'Do they play soccer?', typ: 'do' },
        { stem: 'your friends', tail: 'like pizza?', aux: 'Do', right: 'Do your friends like pizza?', typ: 'do' },
        { stem: 'he', tail: 'a doctor?', aux: 'Is', right: 'Is he a doctor?', typ: 'be' },
        { stem: 'the cats', tail: 'hungry?', aux: 'Are', right: 'Are the cats hungry?', typ: 'be' },
        { stem: 'Mina', tail: 'like apples?', aux: 'Does', right: 'Does Mina like apples?', typ: 'do' },
        { stem: 'your dad', tail: 'a cook?', aux: 'Is', right: 'Is your dad a cook?', typ: 'be' },
        { stem: 'Jinu', tail: 'play the piano?', aux: 'Does', right: 'Does Jinu play the piano?', typ: 'do' },
        { stem: 'we', tail: 'ready?', aux: 'Are', right: 'Are we ready?', typ: 'be' },
        { stem: 'you', tail: 'like math?', aux: 'Do', right: 'Do you like math?', typ: 'do' },
        { stem: 'the dogs', tail: 'in the park?', aux: 'Are', right: 'Are the dogs in the park?', typ: 'be' },
        { stem: 'Amy', tail: 'at school?', aux: 'Is', right: 'Is Amy at school?', typ: 'be' },
        { stem: 'your brother', tail: 'run fast?', aux: 'Does', right: 'Does your brother run fast?', typ: 'do' },
        { stem: 'they', tail: 'at home?', aux: 'Are', right: 'Are they at home?', typ: 'be' },
        { stem: 'your sister', tail: 'a student?', aux: 'Is', right: 'Is your sister a student?', typ: 'be' },
        { stem: 'the baby', tail: 'sleeping?', aux: 'Is', right: 'Is the baby sleeping?', typ: 'be' },
        { stem: 'your parents', tail: 'at home?', aux: 'Are', right: 'Are your parents at home?', typ: 'be' },
        { stem: 'Nara', tail: 'have a pet?', aux: 'Does', right: 'Does Nara have a pet?', typ: 'do' },
        { stem: 'the boys', tail: 'play baseball?', aux: 'Do', right: 'Do the boys play baseball?', typ: 'do' },
        { stem: 'your dog', tail: 'hungry?', aux: 'Is', right: 'Is your dog hungry?', typ: 'be' },
        { stem: 'Bomi', tail: 'like grapes?', aux: 'Does', right: 'Does Bomi like grapes?', typ: 'do' },
        { stem: 'you', tail: 'have a sister?', aux: 'Do', right: 'Do you have a sister?', typ: 'do' },
        { stem: 'the girls', tail: 'sing well?', aux: 'Do', right: 'Do the girls sing well?', typ: 'do' }
      ]);
      const others = ['Is', 'Are', 'Do', 'Does'].filter(x => x !== t.aux);
      const wrong = others[0];
      if (kind === 'mc') {
        const ch = ['Is', 'Are', 'Do', 'Does'];
        return mc({
          stem: `___ ${t.stem} ${t.tail}`, ask: '빈칸에 알맞은 말을 고르세요.',
          choices: ch, answer: ch.indexOf(t.aux), audio: t.right,
          why: `${t.typ === 'be' ? '뒤에 명사·형용사가 오면 be동사(Is/Are)' : '뒤에 동작(동사)이 오면 Do/Does'}를 써요. → ${t.right}`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${good ? t.aux : wrong} ${t.stem} ${t.tail}`, good,
          `정답은 ${t.right} 예요. ${t.typ === 'be' ? 'be동사가 필요한 문장' : '일반동사가 필요한 문장'}이에요.`);
      }
      const words = [W(wrong)].concat(t.stem.split(' ').map(w => W(w))).concat(t.tail.split(' ').map(w => W(w)));
      return fix(words, 0, t.aux, ['Is', 'Are', 'Do', 'Does'],
        `이 문장은 ${t.aux}로 시작해요. → ${t.right}`);
    }
  };

  G.s2_pron_answer = {
    tag: 'pronoun_answer', step: 2, kinds: ['match', 'mc', 'ox', 'order'],
    build(kind, r) {
      const k = pick(r, KIDS);
      const v = pick(r, VB);
      const obj = pick(r, v.objs);
      const P = HeShe(k), p = heShe(k);
      if (kind === 'match') {
        const k2 = pick(r, KIDS.filter(x => x.g !== k.g));
        const v2 = pick(r, VB);
        return match([
          { l: `Does ${k.n} like ${obj}?`, r: `Yes, ${p} does.` },
          { l: `Does ${k2.n} ${v2.b} ${pick(r, v2.objs)}?`, r: `Yes, ${heShe(k2)} does.` },
          { l: 'Do you like pizza?', r: 'Yes, I do.' },
          { l: 'Do they go to school?', r: 'Yes, they do.' }
        ], `대답할 때는 질문 속 이름을 ${P === 'He' ? 'He' : 'She'} 같은 대명사로 바꿔요.`);
      }
      if (kind === 'mc') {
        const ch = ['she', 'he', 'they', 'it'];
        return mc({
          stem: `Does ${k.n} ${v.b} ${obj}? — Yes, ___ does.`,
          ask: '대답의 빈칸에 알맞은 말을 고르세요.',
          choices: ch, answer: ch.indexOf(p), audio: `Yes, ${p} does.`,
          why: `${k.n}는 ${k.g === 'm' ? '남자' : '여자'} 한 명이라서 ${p}로 받아요. → Yes, ${p} does.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        const wrong = p === 'he' ? 'she' : 'he';
        return ox(`Does ${k.n} ${v.b} ${obj}? — Yes, ${good ? p : wrong} does.`, good,
          `${k.n}는 ${k.g === 'm' ? 'He' : 'She'}로 받아요. → Yes, ${p} does.`);
      }
      const ord = order([['Yes,', 'x'], [p, 's'], ['does', 'v']],
        `대답은 「Yes, ${p} does.」 순서로 써요. 이름 대신 ${p}를 써요.`);
      ord.ctx = `Does ${k.n} ${v.b} ${obj}?  —  ___`;
      return ord;
    }
  };

  G.s2_does_base = {
    tag: 'does_base_verb', step: 2, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const k = pick(r, KIDS);
      const v = pick(r, VB);
      const obj = pick(r, v.objs);
      if (kind === 'mc') {
        const ch = [v.b, v.s, v.ing];
        return mc({
          stem: `Does ${k.n} ___ ${obj}?`,
          ask: '빈칸에 알맞은 모양을 고르세요.',
          choices: ch, answer: 0, audio: `Does ${k.n} ${v.b} ${obj}?`,
          why: `Does가 이미 -s를 가져갔어요. 그래서 뒤에는 동사원형 ${v.b}만 써요.`,
          magnet: { verb: v.b, tail: v.s.slice(v.b.length), subj: k.n, obj: obj }
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`Does ${k.n} ${good ? v.b : v.s} ${obj}?`, good,
          `Does 뒤에는 꼭 동사원형! ${v.s}가 아니라 ${v.b}를 써요. (Does가 -s를 가져갔어요)`,
          { magnet: { verb: v.b, tail: v.s.slice(v.b.length), subj: k.n, obj: obj } });
      }
      if (kind === 'order') {
        return order([['Does', 'q'], [k.n, 's'], [v.b, 'v'], ...obj.split(' ').map(w => [w, 'x'])],
          `Does ${k.n} ${v.b} ${obj}? — Does 뒤에는 동사원형 ${v.b}.`);
      }
      return fix([W('Does'), W(k.n), W(v.s), ...obj.split(' ').map(w => W(w))], 2, v.b, [v.b, v.s, v.ing],
        `Does 자석이 -s를 가져갔어요. ${v.s} → ${v.b}`,
        { magnet: { verb: v.b, tail: v.s.slice(v.b.length), subj: k.n, obj: obj } });
    }
  };

  G.s2_progressive = {
    tag: 'present_prog', step: 2, kinds: ['mc', 'fix', 'ox', 'order'],
    build(kind, r) {
      const s = pick(r, [['I', 'am'], ['He', 'is'], ['She', 'is'], ['They', 'are'], ['We', 'are'], ['The cat', 'is'], ['You', 'are'], ['The dogs', 'are'], ['My mom', 'is'], ['The boys', 'are'], ['Dad', 'is'], ['It', 'is']]);
      const tm = pick(r, ['now', 'right now', 'at the moment']);
      let v = pick(r, ING_VB);
      let obj = pick(r, v.objs);
      let guard = 0;
      while (guard++ < 6 && s[0].toLowerCase().indexOf(obj.replace(/^(a|the) /, '')) >= 0) {
        v = pick(r, ING_VB); obj = pick(r, v.objs);
      }
      if (kind === 'mc') {
        const right = `${s[1]} ${v.ing}`;
        const ch = ['are ' + v.ing, v.s, 'are ' + v.b, right, s[1] + ' ' + v.b];
        const uniq = [];
        ch.forEach(x => { if (uniq.indexOf(x) < 0) uniq.push(x); });
        const clipped = uniq.slice(0, 4);
        if (clipped.indexOf(right) < 0) clipped[clipped.length - 1] = right;
        return mc({
          stem: `Look! ${s[0]} ___ ${obj} ${tm}.`,
          ask: '지금 하고 있는 일을 나타내는 말을 고르세요.',
          choices: clipped, answer: clipped.indexOf(right),
          audio: `${s[0]} ${s[1]} ${v.ing} ${obj} ${tm}`,
          why: `지금 하고 있는 일은 「be동사 + 동사-ing」로 말해요. ${s[0]} → ${s[1]}, ${v.b} → ${v.ing}`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${s[0]} ${good ? s[1] + ' ' + v.ing : s[1] + ' ' + v.b} ${obj} ${tm}.`, good,
          `「지금 ~하는 중」은 be동사 + -ing 예요. ${v.b} → ${v.ing}`);
      }
      if (kind === 'order') {
        return order([[s[0], 's'], [s[1], 'v'], [v.ing, 'v'], ...obj.split(' ').map(w => [w, 'x'])].concat(tm.split(' ').map(w => [w, 'q'])),
          `${s[0]} ${s[1]} ${v.ing} ${obj} ${tm}. 순서예요.`);
      }
      const badBe = s[1] === 'is' ? 'are' : s[1] === 'are' ? 'is' : 'are';
      return fix([W(s[0]), W(badBe), W(v.ing), ...obj.split(' ').map(w => W(w))], 1, s[1], ['am', 'is', 'are'],
        `${s[0]}에 맞는 be동사는 ${s[1]}예요. ${badBe} → ${s[1]}`);
    }
  };

  /* ============ STEP 3 ============ */
  G.s3_past_be = {
    tag: 'past_be', step: 3, kinds: ['mc', 'fix', 'ox'],
    build(kind, r) {
      const s = pick(r, [['I', 'was'], ['He', 'was'], ['She', 'was'], ['It', 'was'], ['You', 'were'], ['We', 'were'], ['They', 'were']]);
      const plural = s[0] === 'You' || s[0] === 'We' || s[0] === 'They';
      const rest = plural
        ? pick(r, ['at home yesterday', 'happy last night', 'at the park', 'very tired', 'late for school', 'in the library', 'hungry after school', 'at the zoo last Sunday', 'very busy yesterday', 'at the beach'])
        : pick(r, ['at home yesterday', 'happy last night', 'at the park', 'very tired', 'a baby then', 'hungry after school', 'at school this morning', 'sick yesterday', 'in the kitchen']);
      const wrong = s[1] === 'was' ? 'were' : 'was';
      if (kind === 'mc') {
        const ch = ['am', 'is', 'was', 'were'];
        return mc({
          stem: `${s[0]} ___ ${rest}`, ask: '과거를 나타내는 be동사를 고르세요.',
          choices: ch, answer: ch.indexOf(s[1]), audio: `${s[0]} ${s[1]} ${rest}`,
          why: `과거에는 I·He·She·It → was, You·We·They → were를 써요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${s[0]} ${good ? s[1] : wrong} ${rest}`, good,
          `${s[0]}의 과거 be동사는 ${s[1]}예요. I·He·She·It → was, You·We·They → were.`);
      }
      return fix([W(s[0]), W(wrong), ...rest.split(' ').map(w => W(w))], 1, s[1], ['was', 'were', 'is'],
        `${s[0]}의 과거는 ${s[1]}예요. ${wrong} → ${s[1]}`);
    }
  };

  G.s3_past_did = {
    tag: 'past_did', step: 3, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const k = pick(r, KIDS);
      const v = pick(r, VB.filter(x => x.past !== x.b));
      const obj = pick(r, v.objs);
      if (kind === 'mc') {
        const ch = ['Do', 'Does', 'Did', 'Are'];
        return mc({
          stem: `___ ${k.n} ${v.b} ${obj} yesterday?`, ask: '과거 의문문 빈칸에 알맞은 말을 고르세요.',
          choices: ch, answer: 2, audio: `Did ${k.n} ${v.b} ${obj} yesterday?`,
          why: 'yesterday(어제)처럼 과거를 물을 때는 Did를 써요.'
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`Did ${k.n} ${good ? v.b : v.past} ${obj}?`, good,
          `Did 뒤에는 동사원형! ${v.past}가 아니라 ${v.b}를 써요.`);
      }
      if (kind === 'order') {
        return order([['Did', 'q'], [k.n, 's'], [v.b, 'v'], ...obj.split(' ').map(w => [w, 'x'])],
          `Did ${k.n} ${v.b} ${obj}? — Did 뒤에는 동사원형 ${v.b}.`);
      }
      return fix([W('Did'), W(k.n), W(v.past), ...obj.split(' ').map(w => W(w))], 2, v.b, [v.b, v.past, 'did ' + v.b],
        `Did가 과거를 이미 나타내요. 그래서 뒤에는 동사원형 ${v.b}.`);
    }
  };

  G.s3_irregular = {
    tag: 'irregular_past', step: 3, kinds: ['mc', 'match', 'ox'],
    build(kind, r) {
      const it = pick(r, IRREG);
      if (kind === 'match') {
        const four = shuf(r, IRREG).slice(0, 4);
        return match(four.map(x => ({ l: x.b, r: x.p })),
          '불규칙 동사는 -ed가 아니라 모양이 완전히 달라져요. 하나씩 눈에 익혀 두세요.');
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        const wrong = it.b + 'ed';
        return ox(`I ${good ? it.p : wrong} ${it.o} yesterday.`, good,
          `${it.b}의 과거형은 ${it.p}예요. (불규칙 동사) ${it.b} + ed → ${wrong} (X)`);
      }
      const wrong = it.b + 'ed';
      const ch = [it.p, wrong, it.b];
      return mc({
        stem: `${it.b} → ___`, ask: '과거형으로 바르게 바뀐 것을 고르세요.',
        choices: ch, answer: 0, audio: it.p,
        why: `${it.b}는 불규칙 동사라서 ${it.p}로 바뀌어요. ${wrong}라고 쓰지 않아요.`
      });
    }
  };

  G.s3_past_prog = {
    tag: 'past_prog', step: 3, kinds: ['mc', 'order', 'ox', 'fix'],
    build(kind, r) {
      const s = pick(r, [['I', 'was'], ['He', 'was'], ['She', 'was'], ['They', 'were'], ['We', 'were'], ['You', 'were'], ['The boys', 'were'], ['My dad', 'was'], ['The cat', 'was']]);
      const v = pick(r, ING_VB);
      const obj = pick(r, v.objs);
      const time = pick(r, ['at 7 p.m.', 'then', 'last night', 'yesterday evening', 'after school', 'this morning', 'at noon', 'last Sunday']);
      if (kind === 'mc') {
        const ch = ['am', 'was', 'were', 'are'];
        return mc({
          stem: `${s[0]} ___ ${v.ing} ${obj} ${time}`, ask: '과거진행형 빈칸에 알맞은 말을 고르세요.',
          choices: ch, answer: ch.indexOf(s[1]), audio: `${s[0]} ${s[1]} ${v.ing} ${obj} ${time}`,
          why: `과거의 어느 순간 하고 있던 일은 「was/were + -ing」로 말해요. ${s[0]} → ${s[1]}`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        const wrong = s[1] === 'was' ? 'were' : 'was';
        return ox(`${s[0]} ${good ? s[1] : wrong} ${v.ing} ${obj} ${time}`, good,
          `${s[0]}의 과거 be동사는 ${s[1]}예요.`);
      }
      if (kind === 'order') {
        return order([[s[0], 's'], [s[1], 'v'], [v.ing, 'v'], ...obj.split(' ').map(w => [w, 'x']), [time, 'q']],
          `${s[0]} ${s[1]} ${v.ing} ${obj} ${time} 순서예요.`);
      }
      const wrong = s[1] === 'was' ? 'were' : 'was';
      return fix([W(s[0]), W(wrong), W(v.ing), ...obj.split(' ').map(w => W(w))], 1, s[1], ['was', 'were', 'is'],
        `${s[0]}의 과거 be동사는 ${s[1]}예요.`);
    }
  };

  /* ============ STEP 4 ============ */
  G.s4_will = {
    tag: 'future_will', step: 4, kinds: ['mc', 'order', 'fix', 'ox'],
    build(kind, r) {
      const s = pick(r, ['I', 'He', 'She', 'They', 'We', 'You']);
      const acts = ['visit grandma', 'play soccer', 'eat lunch', 'clean the room', 'go to the park', 'make a cake', 'help you', 'read a book', 'wash the dishes', 'ride a bike', 'watch a movie', 'study English', 'draw a picture', 'go to the zoo', 'meet my friends', 'cook dinner', 'play the piano', 'write a letter'];
      const act = s === 'You' ? pick(r, acts.filter(a => a !== 'help you')) : pick(r, acts);
      const actV = act.split(' ')[0];
      const time = pick(r, ['tomorrow', 'next week', 'tonight', 'this weekend', 'next month', 'after school', 'tomorrow morning', 'this evening']);
      if (kind === 'mc') {
        const ch = ['will', 'am', 'did', 'do'];
        return mc({
          stem: `${s} ___ ${act} ${time}.`, ask: '미래를 나타내는 빈칸에 알맞은 말을 고르세요.',
          choices: ch, answer: 0, audio: `${s} will ${act} ${time}`,
          why: `미래의 일은 주어와 상관없이 will + 동사원형으로 말해요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        const bad = p3(actV) + ' ' + act.split(' ').slice(1).join(' ');
        return ox(`${s} will ${good ? act : bad} ${time}.`, good,
          `will 뒤에는 동사원형! ${actV}에 -s를 붙이지 않아요.`);
      }
      if (kind === 'order') {
        const parts = [[s, 's'], ['will', 'q']];
        act.split(' ').forEach(w => parts.push([w, 'v']));
        parts[parts.length - 1][0] += ' ' + time;
        return order(parts, `${s} will ${act} ${time}. 순서예요.`);
      }
      const bad = p3(actV) + ' ' + act.split(' ').slice(1).join(' ');
      const words = [W(s), W('will')].concat(bad.split(' ').map(w => W(w)));
      return fix(words, 2, actV, [actV, p3(actV), actV + 'ed'],
        `will 뒤에는 동사원형 ${actV}를 써요. ${bad} → ${actV}`);
    }
  };

  G.s4_going_to = {
    tag: 'going_to', step: 4, kinds: ['mc', 'ox', 'order', 'fix'],
    build(kind, r) {
      const s = pick(r, [['I', 'am'], ['He', 'is'], ['She', 'is'], ['They', 'are'], ['We', 'are']]);
      const act = pick(r, ['visit grandma', 'swim in the pool', 'make a cake', 'play baseball', 'travel to Japan', 'clean the room', 'wash the car', 'study math', 'watch a movie', 'go to the zoo', 'cook dinner', 'read a book', 'ride a bike', 'meet my friends']);
      if (kind === 'mc') {
        const ch = ['am', 'is', 'are', 'be'];
        return mc({
          stem: `${s[0]} ___ going to ${act}.`, ask: '빈칸에 알맞은 be동사를 고르세요.',
          choices: ch, answer: ch.indexOf(s[1]), audio: `${s[0]} ${s[1]} going to ${act}`,
          why: `be going to는 「be동사 + going to + 동사원형」이에요. ${s[0]} → ${s[1]}`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        const wrong = s[1] === 'is' ? 'are' : s[1] === 'are' ? 'is' : 'is';
        return ox(`${s[0]} ${good ? s[1] : wrong} going to ${act}.`, good,
          `${s[0]}의 be동사는 ${s[1]}예요. be going to는 be동사를 주어에 맞춰요.`);
      }
      if (kind === 'order') {
        return order([[s[0], 's'], [s[1], 'v'], ['going to', 'q'], ...act.split(' ').map(w => [w, 'v'])],
          `${s[0]} ${s[1]} going to ${act}. 순서예요.`);
      }
      const wrong = s[1] === 'is' ? 'are' : s[1] === 'are' ? 'is' : 'are';
      return fix([W(s[0]), W(wrong), W('going'), W('to'), ...act.split(' ').map(w => W(w))], 1, s[1], ['am', 'is', 'are'],
        `${s[0]}에 맞는 be동사는 ${s[1]}예요.`);
    }
  };

  G.s4_modal = {
    tag: 'modal', step: 4, kinds: ['mc', 'fix', 'ox'],
    build(kind, r) {
      const t = pick(r, [
        { s: 'You', m: 'must not', act: 'swim here', tail: "It's dangerous.", ko: '여기서 수영하면 안 돼' },
        { s: 'I', m: 'can', act: 'swim very well', tail: '', ko: '나는 수영을 아주 잘할 수 있어' },
        { s: 'She', m: 'can', act: 'speak English', tail: '', ko: '그녀는 영어를 말할 수 있어' },
        { s: 'You', m: 'should', act: 'go to bed early', tail: '', ko: '일찍 자는 게 좋아' },
        { s: 'He', m: 'must', act: 'wear a helmet', tail: '', ko: '헬멧을 꼭 써야 해' },
        { s: 'We', m: 'should', act: 'study every day', tail: '', ko: '매일 공부하는 게 좋아' },
        { s: 'They', m: 'can', act: 'play the piano', tail: '', ko: '그들은 피아노를 칠 수 있어' },
        { s: 'She', m: 'must', act: 'finish her homework', tail: '', ko: '그녀는 숙제를 꼭 끝내야 해' },
        { s: 'You', m: 'should', act: 'drink water', tail: '', ko: '물을 마시는 게 좋아' },
        { s: 'He', m: 'can', act: 'ride a bike', tail: '', ko: '그는 자전거를 탈 수 있어' },
        { s: 'We', m: 'must not', act: 'run in the hall', tail: '', ko: '복도에서 뛰면 안 돼' },
        { s: 'You', m: 'can', act: 'open the window', tail: '', ko: '창문을 열어도 돼' },
        { s: 'I', m: 'must', act: 'help my mom', tail: '', ko: '나는 엄마를 꼭 도와야 해' },
        { s: 'They', m: 'should', act: 'eat breakfast', tail: '', ko: '아침을 먹는 게 좋아' },
        { s: 'She', m: 'should', act: 'drink more water', tail: '', ko: '물을 더 마시는 게 좋아' },
        { s: 'They', m: 'must', act: 'wear seat belts', tail: '', ko: '안전벨트를 꼭 매야 해' },
        { s: 'I', m: 'can', act: 'cook noodles', tail: '', ko: '나는 라면을 끓일 수 있어' },
        { s: 'You', m: 'must', act: 'wash your hands', tail: '', ko: '손을 꼭 씻어야 해' },
        { s: 'We', m: 'can', act: 'go to the park', tail: '', ko: '우리는 공원에 갈 수 있어' },
        { s: 'She', m: 'must not', act: 'touch the stove', tail: '', ko: '난로를 만지면 안 돼' },
        { s: 'He', m: 'should', act: 'say sorry', tail: '', ko: '사과하는 게 좋아' },
        { s: 'They', m: 'can', act: 'speak Korean', tail: '', ko: '그들은 한국어를 할 수 있어' }
      ]);
      const actV = t.act.split(' ')[0];
      const badAct = p3(actV) + ' ' + t.act.split(' ').slice(1).join(' ');
      if (kind === 'mc') {
        const ch = ['can', 'must not', 'should', 'must'];
        return mc({
          stem: `${t.s} ___ ${t.act}.${t.tail ? ' ' + t.tail : ''}`, ko: t.ko, ask: '문장에 알맞은 조동사를 고르세요.',
          choices: ch, answer: ch.indexOf(t.m), audio: `${t.s} ${t.m} ${t.act}`,
          why: `${t.ko} → ${t.s} ${t.m} ${t.act}. 조동사 뒤에는 동사원형이 와요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${t.s} ${t.m} ${good ? t.act : badAct}.`, good,
          '조동사(can/must/should) 뒤에는 항상 동사원형을 써요.');
      }
      const words = [W(t.s), W(t.m)].concat(badAct.split(' ').map(w => W(w)));
      return fix(words, 2, actV, [actV, actV + 's', actV + 'ing'],
        `조동사 뒤에는 동사원형 ${actV}를 써요. ${badAct} → ${actV}`);
    }
  };

  G.s4_compare = {
    tag: 'comparative', step: 4, kinds: ['mc', 'fix', 'ox'],
    build(kind, r) {
      const WHO = [
        { b: 'tall', c: 'taller', s: 'the tallest' },
        { b: 'fast', c: 'faster', s: 'the fastest' },
        { b: 'strong', c: 'stronger', s: 'the strongest' },
        { b: 'kind', c: 'kinder', s: 'the kindest' },
        { b: 'small', c: 'smaller', s: 'the smallest' },
        { b: 'young', c: 'younger', s: 'the youngest' },
        { b: 'old', c: 'older', s: 'the oldest' },
        { b: 'smart', c: 'smarter', s: 'the smartest' }
      ];
      const THING = [
        { b: 'big', c: 'bigger', s: 'the biggest', n: 'box', kn: '상자' },
        { b: 'easy', c: 'easier', s: 'the easiest', n: 'question', kn: '문제' },
        { b: 'beautiful', c: 'more beautiful', s: 'the most beautiful', n: 'picture', kn: '그림' },
        { b: 'long', c: 'longer', s: 'the longest', n: 'bridge', kn: '다리' },
        { b: 'happy', c: 'happier', s: 'the happiest', n: 'story', kn: '이야기' },
        { b: 'pretty', c: 'prettier', s: 'the prettiest', n: 'flower', kn: '꽃' },
        { b: 'hot', c: 'hotter', s: 'the hottest', n: 'soup', kn: '수프' },
        { b: 'interesting', c: 'more interesting', s: 'the most interesting', n: 'book', kn: '책' }
      ];
      const k1 = pick(r, KIDS), k2 = pick(r, KIDS.filter(x => x.n !== k1.n));
      const thing = r() < 0.5;
      const adj = thing ? pick(r, THING) : pick(r, WHO);
      const A = thing ? ('This ' + adj.n) : k1.n;
      const B = thing ? ('that ' + adj.n) : k2.n;
      const ko = thing ? ('이 ' + adj.kn + '이 저 ' + adj.kn + '보다 ...') : (k1.ko + ' vs ' + k2.ko);
      const badCmp = adj.c.indexOf('more') === 0 ? adj.c.replace('more', 'most') : 'more ' + adj.c;
      if (kind === 'mc') {
        const superQ = !thing && r() < 0.4;
        if (superQ) {
          const ch = [adj.b, adj.c, adj.s];
          return mc({
            stem: `${k1.n} is ___ in the class.`, ask: '여럿 중에서 가장 ~할 때 알맞은 말을 고르세요.',
            choices: ch, answer: 2, audio: `${k1.n} is ${adj.s} in the class`,
            why: `여럿 중 최고는 최상급 ${adj.s} + in/of를 써요.`
          });
        }
        const ch = [adj.b, adj.c, adj.s];
        return mc({
          stem: `${A} is ___ than ${B}.`, ko: ko, ask: '두 가지를 비교할 때 알맞은 말을 고르세요.',
          choices: ch, answer: 1, audio: `${A} is ${adj.c} than ${B}`,
          why: `둘을 비교할 때는 비교급 ${adj.c} + than(~보다)을 써요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${A} is ${good ? adj.c : badCmp} than ${B}.`, good,
          `${adj.c}는 이미 비교급이에요. more를 또 붙이면 틀려요. → ${adj.c} than ${B}`);
      }
      if (adj.c.indexOf('more') === 0) {
        return fix([W(A), W('is'), W('most'), W(adj.c.split(' ')[1]), W('than'), W(B)], 2, 'more', ['more', 'most', 'much'],
          `비교급은 more ${adj.c.split(' ')[1]}, 최상급은 the most ${adj.c.split(' ')[1]}이에요.`);
      }
      return fix([W(A), W('is'), W(adj.c), W('then'), W(B)], 3, 'than', ['than', 'then', 'that'],
        `비교할 때는 than(~보다)을 써요. then은 '그때'라는 뜻이에요.`);
    }
  };

  /* ============ STEP 5 ============ */
  G.s5_prep = {
    tag: 'preposition', step: 5, kinds: ['mc', 'fix', 'ox', 'order'],
    build(kind, r) {
      const t = pick(r, [
        { p: 'in', s: 'The cat is', o: 'the box', ko: '고양이가 상자 안에 있어요' },
        { p: 'on', s: 'The book is', o: 'the desk', ko: '책이 책상 위에 있어요' },
        { p: 'under', s: 'The dog is', o: 'the table', ko: '강아지가 탁자 아래에 있어요' },
        { p: 'at', s: 'I get up', o: '7 o\'clock', ko: '나는 7시에 일어나요' },
        { p: 'in', s: 'We swim', o: 'the pool', ko: '우리는 수영장 안에서 수영해요' },
        { p: 'on', s: 'The cup is', o: 'the table', ko: '컵이 탁자 위에 있어요' },
        { p: 'under', s: 'The cat is', o: 'the chair', ko: '고양이가 의자 아래에 있어요' },
        { p: 'at', s: 'We eat lunch', o: 'noon', ko: '우리는 정오에 점심을 먹어요' },
        { p: 'in', s: 'The pencils are', o: 'the bag', ko: '연필들이 가방 안에 있어요' },
        { p: 'on', s: 'The picture is', o: 'the wall', ko: '그림이 벽 위에 붙어 있어요' },
        { p: 'under', s: 'The ball is', o: 'the sofa', ko: '공이 소파 아래에 있어요' },
        { p: 'at', s: 'He goes to bed', o: '9 o\'clock', ko: '그는 9시에 자요' },
        { p: 'in', s: 'The fish are', o: 'the water', ko: '물고기들이 물 속에 있어요' },
        { p: 'on', s: 'The cat is', o: 'the sofa', ko: '고양이가 소파 위에 있어요' },
        { p: 'under', s: 'The shoes are', o: 'the bed', ko: '신발이 침대 아래에 있어요' },
        { p: 'in', s: 'The milk is', o: 'the fridge', ko: '우유가 냉장고 안에 있어요' },
        { p: 'on', s: 'The clock is', o: 'the wall', ko: '시계가 벽에 걸려 있어요' },
        { p: 'under', s: 'The dog is', o: 'the sofa', ko: '강아지가 소파 아래에 있어요' },
        { p: 'at', s: 'The class starts', o: '9 o\'clock', ko: '수업은 9시에 시작해요' },
        { p: 'in', s: 'The toys are', o: 'the box', ko: '장난감이 상자 안에 있어요' },
        { p: 'on', s: 'The apple is', o: 'the plate', ko: '사과가 접시 위에 있어요' },
        { p: 'under', s: 'The pencil is', o: 'the book', ko: '연필이 책 아래에 있어요' },
        { p: 'at', s: 'We have lunch', o: 'school', ko: '우리는 학교에서 점심을 먹어요' },
        { p: 'in', s: 'My mom is', o: 'the kitchen', ko: '엄마가 부엌에 있어요' }
      ]);
      const others = ['in', 'on', 'under', 'at'].filter(x => x !== t.p);
      const wrong = others[0];
      if (kind === 'mc') {
        const ch = ['in', 'on', 'under', 'at'];
        return mc({
          stem: `${t.s} ___ ${t.o}.`, ko: t.ko, ask: '괄호 뜻에 맞는 전치사를 고르세요.',
          choices: ch, answer: ch.indexOf(t.p), audio: `${t.s} ${t.p} ${t.o}`,
          why: `${t.ko} → ${t.p}. in은 안에, on은 위에, under는 아래에, at은 시각에 써요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${t.s} ${good ? t.p : wrong} ${t.o}.`, good,
          `(${t.ko}) → ${t.p}를 써야 해요. ${wrong} → ${t.p}`, { ko: t.ko });
      }
      if (kind === 'order') {
        return order([[t.s, 's'], [t.p, 'q'], ...t.o.split(' ').map(w => [w, 'x'])],
          `${t.s} ${t.p} ${t.o}. 순서예요.`);
      }
      const sWords = t.s.split(' ').map(w => W(w));
      return fix(sWords.concat([W(wrong)]).concat(t.o.split(' ').map(w => W(w))), sWords.length, t.p, ['in', 'on', 'under', 'at'],
        `(${t.ko}) → ${t.p}. ${wrong} → ${t.p}`);
    }
  };

  G.s5_conj = {
    tag: 'conjunction', step: 5, kinds: ['mc', 'order', 'ox'],
    build(kind, r) {
      const t = pick(r, [
        { a: 'I like apples', b: "I don't like bananas", c: 'but', bad: 'so', ko: '사과는 좋아하지만 바나나는 싫어요' },
        { a: 'He was late', b: 'his bus was late', c: 'because', bad: 'so', ko: '그는 늦었어요, 버스가 늦었거든요' },
        { a: 'I was tired', b: 'I went to bed early', c: 'so', bad: 'because', ko: '피곤해서 일찍 잤어요' },
        { a: 'She can sing', b: 'she can dance', c: 'and', bad: 'but', ko: '그녀는 노래도 하고 춤도 춰요' },
        { a: 'It was raining', b: 'we played outside', c: 'but', bad: 'because', ko: '비가 오고 있었지만 밖에서 놀았어요' },
        { a: 'I like dogs', b: 'I like cats too', c: 'and', bad: 'but', ko: '개도 좋아하고 고양이도 좋아해요' },
        { a: 'He is small', b: 'he is very strong', c: 'but', bad: 'so', ko: '그는 작지만 아주 힘이 세요' },
        { a: 'We stayed home', b: 'it was raining', c: 'because', bad: 'so', ko: '비가 와서 집에 있었어요' },
        { a: 'I was hungry', b: 'I ate a sandwich', c: 'so', bad: 'because', ko: '배고파서 샌드위치를 먹었어요' },
        { a: 'She studied hard', b: 'she passed the test', c: 'so', bad: 'because', ko: '열심히 공부해서 시험에 통과했어요' },
        { a: 'I can swim', b: 'I cannot swim very fast', c: 'but', bad: 'because', ko: '수영할 수 있지만 아주 빠르지는 않아요' },
        { a: 'It is cold', b: 'I wear a coat', c: 'so', bad: 'because', ko: '추워서 코트를 입어요' },
        { a: 'I like math', b: 'I like science', c: 'and', bad: 'but', ko: '수학도 좋아하고 과학도 좋아해요' },
        { a: 'She was sick', b: 'she stayed home', c: 'so', bad: 'but', ko: '아파서 집에 있었어요' },
        { a: 'He studied hard', b: 'he got a good grade', c: 'so', bad: 'because', ko: '열심히 공부해서 좋은 점수를 받았어요' },
        { a: 'I wanted to play', b: 'it was raining', c: 'but', bad: 'so', ko: '놀고 싶었지만 비가 왔어요' },
        { a: 'It was hot', b: 'we went swimming', c: 'so', bad: 'because', ko: '더워서 수영하러 갔어요' },
        { a: 'She can dance', b: 'she cannot sing', c: 'but', bad: 'and', ko: '춤은 출 수 있지만 노래는 못해요' },
        { a: 'I was late', b: 'the bus was late', c: 'because', bad: 'so', ko: '버스가 늦어서 나도 늦었어요' },
        { a: 'He is young', b: 'he is very tall', c: 'but', bad: 'because', ko: '그는 어리지만 키가 아주 커요' },
        { a: 'I have a dog', b: 'I have a cat', c: 'and', bad: 'but', ko: '개도 있고 고양이도 있어요' },
        { a: 'We were tired', b: 'we went home', c: 'so', bad: 'because', ko: '피곤해서 집에 갔어요' },
        { a: 'The bag is small', b: 'it is very heavy', c: 'but', bad: 'so', ko: '가방은 작지만 아주 무거워요' },
        { a: 'She was hungry', b: 'she made a sandwich', c: 'so', bad: 'because', ko: '배고파서 샌드위치를 만들었어요' },
        { a: 'I like summer', b: "I don't like winter", c: 'but', bad: 'so', ko: '여름은 좋아하지만 겨울은 싫어요' },
        { a: 'He was tired', b: 'he went to bed', c: 'so', bad: 'because', ko: '피곤해서 잤어요' },
        { a: 'She was hungry', b: 'she ate lunch', c: 'so', bad: 'but', ko: '배고파서 점심을 먹었어요' },
        { a: 'It is raining', b: 'we stay home', c: 'so', bad: 'because', ko: '비가 와서 집에 있어요' },
        { a: 'I like pizza', b: 'I like chicken', c: 'and', bad: 'but', ko: '피자도 좋아하고 치킨도 좋아해요' },
        { a: 'He is tall', b: 'he is not good at basketball', c: 'but', bad: 'so', ko: '키는 크지만 농구는 잘 못해요' },
        { a: 'I was sick', b: 'I went to the hospital', c: 'so', bad: 'because', ko: '아파서 병원에 갔어요' },
        { a: 'The test was hard', b: 'she passed it', c: 'but', bad: 'because', ko: '시험은 어려웠지만 통과했어요' },
        { a: 'We were late', b: 'the bus came late', c: 'because', bad: 'so', ko: '버스가 늦어서 우리도 늦었어요' },
        { a: 'I study hard', b: 'I want good grades', c: 'because', bad: 'so', ko: '좋은 성적을 받고 싶어서 열심히 공부해요' }
      ]);
      const wrong = t.bad;
      if (kind === 'mc') {
        const ch = ['and', 'but', 'because', 'so'];
        return mc({
          stem: `${t.a}, ___ ${t.b}.`, ko: t.ko, ask: '두 문장을 이어 주는 말을 고르세요.',
          choices: ch, answer: ch.indexOf(t.c), audio: `${t.a}, ${t.c} ${t.b}`,
          why: `${t.ko} → ${t.c}. and(그리고), but(그러나), because(왜냐하면), so(그래서)`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${t.a}, ${good ? t.c : wrong} ${t.b}.`, good,
          `(${t.ko}) → ${t.c}를 써야 해요. ${wrong} → ${t.c}`, { ko: t.ko });
      }
      return order([[t.a + ',', 's'], [t.c, 'q'], ...t.b.split(' ').map(w => [w, 'x'])],
        `${t.a}, ${t.c} ${t.b}. 순서예요.`);
    }
  };

  G.s5_order = {
    tag: 'word_order', step: 5, kinds: ['order', 'match'],
    build(kind, r) {
      const TPL = [
        [['My', 's'], ['sister', 's'], ['plays', 'v'], ['the', 'x'], ['piano', 'x']],
        [['The', 's'], ['boy', 's'], ['in', 'q'], ['the', 'x'], ['blue', 'x'], ['cap', 'x'], ['is', 'v'], ['my', 'x'], ['friend', 'x']],
        [['I', 's'], ['am', 'v'], ['reading', 'v'], ['a', 'x'], ['book', 'x'], ['now', 'q']],
        [['She', 's'], ['does', 'q'], ['not', 'q'], ['like', 'v'], ['carrots', 'x']],
        [['We', 's'], ['will', 'q'], ['visit', 'v'], ['grandma', 'x'], ['tomorrow', 'q']],
        [['There', 's'], ['is', 'v'], ['a', 'x'], ['cat', 'x'], ['on', 'q'], ['the', 'x'], ['sofa', 'x']],
        [['My', 's'], ['dad', 's'], ['cooks', 'v'], ['dinner', 'x'], ['every', 'q'], ['day', 'q']],
        [['These', 's'], ['are', 'v'], ['my', 'x'], ['new', 'x'], ['shoes', 'x']],
        [['Did', 'q'], ['you', 's'], ['clean', 'v'], ['your', 'x'], ['room', 'x']],
        [['My', 's'], ['mom', 's'], ['is', 'v'], ['washing', 'v'], ['the', 'x'], ['dishes', 'x']],
        [['The', 's'], ['dogs', 's'], ['are', 'v'], ['running', 'v'], ['in', 'q'], ['the', 'x'], ['park', 'x']],
        [['Can', 'q'], ['you', 's'], ['help', 'v'], ['me', 'x'], ['please', 'x']],
        [['He', 's'], ['was', 'v'], ['at', 'q'], ['home', 'x'], ['yesterday', 'q']],
        [['I', 's'], ['want', 'v'], ['to', 'x'], ['eat', 'v'], ['lunch', 'x']],
        [['The', 's'], ['cat', 's'], ['is', 'v'], ['sleeping', 'v'], ['under', 'q'], ['the', 'x'], ['desk', 'x']],
        [['We', 's'], ['are', 'v'], ['going', 'v'], ['to', 'x'], ['the', 'x'], ['zoo', 'x']],
        [['She', 's'], ['can', 'q'], ['speak', 'v'], ['English', 'x'], ['very', 'q'], ['well', 'q']],
        [['My', 's'], ['brother', 's'], ['likes', 'v'], ['to', 'x'], ['draw', 'v'], ['robots', 'x']],
        [['There', 's'], ['are', 'v'], ['two', 'x'], ['birds', 'x'], ['in', 'q'], ['the', 'x'], ['tree', 'x']],
        [['Do', 'q'], ['you', 's'], ['like', 'v'], ['ice', 'x'], ['cream', 'x']]
      ];
      const tpl = pick(r, TPL);
      if (kind === 'match') {
        const pool = [
          { l: 'My sister', r: 'plays the piano.' },
          { l: 'The cats', r: 'are sleeping.' },
          { l: 'I', r: 'like apples.' },
          { l: 'Tom and Amy', r: 'go to school.' },
          { l: 'My dad', r: 'cooks dinner.' },
          { l: 'These shoes', r: 'are mine.' },
          { l: 'The baby', r: 'is crying.' },
          { l: 'My friends', r: 'play soccer.' },
          { l: 'He', r: 'reads comic books.' },
          { l: 'We', r: 'walk to school.' },
          { l: 'The dog', r: 'runs very fast.' },
          { l: 'She', r: 'washes the dishes.' }
        ];
        const four = shuf(r, pool).slice(0, 4);
        return match(four, '주어에 맞는 서술어를 이어 보세요.');
      }
      return order(tpl, '영어는 「주어 → 동사 → 나머지」 순서로 써요. 단어 블록을 차례대로 눌러 보세요.');
    }
  };

  G.s5_match = {
    tag: 'qna', step: 5, kinds: ['match', 'mc', 'ox'],
    build(kind, r) {
      const POOL = [
        { l: 'What is your name?', r: 'My name is Mina.' },
        { l: 'Where do you live?', r: 'I live in Dongtan.' },
        { l: 'How old are you?', r: 'I am nine years old.' },
        { l: 'Do you like math?', r: "No, I don't." },
        { l: 'Can you swim?', r: 'Yes, I can.' },
        { l: 'When do you get up?', r: 'At seven.' },
        { l: 'Why are you happy?', r: 'Because it is my birthday.' },
        { l: 'Who is she?', r: 'She is my sister.' },
        { l: 'What do you like?', r: 'I like pizza.' },
        { l: 'Where is my bag?', r: 'It is under the desk.' },
        { l: 'How are you?', r: "I'm fine, thank you." },
        { l: 'What time is it?', r: 'It is seven o\'clock.' },
        { l: 'Who is your teacher?', r: 'Mr. Kim is my teacher.' },
        { l: 'How is the weather?', r: 'It is sunny.' },
        { l: 'What is your favorite color?', r: 'My favorite color is blue.' },
        { l: 'Do you have a pet?', r: 'Yes, I have a dog.' },
        { l: 'Where are you going?', r: 'I am going to school.' },
        { l: 'When is your birthday?', r: 'It is in June.' }
      ];
      if (kind === 'match') {
        const four = shuf(r, POOL).slice(0, 4);
        return match(four, '의문사가 묻는 것(이름·장소·나이·이유)에 맞는 대답을 골라요.');
      }
      if (kind === 'ox') {
        const q = pick(r, POOL);
        const bad = pick(r, POOL.filter(x => x.r !== q.r)).r;
        const good = r() < 0.5;
        return ox(`${q.l} — ${good ? q.r : bad}`, good,
          `질문이 묻는 것에 맞는 대답이어야 해요. → ${q.l} ${q.r}`);
      }
      const q = pick(r, POOL);
      const four = shuf(r, POOL).slice(0, 4).filter(x => x.r !== q.r);
      const ch = [q.r, ...four.map(x => x.r)];
      return mc({
        stem: `${q.l} — ___`, ask: '질문에 어울리는 대답을 고르세요.',
        choices: ch, answer: 0, audio: q.l + ' ' + q.r,
        why: `${q.l} 에는 ${q.r} 라고 답해요. 질문이 묻는 것에 맞춰 대답해요.`
      });
    }
  };

  /* ============================================================
     2026-12 확장 — 새 단원 생성기 (Step 0~5)
     ============================================================ */

  function ingOf(v) {
    const SPEC = { swim: 'swimming', run: 'running', stop: 'stopping', sit: 'sitting', get: 'getting', put: 'putting', begin: 'beginning', win: 'winning', shop: 'shopping', plan: 'planning', cut: 'cutting' };
    if (SPEC[v]) return SPEC[v];
    if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
    if (/[^e]e$/.test(v)) return v.slice(0, -1) + 'ing';
    return v + 'ing';
  }
  const cap = t => String(t).charAt(0).toUpperCase() + String(t).slice(1);
  function allPast() {
    const a = IRREG.map(x => ({ b: x.b, p: x.p, o: x.o }));
    REG_VB.forEach(x => { x.o.forEach(o => a.push({ b: x.b, p: x.p, o: o })); });
    return a;
  }

  /* ---------- Step 0 확장 ---------- */
  G.s0_dem = {
    tag: 'dem_basic', step: 0, kinds: ['mc', 'ox', 'fix'],
    build(kind, r) {
      const N = [
        ['book', '책', '📕'], ['bag', '가방', '🎒'], ['cat', '고양이', '🐱'], ['ball', '공', '⚽'],
        ['cup', '컵', '🥛'], ['hat', '모자', '🧢'], ['robot', '로봇', '🤖'], ['kite', '연', '🪁'],
        ['apple', '사과', '🍎'], ['pencil', '연필', '✏️'], ['toy', '장난감', '🧸'], ['sticker', '스티커', '⭐']
      ];
      const near = r() < 0.5, one = r() < 0.55;
      const n = pick(r, N);
      const dw = one ? (near ? 'This' : 'That') : (near ? 'These' : 'Those');
      const other = one ? (near ? 'That' : 'This') : (near ? 'Those' : 'These');
      const be = one ? 'is' : 'are';
      const badBe = one ? 'are' : 'is';
      const noun = one ? n[0] : n[0] + 's';
      const ctx = (near ? '가까이' : '멀리') + ' 있는 ' + n[1] + (one ? ' 하나' : ' 여러 개');
      if (kind === 'mc') {
        const ch = ['This', 'That', 'These', 'Those'];
        return mc({
          pic: n[2], stem: `___ ${be} my ${noun}`, ko: `(${ctx}) 내 ${n[1]}`,
          ask: '괄호 설명에 맞는 말을 고르세요.', choices: ch, answer: ch.indexOf(dw),
          audio: `${dw} ${be} my ${noun}`,
          why: `${ctx}은 ${dw} ${be} my ${noun}이에요. 가까우면 this/these, 멀면 that/those, 하나면 this/that, 여러 개면 these/those를 써요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${good ? dw : other} ${be} my ${noun}`, good,
          `(${ctx}) → ${dw} ${be} my ${noun}. ${near ? '가까이' : '멀리'} 있는 것은 ${dw}로 말해요.`,
          { pic: n[2], ko: ctx + ' 내 ' + n[1] });
      }
      return fix([W(dw), W(badBe), W('my'), W(noun)], 1, be, ['is', 'are', 'am'],
        `${one ? '하나' : '여러 개'}를 가리키는 ${dw} 뒤에는 ${be}를 써요. ${badBe} → ${be}`);
    }
  };

  G.s0_poss = {
    tag: 'possess_adj', step: 0, kinds: ['mc', 'ox', 'fix', 'match'],
    build(kind, r) {
      const N = [['bag', '가방', '🎒'], ['book', '책', '📕'], ['ball', '공', '⚽'], ['hat', '모자', '🧢'],
        ['toy', '장난감', '🧸'], ['cup', '컵', '🥛'], ['pencil', '연필', '✏️'], ['robot', '로봇', '🤖'], ['bike', '자전거', '🚲'],
        ['watch', '시계', '⌚'], ['jacket', '재킷', '🧥'], ['doll', '인형', '🪆'], ['cap', '야구모자', '🧢'], ['kite', '연', '🪁'],
        ['umbrella', '우산', '☂️'], ['sticker', '스티커', '⭐']];
      const PR = [{ ko: '나의', pr: 'my' }, { ko: '너의', pr: 'your' }, { ko: '그의', pr: 'his' }, { ko: '그녀의', pr: 'her' }];
      const n = pick(r, N);
      const k = pick(r, KIDS);
      const usePerson = r() < 0.5;
      const own = usePerson ? { ko: k.ko + '의', pr: k.g === 'm' ? 'his' : 'her' } : pick(r, PR);
      const wrong = PR.filter(x => x.pr !== own.pr)[0].pr;
      const ch = PR.map(x => x.pr);
      if (kind === 'mc') {
        return mc({
          pic: usePerson ? k.e : '', stem: `This is ___ ${n[0]}.`, ko: `${own.ko} ${n[1]}`,
          ask: '괄호 뜻에 맞는 말을 고르세요.', choices: ch, answer: ch.indexOf(own.pr),
          audio: `${own.pr} ${n[0]}`,
          why: `${own.ko} ${n[1]} → ${own.pr} ${n[0]}. 나의 것은 my, 너의 것은 your, 남자(그)의 것은 his, 여자의 것은 her를 써요.`
        });
      }
      if (kind === 'ox') {
        const color = pick(r, ['red', 'blue', 'green', 'yellow', 'black', 'white', 'pink', 'brown']);
        const good = r() < 0.5;
        return ox(`${cap(good ? own.pr : wrong)} ${n[0]} is ${color}.`, good,
          `(${own.ko} ${n[1]}) → ${own.pr} ${n[0]}. ${wrong}가 아니라 ${own.pr}를 써요.`,
          { ko: own.ko + ' ' + n[1] });
      }
      if (kind === 'match') {
        const b2 = pick(r, BOYS), g2 = pick(r, GIRLS);
        const m1 = pick(r, N), m2 = pick(r, N), m3 = pick(r, N), m4 = pick(r, N);
        return match([
          { l: `👦 ${b2.n}의 ${m1[1]}`, r: `his ${m1[0]}` },
          { l: `👧 ${g2.n}의 ${m2[1]}`, r: `her ${m2[0]}` },
          { l: `🙋 나의 ${m3[1]}`, r: `my ${m3[0]}` },
          { l: `👉 너의 ${m4[1]}`, r: `your ${m4[0]}` }
        ], '나의 것은 my, 너의 것은 your, 남자(그)의 것은 his, 여자의 것은 her예요.');
      }
      return fix([W('This'), W('is'), W(wrong), W(n[0])], 2, own.pr, ch,
        `${own.ko} ${n[1]} → ${own.pr} ${n[0]}. ${wrong} → ${own.pr}`);
    }
  };

  G.s0_adj = {
    tag: 'adjective_basic', step: 0, kinds: ['mc', 'ox', 'fix'],
    build(kind, r) {
      const A = [
        { w: 'big', ko: '커요', opp: 'small', s: 'The elephant', sko: '코끼리' },
        { w: 'small', ko: '작아요', opp: 'big', s: 'The ant', sko: '개미' },
        { w: 'long', ko: '길어요', opp: 'short', s: 'The snake', sko: '뱀' },
        { w: 'short', ko: '짧아요', opp: 'long', s: 'The ruler', sko: '자' },
        { w: 'tall', ko: '키가 커요', opp: 'short', s: 'The giraffe', sko: '기린' },
        { w: 'fast', ko: '빨라요', opp: 'slow', s: 'The rabbit', sko: '토끼' },
        { w: 'slow', ko: '느려요', opp: 'fast', s: 'The turtle', sko: '거북이' },
        { w: 'hot', ko: '뜨거워요', opp: 'cold', s: 'The soup', sko: '수프' },
        { w: 'cold', ko: '차가워요', opp: 'hot', s: 'The ice cream', sko: '아이스크림' },
        { w: 'happy', ko: '행복해요', opp: 'sad', s: 'The baby', sko: '아기' },
        { w: 'new', ko: '새것이에요', opp: 'old', s: 'The bike', sko: '자전거' },
        { w: 'clean', ko: '깨끗해요', opp: 'dirty', s: 'The room', sko: '방' },
        { w: 'soft', ko: '부드러워요', opp: 'hard', s: 'The pillow', sko: '베개' },
        { w: 'hard', ko: '딱딱해요', opp: 'soft', s: 'The rock', sko: '돌' },
        { w: 'heavy', ko: '무거워요', opp: 'light', s: 'The box', sko: '상자' },
        { w: 'cute', ko: '귀여워요', opp: 'scary', s: 'The puppy', sko: '강아지' },
        { w: 'big', ko: '커요', opp: 'small', s: 'The bear', sko: '곰' },
        { w: 'big', ko: '커요', opp: 'small', s: 'The bus', sko: '버스' },
        { w: 'small', ko: '작아요', opp: 'big', s: 'The mouse', sko: '쥐' },
        { w: 'small', ko: '작아요', opp: 'big', s: 'The bug', sko: '벌레' },
        { w: 'long', ko: '길어요', opp: 'short', s: 'The train', sko: '기차' },
        { w: 'tall', ko: '키가 커요', opp: 'short', s: 'The tree', sko: '나무' },
        { w: 'fast', ko: '빨라요', opp: 'slow', s: 'The car', sko: '자동차' },
        { w: 'slow', ko: '느려요', opp: 'fast', s: 'The snail', sko: '달팽이' },
        { w: 'hot', ko: '뜨거워요', opp: 'cold', s: 'The coffee', sko: '커피' },
        { w: 'cold', ko: '차가워요', opp: 'hot', s: 'The snow', sko: '눈' },
        { w: 'happy', ko: '행복해요', opp: 'sad', s: 'The girl', sko: '소녀' },
        { w: 'new', ko: '새것이에요', opp: 'old', s: 'The phone', sko: '전화기' },
        { w: 'clean', ko: '깨끗해요', opp: 'dirty', s: 'The shirt', sko: '셔츠' },
        { w: 'soft', ko: '부드러워요', opp: 'hard', s: 'The blanket', sko: '담요' },
        { w: 'cute', ko: '귀여워요', opp: 'scary', s: 'The kitten', sko: '새끼 고양이' },
        { w: 'heavy', ko: '무거워요', opp: 'light', s: 'The rock', sko: '돌' }
      ];
      const a = pick(r, A);
      if (kind === 'mc') {
        const pool = [];
        A.forEach(x => { if (x.w !== a.w && x.w !== a.opp && pool.indexOf(x.w) < 0) pool.push(x.w); });
        const ch = shuf(r, [a.w, a.opp].concat(shuf(r, pool).slice(0, 2)));
        return mc({
          stem: `${a.s} is ___.`, ko: `${a.sko}는 ${a.ko}`,
          ask: '괄호 뜻에 맞는 형용사를 고르세요.', choices: ch, answer: ch.indexOf(a.w),
          audio: `${a.s} is ${a.w}`,
          why: `${a.sko}는 ${a.ko} → ${a.s} is ${a.w}. 반대말은 ${a.opp}예요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${a.s} is ${good ? a.w : a.opp}.`, good,
          `(${a.sko}는 ${a.ko}) → ${a.s} is ${a.w}. ${a.opp}는 반대말이에요.`,
          { ko: `${a.sko}는 ${a.ko}` });
      }
      const sWords = a.s.split(' ');
      const ws = sWords.map(w => W(w)).concat([W('is'), W(a.opp)]);
      return fix(ws, ws.length - 1, a.w, [a.w, a.opp, a.w + 'ly'],
        `(${a.sko}는 ${a.ko}) → ${a.s} is ${a.w}. ${a.opp} → ${a.w}`);
    }
  };

  G.s0_prepb = {
    tag: 'prep_basic', step: 0, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const P = [
        { p: 'in', o: 'the box', pic: '🐱', ko: '고양이가 상자 안에 있어요', s: 'The cat is' },
        { p: 'on', o: 'the desk', pic: '📕', ko: '책이 책상 위에 있어요', s: 'The book is' },
        { p: 'under', o: 'the table', pic: '🐶', ko: '강아지가 탁자 아래에 있어요', s: 'The dog is' },
        { p: 'in', o: 'the bag', pic: '✏️', ko: '연필이 가방 안에 있어요', s: 'The pencil is' },
        { p: 'on', o: 'the sofa', pic: '🐱', ko: '고양이가 소파 위에 있어요', s: 'The cat is' },
        { p: 'under', o: 'the bed', pic: '🧸', ko: '장난감이 침대 아래에 있어요', s: 'The toy is' },
        { p: 'in', o: 'the fridge', pic: '🥛', ko: '우유가 냉장고 안에 있어요', s: 'The milk is' },
        { p: 'on', o: 'the plate', pic: '🍎', ko: '사과가 접시 위에 있어요', s: 'The apple is' },
        { p: 'under', o: 'the chair', pic: '⚽', ko: '공이 의자 아래에 있어요', s: 'The ball is' },
        { p: 'in', o: 'the water', pic: '🐟', ko: '물고기가 물 속에 있어요', s: 'The fish is' },
        { p: 'on', o: 'the wall', pic: '🕐', ko: '시계가 벽에 걸려 있어요', s: 'The clock is' },
        { p: 'under', o: 'the sofa', pic: '🧢', ko: '모자가 소파 아래에 있어요', s: 'The hat is' },
        { p: 'in', o: 'the garden', pic: '🐶', ko: '강아지가 정원에 있어요', s: 'The dog is' },
        { p: 'in', o: 'the tree', pic: '🐦', ko: '새가 나무 위에 있어요', s: 'The bird is' },
        { p: 'on', o: 'the table', pic: '🥛', ko: '컵이 탁자 위에 있어요', s: 'The cup is' },
        { p: 'under', o: 'the bed', pic: '👟', ko: '운동화가 침대 아래에 있어요', s: 'The shoe is' },
        { p: 'under', o: 'the pillow', pic: '📕', ko: '책이 베개 아래에 있어요', s: 'The book is' },
        { p: 'in', o: 'the cup', pic: '🧃', ko: '주스가 컵 안에 있어요', s: 'The juice is' },
        { p: 'on', o: 'the wall', pic: '🖼️', ko: '그림이 벽에 걸려 있어요', s: 'The picture is' },
        { p: 'under', o: 'the chair', pic: '🐱', ko: '고양이가 의자 아래에 있어요', s: 'The cat is' },
        { p: 'on', o: 'the shelf', pic: '🤖', ko: '로봇이 선반 위에 있어요', s: 'The robot is' },
        { p: 'in', o: 'the box', pic: '⚽', ko: '공이 상자 안에 있어요', s: 'The ball is' },
        { p: 'under', o: 'the blanket', pic: '🧸', ko: '곰인형이 담요 아래에 있어요', s: 'The bear is' },
        { p: 'on', o: 'the plate', pic: '🥄', ko: '숟가락이 접시 위에 있어요', s: 'The spoon is' },
        { p: 'in', o: 'the cup', pic: '🥛', ko: '우유가 컵 안에 있어요', s: 'The milk is' },
        { p: 'in', o: 'the sky', pic: '🪁', ko: '연이 하늘에 있어요', s: 'The kite is' },
        { p: 'under', o: 'the desk', pic: '🐶', ko: '강아지가 책상 아래에 있어요', s: 'The dog is' },
        { p: 'on', o: 'the book', pic: '✏️', ko: '연필이 책 위에 있어요', s: 'The pencil is' },
        { p: 'in', o: 'the basket', pic: '🐱', ko: '고양이가 바구니 안에 있어요', s: 'The cat is' },
        { p: 'on', o: 'the chair', pic: '🧢', ko: '모자가 의자 위에 있어요', s: 'The hat is' }
      ];
      const t = pick(r, P);
      const ch = ['in', 'on', 'under'];
      const wrong = ch.filter(x => x !== t.p)[0];
      if (kind === 'mc') {
        return mc({
          pic: t.pic, stem: `${t.s} ___ ${t.o}.`, ko: t.ko,
          ask: '괄호 뜻에 맞는 말을 고르세요.', choices: ch, answer: ch.indexOf(t.p),
          audio: `${t.s} ${t.p} ${t.o}`,
          why: `${t.ko} → ${t.p}. in은 안에, on은 위에, under는 아래에예요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`${t.s} ${good ? t.p : wrong} ${t.o}.`, good,
          `(${t.ko}) → ${t.p}. ${wrong}가 아니라 ${t.p}를 써요.`, { pic: t.pic, ko: t.ko });
      }
      if (kind === 'order') {
        return order([[t.s.split(' ')[0], 's'], [t.s.split(' ')[1], 'v'], [t.p, 'q']].concat(t.o.split(' ').map(w => [w, 'x'])),
          `${t.s} ${t.p} ${t.o}. 순서예요.`);
      }
      const sw = t.s.split(' ').map(w => W(w));
      return fix(sw.concat([W(wrong)]).concat(t.o.split(' ').map(w => W(w))), sw.length, t.p, ch,
        `(${t.ko}) → ${t.p}. ${wrong} → ${t.p}`);
    }
  };

  /* ---------- Step 1 확장 ---------- */
  G.s1_vb = {
    tag: 'verb_basic', step: 1, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const SUBS = [['I', false], ['You', false], ['We', false], ['They', false], ['He', true], ['She', true],
        ['The dog', true], ['My dad', true], ['Tom', true], ['Mina', true], ['The boys', false], ['My friends', false]];
      const sub = pick(r, SUBS);
      const v = pick(r, VB);
      const obj = pick(r, v.objs);
      const good = sub[1] ? v.s : v.b;
      const bad = sub[1] ? v.b : v.s;
      const ch = [v.b, v.s, v.ing];
      if (kind === 'mc') {
        return mc({
          stem: `${sub[0]} ___ ${obj} every day.`,
          ask: '빈칸에 알맞은 동사를 고르세요.', choices: ch, answer: ch.indexOf(good),
          audio: `${sub[0]} ${good} ${obj} every day`,
          why: `${sub[0]}는 ${sub[1] ? '한 사람(3인칭 단수)' : 'I·You·We·They'}라서 ${good}를 써요. ${sub[1] ? '3인칭 단수면 동사 뒤에 -s를 붙여요.' : '-s를 붙이지 않아요.'}`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        return ox(`${sub[0]} ${ok ? good : bad} ${obj} every day.`, ok,
          `${sub[0]}에는 ${good}를 써요. ${sub[1] ? '한 사람이 주어면 동사에 -s(-es)를 붙여요.' : 'I·You·We·They 뒤에는 동사원형을 써요.'}`);
      }
      if (kind === 'order') {
        return order([[sub[0], 's'], [good, 'v']].concat(obj.split(' ').map(w => [w, 'x'])).concat([['every', 'q'], ['day', 'q']]),
          `${sub[0]} ${good} ${obj} every day. 순서예요.`);
      }
      const ws = [W(sub[0]), W(bad)].concat(obj.split(' ').map(w => W(w)));
      return fix(ws, 1, good, ch, `${sub[0]}에는 ${good}. ${bad} → ${good}`);
    }
  };

  G.s1_imp = {
    tag: 'imperative', step: 1, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const IMP = [
        { k: 'l', body: 'go to the park', ko: '공원에 가자' },
        { k: 'l', body: 'play soccer', ko: '축구하자' },
        { k: 'l', body: 'eat lunch', ko: '점심 먹자' },
        { k: 'l', body: 'read a book', ko: '책을 읽자' },
        { k: 'l', body: 'clean the room', ko: '방을 청소하자' },
        { k: 'l', body: 'watch a movie', ko: '영화 보자' },
        { k: 'l', body: 'go to the zoo', ko: '동물원에 가자' },
        { k: 'l', body: 'make a cake', ko: '케이크를 만들자' },
        { k: 'l', body: 'play in the snow', ko: '눈에서 놀자' },
        { k: 'l', body: 'take a picture', ko: '사진 찍자' },
        { k: 'l', body: 'sing a song', ko: '노래 부르자' },
        { k: 'l', body: 'wash our hands', ko: '손 씻자' },
        { k: 'l', body: 'have lunch together', ko: '같이 점심 먹자' },
        { k: 'l', body: 'go home', ko: '집에 가자' },
        { k: 'l', body: 'do our homework', ko: '숙제하자' },
        { k: 'd', body: 'run in the hall', ko: '복도에서 뛰지 마' },
        { k: 'd', body: 'touch the stove', ko: '난로를 만지지 마' },
        { k: 'd', body: 'eat too much candy', ko: '사탕을 너무 많이 먹지 마' },
        { k: 'd', body: 'open the door', ko: '문을 열지 마' },
        { k: 'd', body: 'play with fire', ko: '불장난하지 마' },
        { k: 'd', body: 'jump on the bed', ko: '침대에서 뛰지 마' },
        { k: 'd', body: 'wake the baby', ko: '아기를 깨우지 마' },
        { k: 'd', body: 'be late for school', ko: '학교에 늦지 마' },
        { k: 'd', body: 'shout in class', ko: '수업 시간에 소리치지 마' },
        { k: 'd', body: 'cross the street alone', ko: '혼자 길을 건너지 마' },
        { k: 'd', body: 'forget your bag', ko: '가방을 잊지 마' },
        { k: 'd', body: 'push your friend', ko: '친구를 밀지 마' },
        { k: 'd', body: 'watch TV too late', ko: 'TV를 너무 늦게 보지 마' }
      ];
      const t = pick(r, IMP);
      const head = t.k === 'l' ? "Let's" : "Don't";
      const wrongHead = t.k === 'l' ? "Don't" : "Let's";
      const first = t.body.split(' ')[0];
      const badBody = p3(first) + ' ' + t.body.split(' ').slice(1).join(' ');
      const ch = ["Let's", "Don't", 'Not', 'Do'];
      if (kind === 'mc') {
        return mc({
          stem: `___ ${t.body}.`, ko: t.ko, ask: '괄호 뜻에 맞는 말을 고르세요.',
          choices: ch, answer: ch.indexOf(head), audio: `${head} ${t.body}`,
          why: `${t.ko} → ${head} ${t.body}. 함께 하자는 말은 Let's, 하지 말라는 말은 Don't로 시작해요.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        if (!ok) {
          return ox(`${head} ${badBody}.`, false,
            `${head} 뒤에는 동사원형! ${badBody}가 아니라 ${t.body}를 써요.`);
        }
        const useOther = r() < 0.4;
        return ox(`${useOther ? wrongHead : head} ${t.body}.`, useOther ? false : true,
          `(${t.ko}) → ${head} ${t.body}. ${useOther ? '반대말을 썼어요.' : '바르게 썼어요.'}`);
      }
      if (kind === 'order') {
        return order([[head, 'q']].concat(t.body.split(' ').map(w => [w, 'v'])), `${head} ${t.body}. 순서예요.`);
      }
      if (r() < 0.5) {
        return fix([W(t.k === 'l' ? 'Lets' : 'Dont')].concat(t.body.split(' ').map(w => W(w))), 0, head,
          ["Let's", "Don't", 'Do'],
          `함께 하자는 말은 Let's, 하지 말라는 말은 Don't로 써요. → ${head} ${t.body}.`);
      }
      return fix([W(head), W(badBody.split(' ')[0])].concat(badBody.split(' ').slice(1).map(w => W(w))), 1, first,
        [first, p3(first), first + 'ing'],
        `${head} 뒤에는 동사원형 ${first}를 써요. ${badBody} → ${t.body}`);
    }
  };

  G.s1_there = {
    tag: 'there_is', step: 1, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const T = [
        { one: true, what: 'a cat', where: 'on the sofa', ko: '소파 위에 고양이가 있어요' },
        { one: true, what: 'a book', where: 'on the desk', ko: '책상 위에 책이 있어요' },
        { one: true, what: 'a dog', where: 'in the garden', ko: '정원에 강아지가 있어요' },
        { one: true, what: 'an apple', where: 'in the bag', ko: '가방 안에 사과가 있어요' },
        { one: true, what: 'a bird', where: 'in the tree', ko: '나무 위에 새가 있어요' },
        { one: true, what: 'a clock', where: 'on the wall', ko: '벽에 시계가 있어요' },
        { one: true, what: 'a computer', where: 'in my room', ko: '내 방에 컴퓨터가 있어요' },
        { one: true, what: 'a pen', where: 'on the desk', ko: '책상 위에 펜이 있어요' },
        { one: true, what: 'a toy', where: 'in the box', ko: '상자 안에 장난감이 있어요' },
        { one: true, what: 'a tree', where: 'in the garden', ko: '정원에 나무가 있어요' },
        { one: true, what: 'a bus', where: 'on the road', ko: '길에 버스가 있어요' },
        { one: true, what: 'a fish', where: 'in the water', ko: '물 속에 물고기가 있어요' },
        { one: true, what: 'a picture', where: 'on the wall', ko: '벽에 그림이 있어요' },
        { one: false, what: 'two cats', where: 'under the table', ko: '탁자 아래에 고양이 두 마리가 있어요' },
        { one: false, what: 'many books', where: 'on the shelf', ko: '선반에 책이 많이 있어요' },
        { one: false, what: 'three birds', where: 'in the tree', ko: '나무 위에 새 세 마리가 있어요' },
        { one: false, what: 'some cookies', where: 'in the box', ko: '상자 안에 쿠키가 좀 있어요' },
        { one: false, what: 'two dogs', where: 'in the park', ko: '공원에 강아지 두 마리가 있어요' },
        { one: false, what: 'five pens', where: 'on the desk', ko: '책상 위에 펜 다섯 자루가 있어요' },
        { one: false, what: 'three cars', where: 'on the road', ko: '길에 자동차 세 대가 있어요' },
        { one: false, what: 'many flowers', where: 'in the garden', ko: '정원에 꽃이 많이 있어요' },
        { one: false, what: 'four chairs', where: 'in the room', ko: '방에 의자 네 개가 있어요' },
        { one: false, what: 'two birds', where: 'on the roof', ko: '지붕 위에 새 두 마리가 있어요' },
        { one: false, what: 'some milk', where: 'in the cup', ko: '컵 안에 우유가 좀 있어요' }
      ];
      const t = pick(r, T);
      const be = t.one ? 'is' : 'are';
      const badBe = t.one ? 'are' : 'is';
      const ch = ['is', 'are'];
      if (kind === 'mc') {
        return mc({
          stem: `There ___ ${t.what} ${t.where}.`, ko: t.ko,
          ask: '빈칸에 알맞은 말을 고르세요.', choices: ch, answer: ch.indexOf(be),
          audio: `There ${be} ${t.what} ${t.where}`,
          why: `${t.ko} → There ${be} ${t.what}. ${t.one ? '하나면 There is' : '여러 개면 There are'}를 써요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`There ${good ? be : badBe} ${t.what} ${t.where}.`, good,
          `(${t.ko}) → There ${be} ${t.what}. ${badBe} → ${be}`, { ko: t.ko });
      }
      if (kind === 'order') {
        return order([['There', 's'], [be, 'v']].concat(t.what.split(' ').map(w => [w, 'x'])).concat(t.where.split(' ').map(w => [w, 'q'])),
          `There ${be} ${t.what} ${t.where}. 순서예요.`);
      }
      return fix([W('There'), W(badBe)].concat(t.what.split(' ').map(w => W(w))), 1, be, ch,
        `(${t.ko}) → There ${be} ${t.what}. ${badBe} → ${be}`);
    }
  };

  G.s1_possp = {
    tag: 'possess_pron', step: 1, kinds: ['mc', 'ox', 'fix', 'match'],
    build(kind, r) {
      const OW = [
        { adj: 'my', pr: 'mine', ko: '나의' }, { adj: 'your', pr: 'yours', ko: '너의' },
        { adj: 'his', pr: 'his', ko: '그의' }, { adj: 'her', pr: 'hers', ko: '그녀의' },
        { adj: 'our', pr: 'ours', ko: '우리의' }, { adj: 'their', pr: 'theirs', ko: '그들의' }
      ];
      const OBJ = [['bag', '가방'], ['book', '책'], ['pencil', '연필'], ['ball', '공'], ['hat', '모자'],
        ['toy', '장난감'], ['cup', '컵'], ['bike', '자전거'], ['robot', '로봇'], ['umbrella', '우산']];
      const o = pick(r, OW);
      const ob = pick(r, OBJ);
      const ALL_PR = OW.map(x => x.pr);
      const sent = `This ${ob[0]} is ${o.pr}.`;
      if (kind === 'match') {
        const four = shuf(r, OW).slice(0, 4);
        return match(four.map(x => ({ l: `${x.adj} ${pick(r, OBJ)[0]}`, r: x.pr })),
          'my book → mine, your book → yours처럼 「~의 것」은 소유대명사로 한 단어예요.');
      }
      if (kind === 'mc') {
        const others = ALL_PR.filter(x => x !== o.pr);
        const ch = shuf(r, [o.pr].concat(shuf(r, others).slice(0, 3)));
        return mc({
          stem: `This ${ob[0]} is ___.`, ko: `(${o.ko} ${ob[1]})`,
          ask: '「~의 것」에 맞는 말을 고르세요.', choices: ch, answer: ch.indexOf(o.pr),
          audio: sent,
          why: `${o.ko} ${ob[1]} → ${o.pr}. my book → mine처럼 「~의 것」만 말할 때는 mine·yours·his·hers를 써요.`
        });
      }
      if (kind === 'ox') {
        const good = r() < 0.5;
        return ox(`That ${ob[0]} is ${good ? o.pr : o.adj}.`, good,
          `(${o.ko} ${ob[1]}) → That ${ob[0]} is ${o.pr}. ${o.adj} 뒤에는 꼭 명사가 와야 해요.`,
          { ko: o.ko + ' ' + ob[1] });
      }
      return fix([W('This'), W(ob[0]), W('is'), W(o.adj)], 3, o.pr, ALL_PR,
        `${o.ko} ${ob[1]}는 ${o.pr}. ${o.adj} 뒤에 명사가 없으면 ${o.pr}를 써요.`);
    }
  };

  /* ---------- Step 2 확장 ---------- */
  G.s2_doneg = {
    tag: 'do_neg', step: 2, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const S = [['I', "don't"], ['You', "don't"], ['We', "don't"], ['They', "don't"], ['He', "doesn't"],
        ['She', "doesn't"], ['The cat', "doesn't"], ['Tom', "doesn't"], ['My dad', "doesn't"], ['The boys', "don't"]];
      const s = pick(r, S);
      const v = pick(r, VB);
      const obj = pick(r, v.objs);
      const ch = ["don't", "doesn't", "didn't"];
      const wrong = s[1] === "don't" ? "doesn't" : "don't";
      if (kind === 'mc') {
        return mc({
          stem: `${s[0]} ___ ${v.b} ${obj}.`, ask: '부정문 빈칸에 알맞은 말을 고르세요.',
          choices: ch, answer: ch.indexOf(s[1]), audio: `${s[0]} ${s[1]} ${v.b} ${obj}`,
          why: `${s[0]}는 ${s[1] === "don't" ? 'I·You·We·They' : '3인칭 단수'}라서 ${s[1]}을 써요. 뒤에는 동사원형 ${v.b}.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        if (!ok && r() < 0.5) {
          return ox(`${s[0]} ${s[1]} ${v.s} ${obj}.`, false,
            `${s[1]} 뒤에는 동사원형! ${v.s}가 아니라 ${v.b}를 써요.`);
        }
        return ox(`${s[0]} ${ok ? s[1] : wrong} ${v.b} ${obj}.`, ok,
          `${s[0]}에는 ${s[1]}. ${wrong} → ${s[1]}`);
      }
      if (kind === 'order') {
        return order([[s[0], 's'], [s[1], 'q'], [v.b, 'v']].concat(obj.split(' ').map(w => [w, 'x'])),
          `${s[0]} ${s[1]} ${v.b} ${obj}. 순서예요.`);
      }
      const ws = [W(s[0]), W(wrong), W(v.b)].concat(obj.split(' ').map(w => W(w)));
      return fix(ws, 1, s[1], ch, `${s[0]}에는 ${s[1]}. ${wrong} → ${s[1]}`);
    }
  };

  G.s2_freq = {
    tag: 'frequency', step: 2, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const ADV = [{ w: 'always', ko: '항상' }, { w: 'usually', ko: '보통' }, { w: 'often', ko: '자주' },
        { w: 'sometimes', ko: '가끔' }, { w: 'never', ko: '전혀 ~않아' }];
      const SUBS = [['I', false], ['You', false], ['We', false], ['They', false], ['He', true], ['She', true], ['Tom', true], ['The boys', false]];
      const ACTS = ['go to school', 'eat breakfast', 'play soccer', 'read books', 'watch TV', 'walk to school',
        'drink milk', 'study English', 'help Mom', 'clean the room', 'make the bed', 'ride a bike'];
      const s = pick(r, SUBS);
      const a = pick(r, ADV);
      const act = pick(r, ACTS);
      const w = act.split(' ');
      const vf = s[1] ? p3(w[0]) : w[0];
      const actTxt = [vf].concat(w.slice(1)).join(' ');
      const ch = ADV.map(x => x.w);
      if (kind === 'mc') {
        return mc({
          stem: `${s[0]} ___ ${actTxt}.`, ko: `${a.ko} ${act}`,
          ask: '괄호 뜻에 맞는 빈도부사를 고르세요.', choices: ch, answer: ch.indexOf(a.w),
          audio: `${s[0]} ${a.w} ${actTxt}`,
          why: `(${a.ko}) → ${s[0]} ${a.w} ${actTxt}. 빈도부사는 보통 일반동사 앞, be동사 뒤에 와요.`
        });
      }
      if (kind === 'ox') {
        if (r() < 0.35) {
          const be = s[1] ? 'is' : 'are';
          return ox(`${s[0]} ${be} always happy.`, true,
            `${s[0]} ${be} always happy. be동사 뒤에는 빈도부사가 와요.`);
        }
        const ok = r() < 0.5;
        return ox(`${s[0]} ${ok ? a.w + ' ' + actTxt : actTxt + ' ' + a.w}.`, ok,
          `빈도부사 ${a.w}는 일반동사 앞에 와요. → ${s[0]} ${a.w} ${actTxt}.`);
      }
      if (kind === 'order') {
        return order([[s[0], 's'], [a.w, 'q'], [vf, 'v']].concat(w.slice(1).map(x => [x, 'x'])),
          `${s[0]} ${a.w} ${actTxt}. 순서예요. (빈도부사는 동사 앞)`);
      }
      const k3 = pick(r, ['He', 'She', 'Tom', 'My dad', 'The cat']);
      const base = w[0];
      const ws = [W(k3), W(a.w), W(base)].concat(w.slice(1).map(x => W(x)));
      return fix(ws, 2, p3(base), [p3(base), base, base + 'ing'],
        `${k3}는 한 사람(3인칭 단수)이라서 동사에 -s를 붙여요. ${base} → ${p3(base)} (빈도부사는 동사 앞)`);
    }
  };

  G.s2_progq = {
    tag: 'prog_negq', step: 2, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const S = [['you', 'are', "aren't"], ['he', 'is', "isn't"], ['she', 'is', "isn't"], ['Tom', 'is', "isn't"],
        ['the cat', 'is', "isn't"], ['they', 'are', "aren't"], ['we', 'are', "aren't"], ['the boys', 'are', "aren't"],
        ['your mom', 'is', "isn't"], ['your friends', 'are', "aren't"]];
      const ACTS = [['playing', 'play', 'soccer'], ['reading', 'read', 'a book'], ['watching', 'watch', 'TV'],
        ['eating', 'eat', 'lunch'], ['cleaning', 'clean', 'the room'], ['drawing', 'draw', 'a picture'],
        ['singing', 'sing', 'a song'], ['cooking', 'cook', 'dinner'], ['studying', 'study', 'English'],
        ['washing', 'wash', 'the dishes'], ['riding', 'ride', 'a bike'], ['making', 'make', 'a cake'],
        ['running', 'run', 'in the park'], ['swimming', 'swim', 'in the pool'], ['sleeping', 'sleep', 'on the sofa'],
        ['writing', 'write', 'a letter'], ['eating', 'eat', 'breakfast'], ['watching', 'watch', 'a movie']];
      const s = pick(r, S);
      const a = pick(r, ACTS);
      const badBe = s[1] === 'is' ? 'are' : 'is';
      const chQ = ['Am', 'Is', 'Are', 'Do'];
      if (kind === 'mc') {
        if (r() < 0.5) {
          return mc({
            stem: `___ ${s[0]} ${a[0]} ${a[2]}?`, ask: '의문문 빈칸에 알맞은 말을 고르세요.',
            choices: chQ, answer: chQ.indexOf(cap(s[1])), audio: `${cap(s[1])} ${s[0]} ${a[0]} ${a[2]}?`,
            why: `지금 하고 있는 일을 묻는 말은 「be동사 + 주어 + -ing」. ${s[0]}에는 ${s[1]}.`
          });
        }
        const nch = ["isn't", "aren't", "don't", "doesn't"];
        return mc({
          stem: `${cap(s[0])} ___ ${a[0]} ${a[2]}.`, ko: `${cap(s[0])}는 지금 ${a[2]}하는 중이 아니에요`,
          ask: '부정문 빈칸에 알맞은 말을 고르세요.', choices: nch, answer: nch.indexOf(s[2]),
          audio: `${cap(s[0])} ${s[2]} ${a[0]} ${a[2]}`,
          why: `현재진행형 부정은 「be동사 + not + -ing」. ${s[0]}에는 ${s[2]}.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        if (!ok && r() < 0.5) {
          return ox(`${cap(s[0])} ${s[1]} ${a[1]} ${a[2]}.`, false,
            `지금 하는 일은 -ing! ${a[1]}가 아니라 ${a[0]}를 써요.`);
        }
        return ox(`${cap(s[0])} ${ok ? s[1] : badBe} ${a[0]} ${a[2]}.`, ok,
          `${s[0]}에는 ${s[1]}를 써요. ${badBe} → ${s[1]}`);
      }
      if (kind === 'order') {
        return order([[cap(s[1]), 'q'], [s[0], 's'], [a[0], 'v']].concat(a[2].split(' ').map(w => [w, 'x'])),
          `${cap(s[1])} ${s[0]} ${a[0]} ${a[2]}? 순서예요. (be동사를 주어 앞으로)`);
      }
      return fix([W(cap(s[0])), W(badBe), W(a[0])].concat(a[2].split(' ').map(w => W(w))), 1, s[1], ['am', 'is', 'are'],
        `${s[0]}에 맞는 be동사는 ${s[1]}예요. ${badBe} → ${s[1]}`);
    }
  };

  /* ---------- Step 3 확장 ---------- */
  G.s3_reg = {
    tag: 'past_reg', step: 3, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const V = pick(r, REG_VB);
      const obj = pick(r, V.o);
      const who = pick(r, ['I', 'He', 'She', 'They', 'We', 'Tom', 'Mina', 'My dad', 'The boys']);
      const time = pick(r, ['yesterday', 'last night', 'last Sunday', 'this morning', 'last week', 'after school']);
      const ch = [V.p, V.b, V.b + 'ing'];
      if (kind === 'mc') {
        return mc({
          stem: `${who} ___ ${obj} ${time}.`, ask: '과거를 나타내는 말을 고르세요.',
          choices: ch, answer: ch.indexOf(V.p), audio: `${who} ${V.p} ${obj} ${time}`,
          why: `${time}는 과거예요. 규칙 동사는 동사 뒤에 -ed(-d, -ied)를 붙여 ${V.b} → ${V.p}.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        return ox(`${who} ${ok ? V.p : V.b} ${obj} ${time}.`, ok,
          `${time}는 과거라서 ${V.p}를 써요. ${V.b} → ${V.p}`);
      }
      if (kind === 'order') {
        return order([[who, 's'], [V.p, 'v']].concat(obj.split(' ').map(w => [w, 'x'])).concat([[time, 'q']]),
          `${who} ${V.p} ${obj} ${time}. 순서예요.`);
      }
      const ws = [W(who), W(V.b)].concat(obj.split(' ').map(w => W(w)));
      return fix(ws, 1, V.p, ch, `과거형은 ${V.p}. ${V.b} → ${V.p}`);
    }
  };

  G.s3_didneg = {
    tag: 'past_neg', step: 3, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const v = pick(r, VB.filter(x => x.past !== x.b));
      const obj = pick(r, v.objs);
      const who = pick(r, ['I', 'He', 'She', 'They', 'We', 'Tom', 'Mina', 'My mom']);
      const time = pick(r, ['yesterday', 'last night', 'last Sunday', 'this morning', 'last week']);
      const ch = ["didn't", "don't", "doesn't"];
      if (kind === 'mc') {
        return mc({
          stem: `${who} ___ ${v.b} ${obj} ${time}.`, ask: '과거 부정문 빈칸에 알맞은 말을 고르세요.',
          choices: ch, answer: 0, audio: `${who} didn't ${v.b} ${obj} ${time}`,
          why: `과거의 부정은 주어와 상관없이 didn't를 쓰고, 뒤에는 동사원형 ${v.b}를 써요.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        return ox(`${who} didn't ${ok ? v.b : v.past} ${obj} ${time}.`, ok,
          `didn't 뒤에는 동사원형! ${v.past}가 아니라 ${v.b}를 써요.`);
      }
      if (kind === 'order') {
        return order([[who, 's'], ["didn't", 'q'], [v.b, 'v']].concat(obj.split(' ').map(w => [w, 'x'])).concat([[time, 'q']]),
          `${who} didn't ${v.b} ${obj} ${time}. 순서예요.`);
      }
      const ws = [W(who), W("didn't"), W(v.past)].concat(obj.split(' ').map(w => W(w)));
      return fix(ws, 2, v.b, [v.b, v.past, v.b + 'ing'],
        `didn't가 이미 과거를 나타내요. 뒤에는 동사원형 ${v.b}. ${v.past} → ${v.b}`);
    }
  };

  G.s3_mix = {
    tag: 'past_reg', step: 3, kinds: ['mc', 'ox', 'fix'],
    build(kind, r) {
      const ALL = allPast();
      const it = pick(r, ALL);
      const who = pick(r, ['I', 'He', 'She', 'They', 'We', 'Tom', 'Mina', 'My dad']);
      const time = pick(r, ['yesterday', 'last night', 'last Sunday', 'this morning', 'last week']);
      const bad = it.p === it.b + 'ed' ? it.b + 'ing' : it.b + 'ed';
      const ch = [it.p, bad, it.b];
      if (kind === 'mc') {
        return mc({
          stem: `${who} ___ ${it.o} ${time}.`, ask: '과거형으로 알맞은 말을 고르세요.',
          choices: ch, answer: 0, audio: `${who} ${it.p} ${it.o} ${time}`,
          why: `${it.b}의 과거형은 ${it.p}예요. ${bad}라고 쓰지 않아요.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        return ox(`${who} ${ok ? it.p : bad} ${it.o} ${time}.`, ok,
          `${it.b} → ${it.p}. ${ok ? '바르게 썼어요.' : bad + '는 틀린 모양이에요.'}`);
      }
      const ws = [W(who), W(bad)].concat(it.o.split(' ').map(w => W(w)));
      return fix(ws, 1, it.p, [it.p, bad, it.b], `${it.b} → ${it.p}. ${bad} → ${it.p}`);
    }
  };

  /* ---------- Step 4 확장 ---------- */
  G.s4_can = {
    tag: 'can_modal', step: 4, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const SUB = [
        { e: 'I', t: '나는' }, { e: 'You', t: '너는' }, { e: 'He', t: '그는' }, { e: 'She', t: '그녀는' },
        { e: 'We', t: '우리는' }, { e: 'They', t: '그들은' }, { e: 'Tom', t: '톰은' }, { e: 'Mina', t: '미나는' },
        { e: 'My dad', t: '아빠는' }, { e: 'My friends', t: '내 친구들은' }
      ];
      const ACT = [
        { e: 'swim', t: '수영할 수 있어요' },
        { e: 'speak English', t: '영어를 말할 수 있어요' },
        { e: 'ride a bike', t: '자전거를 탈 수 있어요' },
        { e: 'play the piano', t: '피아노를 칠 수 있어요' },
        { e: 'cook noodles', t: '라면을 끓일 수 있어요' },
        { e: 'run fast', t: '빨리 달릴 수 있어요' },
        { e: 'jump high', t: '높이 뛸 수 있어요' },
        { e: 'open the window', t: '창문을 열 수 있어요' },
        { e: 'climb the tree', t: '나무에 오를 수 있어요' },
        { e: 'make a cake', t: '케이크를 만들 수 있어요' },
        { e: 'dance well', t: '춤을 잘 출 수 있어요' },
        { e: 'draw a picture', t: '그림을 그릴 수 있어요' },
        { e: 'sing songs', t: '노래를 부를 수 있어요' },
        { e: 'read English books', t: '영어책을 읽을 수 있어요' },
        { e: 'count to ten', t: '10까지 셀 수 있어요' },
        { e: 'swim very well', t: '수영을 아주 잘할 수 있어요' },
        { e: 'write a letter', t: '편지를 쓸 수 있어요' },
        { e: 'play baseball', t: '야구를 할 수 있어요' },
        { e: 'ride a horse', t: '말을 탈 수 있어요' },
        { e: 'speak Korean', t: '한국어를 할 수 있어요' }
      ];
      const sub = pick(r, SUB);
      const act = pick(r, ACT);
      const a = act.e;
      const ko = sub.t + ' ' + act.t;
      const f = a.split(' ')[0];
      const rest = a.split(' ').slice(1).join(' ');
      const bad = p3(f) + (rest ? ' ' + rest : '');
      const ch = ['can', 'cans', 'can to', 'to can'];
      if (kind === 'mc') {
        return mc({
          stem: `${sub.e} ___ ${a}.`, ko: ko, ask: '괄호 뜻에 맞는 말을 고르세요.',
          choices: ch, answer: 0, audio: `${sub.e} can ${a}`,
          why: `${ko} → ${sub.e} can ${a}. can은 주어가 무엇이든 모양이 그대로예요.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        return ox(`${sub.e} can ${ok ? a : bad}.`, ok,
          `can 뒤에는 동사원형! ${ok ? '바르게 썼어요.' : bad + ' → ' + a}`);
      }
      if (kind === 'order') {
        if (r() < 0.2) {
          return order(['Can', 'you', 'help', 'me', 'please'].map((w, i) => [w, i === 0 ? 'q' : i === 1 ? 's' : i === 2 ? 'v' : 'x']),
            'Can you help me, please? 순서예요. (의문문은 Can이 맨 앞)');
        }
        return order([[sub.e, 's'], ['can', 'q'], [f, 'v']].concat(rest ? rest.split(' ').map(w => [w, 'x']) : []),
          `${sub.e} can ${a}. 순서예요.`);
      }
      const ws = [W(sub.e), W('can'), W(bad.split(' ')[0])].concat(rest ? rest.split(' ').map(w => W(w)) : []);
      return fix(ws, 2, f, [f, p3(f), f + 'ing'], `can 뒤에는 동사원형 ${f}. ${bad} → ${a}`);
    }
  };

  G.s4_may = {
    tag: 'may_modal', step: 4, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const MAY = [
        { m: 'May', s: 'I', rest: 'come in', ko: '들어가도 될까요?', q: true },
        { m: 'May', s: 'I', rest: 'use your pencil', ko: '네 연필을 써도 될까요?', q: true },
        { m: 'May', s: 'I', rest: 'open the window', ko: '창문을 열어도 될까요?', q: true },
        { m: 'May', s: 'I', rest: 'have some water', ko: '물 좀 마셔도 될까요?', q: true },
        { m: 'May', s: 'I', rest: 'borrow your book', ko: '네 책을 빌려도 될까요?', q: true },
        { m: 'May', s: 'I', rest: 'ask a question', ko: '질문해도 될까요?', q: true },
        { m: 'May', s: 'I', rest: 'sit here', ko: '여기 앉아도 될까요?', q: true },
        { m: 'May', s: 'I', rest: 'go home early', ko: '일찍 집에 가도 될까요?', q: true },
        { m: 'May', s: 'I', rest: 'take a picture', ko: '사진 찍어도 될까요?', q: true },
        { m: 'May', s: 'I', rest: 'play with this toy', ko: '이 장난감 갖고 놀아도 될까요?', q: true },
        { m: 'may', s: 'You', rest: 'go now', ko: '이제 가도 돼요', q: false },
        { m: 'may', s: 'You', rest: 'sit here', ko: '여기 앉아도 돼요', q: false },
        { m: 'may', s: 'You', rest: 'eat the cake', ko: '케이크 먹어도 돼요', q: false },
        { m: 'may', s: 'She', rest: 'play outside', ko: '그녀는 밖에서 놀아도 돼요', q: false },
        { m: 'may', s: 'She', rest: 'use my pencil', ko: '그녀는 내 연필을 써도 돼요', q: false },
        { m: 'may', s: 'He', rest: 'come with us', ko: '그는 우리와 함께 가도 돼요', q: false },
        { m: 'may', s: 'They', rest: 'play outside', ko: '그들은 밖에서 놀아도 돼요', q: false },
        { m: 'may not', s: 'You', rest: 'run here', ko: '여기서 뛰면 안 돼요', q: false },
        { m: 'may not', s: 'You', rest: 'touch the stove', ko: '난로를 만지면 안 돼요', q: false },
        { m: 'may not', s: 'You', rest: 'use my phone', ko: '내 전화를 쓰면 안 돼요', q: false },
        { m: 'may not', s: 'We', rest: 'be late', ko: '우리는 늦으면 안 돼요', q: false },
        { m: 'may not', s: 'He', rest: 'go out', ko: '그는 나가면 안 돼요', q: false },
        { m: 'may not', s: 'You', rest: 'park here', ko: '여기 주차하면 안 돼요', q: false }
      ];
      const t = pick(r, MAY);
      const sent = t.q ? `${t.m} ${t.s} ${t.rest}?` : `${t.s} ${t.m} ${t.rest}.`;
      if (kind === 'mc') {
        if (t.q) {
          const ch = ['May', 'May not', 'Must', 'Am'];
          return mc({
            stem: `___ ${t.s} ${t.rest}?`, ko: t.ko, ask: '괄호 뜻에 맞는 말을 고르세요.',
            choices: ch, answer: 0, audio: sent,
            why: `허락을 구할 때는 May I ~? 로 물어요. → ${sent}`
          });
        }
        const ch = ['may', 'may not', 'must', 'should'];
        return mc({
          stem: `${t.s} ___ ${t.rest}.`, ko: t.ko, ask: '괄호 뜻에 맞는 말을 고르세요.',
          choices: ch, answer: ch.indexOf(t.m), audio: sent,
          why: `(${t.ko}) → ${sent}. 해도 된다는 may, 하면 안 된다는 may not이에요.`
        });
      }
      if (kind === 'ox') {
        const wrongM = t.q ? 'Must' : (t.m === 'may' ? 'may not' : 'may');
        const wrongSent = t.q ? `${wrongM} ${t.s} ${t.rest}?` : `${t.s} ${wrongM} ${t.rest}.`;
        const ok = r() < 0.5;
        return ox(ok ? sent : wrongSent, ok,
          `(${t.ko}) → ${sent}. ${wrongM}는 뜻이 달라요.`);
      }
      if (kind === 'order') {
        if (t.q) return order([[t.m, 'q'], [t.s, 's']].concat(t.rest.split(' ').map(w => [w, 'v'])), `${sent} 순서예요.`);
        return order([[t.s, 's']].concat(t.m.split(' ').map(w => [w, 'q'])).concat(t.rest.split(' ').map(w => [w, 'v'])), `${sent} 순서예요.`);
      }
      if (t.q) {
        const ws = [W('Must'), W(t.s)].concat(t.rest.split(' ').map(w => W(w)));
        return fix(ws, 0, 'May', ['May', 'Must', 'Am'], `허락을 구할 때는 May. Must ${t.s} → May ${t.s}?`);
      }
      const wrongM = t.m === 'may' ? 'may not' : 'may';
      const ws = [W(t.s), W(wrongM)].concat(t.rest.split(' ').map(w => W(w)));
      return fix(ws, 1, t.m, ['may', 'may not', 'must'], `(${t.ko}) → ${t.s} ${t.m} ${t.rest}.`);
    }
  };

  G.s4_must = {
    tag: 'must_modal', step: 4, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const SUB = [
        { e: 'You', t: '너는' }, { e: 'He', t: '그는' }, { e: 'She', t: '그녀는' }, { e: 'We', t: '우리는' },
        { e: 'They', t: '그들은' }, { e: 'I', t: '나는' }, { e: 'Tom', t: '톰은' }, { e: 'Mina', t: '미나는' }
      ];
      const PRED = [
        { e: 'wear a helmet', t: '헬멧을 꼭 써야 해요' },
        { e: 'wash the dishes', t: '설거지를 꼭 해야 해요' },
        { e: 'finish the homework', t: '숙제를 꼭 끝내야 해요' },
        { e: 'be quiet in the library', t: '도서관에서는 조용히 해야 해요' },
        { e: 'take the medicine', t: '약을 꼭 먹어야 해요' },
        { e: 'help at home', t: '집안일을 꼭 도와야 해요' },
        { e: 'wear a seat belt', t: '안전벨트를 꼭 매야 해요' },
        { e: 'read a book', t: '책을 꼭 읽어야 해요' },
        { e: 'listen to the teacher', t: '선생님 말씀을 잘 들어야 해요' },
        { e: 'go to bed early', t: '일찍 자야 해요' },
        { e: 'run in the hall', t: '복도에서 뛰면 안 돼요', neg: true },
        { e: 'play with fire', t: '불장난하면 안 돼요', neg: true },
        { e: 'touch the paintings', t: '그림을 만지면 안 돼요', neg: true },
        { e: 'eat too much candy', t: '사탕을 너무 많이 먹으면 안 돼요', neg: true },
        { e: 'swim here', t: '여기서 수영하면 안 돼요', neg: true },
        { e: 'shout in class', t: '수업 시간에 소리치면 안 돼요', neg: true },
        { e: 'cross the street alone', t: '혼자 길을 건너면 안 돼요', neg: true },
        { e: 'be late for school', t: '학교에 늦으면 안 돼요', neg: true }
      ];
      const sub = pick(r, SUB);
      const pr = pick(r, PRED);
      const m = pr.neg ? 'must not' : 'must';
      const ko = sub.t + ' ' + pr.t;
      const sent = `${sub.e} ${m} ${pr.e}.`;
      const f = pr.e.split(' ')[0];
      const rest = pr.e.split(' ').slice(1).join(' ');
      const bad = p3(f) + (rest ? ' ' + rest : '');
      const ch = ['must', 'must not', 'should', 'can'];
      if (kind === 'mc') {
        return mc({
          stem: `${sub.e} ___ ${pr.e}.`, ko: ko, ask: '괄호 뜻에 맞는 말을 고르세요.',
          choices: ch, answer: ch.indexOf(m), audio: sent,
          why: `${ko} → ${sent}. 꼭 해야 하면 must, 하면 안 되면 must not이에요.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        if (!ok && r() < 0.5) {
          return ox(`${sub.e} ${m} ${bad}.`, false, `${m} 뒤에는 동사원형! ${bad} → ${pr.e}`);
        }
        const wrongM = pr.neg ? 'must' : 'must not';
        return ox(`${sub.e} ${ok ? m : wrongM} ${pr.e}.`, ok, `(${ko}) → ${sent}. ${wrongM}는 뜻이 반대예요.`);
      }
      if (kind === 'order') {
        return order([[sub.e, 's']].concat(m.split(' ').map(w => [w, 'q'])).concat(pr.e.split(' ').map(w => [w, 'v'])),
          `${sent} 순서예요.`);
      }
      const wrongM = pr.neg ? 'must' : 'must not';
      const ws = [W(sub.e), W(wrongM)].concat(pr.e.split(' ').map(w => W(w)));
      return fix(ws, 1, m, ['must', 'must not', 'should'], `(${ko}) → ${sent}.`);
    }
  };

  G.s4_should = {
    tag: 'should_modal', step: 4, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const SUB = [
        { e: 'You', t: '너는' }, { e: 'He', t: '그는' }, { e: 'She', t: '그녀는' }, { e: 'We', t: '우리는' },
        { e: 'They', t: '그들은' }, { e: 'I', t: '나는' }, { e: 'Tom', t: '톰은' }, { e: 'Mina', t: '미나는' }
      ];
      const PRED = [
        { e: 'go to bed early', t: '일찍 자는 게 좋아요' },
        { e: 'drink more water', t: '물을 더 마시는 게 좋아요' },
        { e: 'study every day', t: '매일 공부하는 게 좋아요' },
        { e: 'say sorry', t: '사과하는 게 좋아요' },
        { e: 'see a doctor', t: '의사에게 보이는 게 좋아요' },
        { e: 'wear a coat', t: '코트를 입는 게 좋아요' },
        { e: 'eat breakfast', t: '아침을 먹는 게 좋아요' },
        { e: 'help at home', t: '집안일을 돕는 게 좋아요' },
        { e: 'read many books', t: '책을 많이 읽는 게 좋아요' },
        { e: 'play outside', t: '밖에서 노는 게 좋아요' },
        { e: 'eat too much candy', t: '사탕을 너무 많이 먹지 않는 게 좋아요', neg: true },
        { e: 'watch TV all day', t: '하루 종일 TV를 보지 않는 게 좋아요', neg: true },
        { e: 'be late for school', t: '학교에 늦지 않는 게 좋아요', neg: true },
        { e: 'shout in class', t: '수업 시간에 소리치지 않는 게 좋아요', neg: true },
        { e: 'stay up late', t: '늦게까지 깨어 있지 않는 게 좋아요', neg: true },
        { e: 'fight with friends', t: '친구와 싸우지 않는 게 좋아요', neg: true },
        { e: 'skip breakfast', t: '아침을 거르지 않는 게 좋아요', neg: true }
      ];
      const sub = pick(r, SUB);
      const pr = pick(r, PRED);
      const m = pr.neg ? "shouldn't" : 'should';
      const ko = sub.t + ' ' + pr.t;
      const sent = `${sub.e} ${m} ${pr.e}.`;
      const f = pr.e.split(' ')[0];
      const rest = pr.e.split(' ').slice(1).join(' ');
      const bad = p3(f) + (rest ? ' ' + rest : '');
      const ch = ['should', "shouldn't", 'must', 'can'];
      if (kind === 'mc') {
        return mc({
          stem: `${sub.e} ___ ${pr.e}.`, ko: ko, ask: '괄호 뜻에 맞는 말을 고르세요.',
          choices: ch, answer: ch.indexOf(m), audio: sent,
          why: `${ko} → ${sent}. 권하는 말은 should, 하지 말라고 권하면 shouldn't예요.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        if (!ok && r() < 0.5) {
          return ox(`${sub.e} ${m} ${bad}.`, false, `${m} 뒤에는 동사원형! ${bad} → ${pr.e}`);
        }
        const wrongM = pr.neg ? 'should' : "shouldn't";
        return ox(`${sub.e} ${ok ? m : wrongM} ${pr.e}.`, ok, `(${ko}) → ${sent}. ${wrongM}는 뜻이 반대예요.`);
      }
      if (kind === 'order') {
        return order([[sub.e, 's'], [m, 'q']].concat(pr.e.split(' ').map(w => [w, 'v'])), `${sent} 순서예요.`);
      }
      const wrongM = pr.neg ? 'should' : "shouldn't";
      const ws = [W(sub.e), W(wrongM)].concat(pr.e.split(' ').map(w => W(w)));
      return fix(ws, 1, m, ['should', "shouldn't", 'must'], `(${ko}) → ${sent}.`);
    }
  };

  G.s4_super = {
    tag: 'superlative', step: 4, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const SUP = [
        { adj: 'tall', cmp: 'taller', sup: 'tallest', ctx: 'in the class', ko: '반에서 가장 커요' },
        { adj: 'fast', cmp: 'faster', sup: 'fastest', ctx: 'in the school', ko: '학교에서 가장 빨라요' },
        { adj: 'big', cmp: 'bigger', sup: 'biggest', ctx: 'in the zoo', ko: '동물원에서 가장 커요' },
        { adj: 'small', cmp: 'smaller', sup: 'smallest', ctx: 'of the three', ko: '셋 중에 가장 작아요' },
        { adj: 'strong', cmp: 'stronger', sup: 'strongest', ctx: 'on the team', ko: '팀에서 가장 힘이 세요' },
        { adj: 'young', cmp: 'younger', sup: 'youngest', ctx: 'in the family', ko: '가족 중에 가장 어려요' },
        { adj: 'old', cmp: 'older', sup: 'oldest', ctx: 'of all', ko: '모두 중에 가장 나이가 많아요' },
        { adj: 'kind', cmp: 'kinder', sup: 'kindest', ctx: 'in the class', ko: '반에서 가장 착해요' },
        { adj: 'beautiful', cmp: 'more beautiful', sup: 'most beautiful', ctx: 'in the world', ko: '세상에서 가장 아름다워요' },
        { adj: 'interesting', cmp: 'more interesting', sup: 'most interesting', ctx: 'of all', ko: '모두 중에 가장 재미있어요' },
        { adj: 'easy', cmp: 'easier', sup: 'easiest', ctx: 'of all', ko: '모두 중에 가장 쉬워요' },
        { adj: 'hot', cmp: 'hotter', sup: 'hottest', ctx: 'in the room', ko: '방에서 가장 뜨거워요' }
      ];
      const t = pick(r, SUP);
      const k = pick(r, KIDS);
      const k2 = pick(r, KIDS.filter(x => x.n !== k.n));
      const theSup = 'the ' + t.sup;
      const ch = [t.adj, t.cmp, t.sup];
      if (kind === 'mc') {
        return mc({
          stem: `${k.n} is the ___ ${t.ctx}.`, ko: `${k.ko}는 ${t.ko}`,
          ask: '가장 ~한 것을 나타내는 말을 고르세요.', choices: ch, answer: 2,
          audio: `${k.n} is ${theSup} ${t.ctx}`,
          why: `여럿 중 최고는 최상급! ${t.adj} → ${t.sup}, 앞에는 the를 붙여요. ${k.n} is ${theSup} ${t.ctx}.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        const wrong1 = `${k.n} is the ${t.sup} than ${k2.n}.`;
        const right1 = `${k.n} is ${t.cmp} than ${k2.n}.`;
        const right2 = `${k.n} is ${theSup} ${t.ctx}.`;
        if (ok) {
          return ox(r() < 0.5 ? right1 : right2, true,
            `${t.cmp} than(~보다 더)과 ${theSup} ${t.ctx}(가장 ~)를 구분해요.`);
        }
        return ox(wrong1, false, `than과 함께 쓸 때는 비교급 ${t.cmp}. 최상급 ${theSup}에는 than을 쓰지 않아요.`);
      }
      if (kind === 'order') {
        return order([[k.n, 's'], ['is', 'v'], ['the', 'q'], [t.sup, 'v']].concat(t.ctx.split(' ').map(w => [w, 'x'])),
          `${k.n} is ${theSup} ${t.ctx}. 순서예요.`);
      }
      const first = t.sup.split(' ')[0];
      const restSup = t.sup.split(' ').slice(1).join(' ');
      if (t.sup.indexOf('most') === 0) {
        return fix([W(k.n), W('is'), W('the'), W('more'), W(restSup)].concat(t.ctx.split(' ').map(w => W(w))), 3, 'most',
          ['most', 'more', 'much'], `최상급은 the most ${restSup}. 비교급은 more ${restSup}예요.`);
      }
      return fix([W(k.n), W('is'), W('the'), W(t.adj)].concat(t.ctx.split(' ').map(w => W(w))), 3, t.sup,
        [t.sup, t.cmp, t.adj], `가장 ~한 것은 최상급 ${t.sup}. ${t.adj} → ${t.sup}`);
    }
  };

  /* ---------- Step 5 확장 ---------- */
  G.s5_time = {
    tag: 'time_prep', step: 5, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const TM = [
        { p: 'at', o: "7 o'clock", ko: '7시에', k: 'clock' },
        { p: 'at', o: 'noon', ko: '정오에', k: 'clock' },
        { p: 'at', o: 'night', ko: '밤에', k: 'clock' },
        { p: 'at', o: "9 o'clock", ko: '9시에', k: 'clock' },
        { p: 'at', o: 'lunch time', ko: '점심시간에', k: 'clock' },
        { p: 'on', o: 'Monday', ko: '월요일에', k: 'day' },
        { p: 'on', o: 'Friday', ko: '금요일에', k: 'day' },
        { p: 'on', o: 'my birthday', ko: '내 생일에', k: 'day' },
        { p: 'on', o: 'Sunday morning', ko: '일요일 아침에', k: 'day' },
        { p: 'on', o: 'the weekend', ko: '주말에', k: 'day' },
        { p: 'in', o: 'July', ko: '7월에', k: 'month' },
        { p: 'in', o: 'winter', ko: '겨울에', k: 'month' },
        { p: 'in', o: '2026', ko: '2026년에', k: 'month' },
        { p: 'in', o: 'December', ko: '12월에', k: 'month' },
        { p: 'in', o: 'the morning', ko: '아침에', k: 'part' },
        { p: 'in', o: 'the afternoon', ko: '오후에', k: 'part' },
        { p: 'in', o: 'the evening', ko: '저녁에', k: 'part' }
      ];
      const SB = [
        { s: 'I', v: 'get up', t: '나는', ks: ['clock', 'part'] },
        { s: 'We', v: 'eat lunch', t: '우리는', ks: ['clock', 'day', 'part'] },
        { s: 'She', v: 'goes to school', t: '그녀는', ks: ['day', 'part'] },
        { s: 'He', v: 'plays soccer', t: '그는', ks: ['day', 'part'] },
        { s: 'They', v: 'visit grandma', t: '그들은', ks: ['day', 'month', 'part'] },
        { s: 'My dad', v: 'comes home', t: '아빠는', ks: ['clock', 'part'] },
        { s: 'We', v: 'have a party', t: '우리는', ks: ['day', 'month'] },
        { s: 'I', v: 'read books', t: '나는', ks: ['clock', 'part'] },
        { s: 'He', v: 'goes to bed', t: '그는', ks: ['clock', 'part'] },
        { s: 'She', v: 'studies English', t: '그녀는', ks: ['clock', 'day', 'part'] }
      ];
      const sb = pick(r, SB);
      const t = pick(r, TM.filter(x => sb.ks.indexOf(x.k) >= 0));
      const ch = ['at', 'on', 'in'];
      const wrong = ch.filter(x => x !== t.p)[0];
      if (kind === 'mc') {
        return mc({
          stem: `${sb.s} ${sb.v} ___ ${t.o}.`, ko: `${sb.t} ${t.ko} ${sb.v}`,
          ask: '괄호 뜻에 맞는 전치사를 고르세요.', choices: ch, answer: ch.indexOf(t.p),
          audio: `${sb.s} ${sb.v} ${t.p} ${t.o}`,
          why: `(${sb.t} ${t.ko}) → ${t.p}. 시각은 at, 요일·날짜는 on, 달·계절·년도·아침/오후는 in을 써요.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        return ox(`${sb.s} ${sb.v} ${ok ? t.p : wrong} ${t.o}.`, ok,
          `(${sb.t} ${t.ko}) → ${t.p}. ${wrong} → ${t.p}`, { ko: sb.t + ' ' + t.ko });
      }
      if (kind === 'order') {
        return order([[sb.s, 's']].concat(sb.v.split(' ').map(w => [w, 'v'])).concat([[t.p, 'q']]).concat(t.o.split(' ').map(w => [w, 'x'])),
          `${sb.s} ${sb.v} ${t.p} ${t.o}. 순서예요.`);
      }
      const sw = [W(sb.s)].concat(sb.v.split(' ').map(w => W(w)));
      return fix(sw.concat([W(wrong)]).concat(t.o.split(' ').map(w => W(w))), sw.length, t.p, ch,
        `(${sb.t} ${t.ko}) → ${t.p}. ${wrong} → ${t.p}`);
    }
  };

  G.s5_wh = {
    tag: 'wh_question', step: 5, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const WHQ = [
        { w: 'What', q: '___ is your name?', full: 'What is your name?', r: 'My name is Mina.' },
        { w: 'Where', q: '___ is my bag?', full: 'Where is my bag?', r: 'It is under the desk.' },
        { w: 'When', q: '___ do you get up?', full: 'When do you get up?', r: 'At seven.' },
        { w: 'Who', q: '___ is she?', full: 'Who is she?', r: 'She is my sister.' },
        { w: 'Why', q: '___ are you happy?', full: 'Why are you happy?', r: 'Because it is my birthday.' },
        { w: 'How', q: '___ are you?', full: 'How are you?', r: "I'm fine, thank you." },
        { w: 'What', q: '___ do you like?', full: 'What do you like?', r: 'I like pizza.' },
        { w: 'Where', q: '___ are you going?', full: 'Where are you going?', r: 'I am going to school.' },
        { w: 'When', q: '___ is your birthday?', full: 'When is your birthday?', r: 'It is in June.' },
        { w: 'Who', q: '___ is your teacher?', full: 'Who is your teacher?', r: 'Mr. Kim is my teacher.' },
        { w: 'How', q: '___ is the weather?', full: 'How is the weather?', r: 'It is sunny.' },
        { w: 'What', q: '___ is your favorite color?', full: 'What is your favorite color?', r: 'My favorite color is blue.' },
        { w: 'What', q: '___ time is it?', full: 'What time is it?', r: "It is seven o'clock." },
        { w: 'How', q: '___ old are you?', full: 'How old are you?', r: 'I am nine years old.' },
        { w: 'Whose', q: '___ bag is this?', full: 'Whose bag is this?', r: 'It is mine.' },
        { w: 'What', q: '___ do you want?', full: 'What do you want?', r: 'I want a robot.' },
        { w: 'Where', q: '___ is the library?', full: 'Where is the library?', r: 'It is next to the bank.' },
        { w: 'When', q: '___ do you go to bed?', full: 'When do you go to bed?', r: 'At nine.' },
        { w: 'Who', q: '___ is your best friend?', full: 'Who is your best friend?', r: 'Jinu is my best friend.' },
        { w: 'Why', q: '___ do you like summer?', full: 'Why do you like summer?', r: 'Because I can swim.' },
        { w: 'How', q: '___ many apples?', full: 'How many apples?', r: 'Three apples.' },
        { w: 'What', q: '___ is your favorite food?', full: 'What is your favorite food?', r: 'My favorite food is pizza.' },
        { w: 'Where', q: '___ does she live?', full: 'Where does she live?', r: 'She lives in Seoul.' },
        { w: 'When', q: '___ is the school trip?', full: 'When is the school trip?', r: 'It is next Monday.' },
        { w: 'Who', q: '___ made this cake?', full: 'Who made this cake?', r: 'My mom made it.' },
        { w: 'How', q: '___ do you go to school?', full: 'How do you go to school?', r: 'I go by bus.' },
        { w: 'What', q: '___ are you doing?', full: 'What are you doing?', r: 'I am reading a book.' },
        { w: 'Where', q: '___ is the post office?', full: 'Where is the post office?', r: 'It is near the park.' },
        { w: 'Why', q: '___ are you late?', full: 'Why are you late?', r: 'Because I missed the bus.' }
      ];
      const t = pick(r, WHQ);
      const ch = ['What', 'Where', 'When', 'Who', 'Why', 'How', 'Whose'];
      const wrong = ch.filter(x => x !== t.w)[0];
      if (kind === 'mc') {
        return mc({
          stem: t.q, ko: `대답: ${t.r}`,
          ask: '대답에 맞는 의문사를 고르세요.', choices: ch, answer: ch.indexOf(t.w),
          audio: t.full, why: `대답이 「${t.r}」이므로 ${t.w}로 물어요. → ${t.full}`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        const wrongQ = t.full.replace(t.w, ok ? t.w : wrong);
        return ox(wrongQ, ok,
          `대답이 「${t.r}」이므로 ${t.w}. ${wrong}는 다른 것을 물어요. → ${t.full}`,
          { ko: '대답: ' + t.r });
      }
      if (kind === 'order') {
        const parts = t.full.split(' ').map((w, i) => [w, i === 0 ? 'q' : 'x']);
        return order(parts, `${t.full} 순서예요. (의문사가 맨 앞)`);
      }
      const ws = [W(wrong)].concat(t.full.split(' ').slice(1).map(w => W(w)));
      return fix(ws, 0, t.w, ['What', 'Where', 'When', 'Who', 'Why', 'How', 'Whose'],
        `대답이 「${t.r}」이므로 ${t.w}. ${wrong} → ${t.w}`);
    }
  };

  G.s5_to = {
    tag: 'infinitive', step: 5, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const SUB = [
        { e: 'I', t: '나는', third: false }, { e: 'She', t: '그녀는', third: true }, { e: 'He', t: '그는', third: true },
        { e: 'We', t: '우리는', third: false }, { e: 'They', t: '그들은', third: false }, { e: 'Tom', t: '톰은', third: true },
        { e: 'Mina', t: '미나는', third: true }, { e: 'My dad', t: '아빠는', third: true }
      ];
      const PRED = [
        { v: 'want', o: 'eat lunch', t: '점심을 먹고 싶어요' },
        { v: 'want', o: 'buy a book', t: '책을 사고 싶어요' },
        { v: 'hope', o: 'visit Japan', t: '일본에 가길 바라요' },
        { v: 'need', o: 'do the homework', t: '숙제를 해야 해요' },
        { v: 'plan', o: 'go to the beach', t: '바닷가에 갈 계획이에요' },
        { v: 'decide', o: 'study English', t: '영어를 공부하기로 했어요' },
        { v: 'want', o: 'be a doctor', t: '의사가 되고 싶어요' },
        { v: 'want', o: 'play soccer', t: '축구하고 싶어요' },
        { v: 'hope', o: 'see you again', t: '다시 만나길 바라요' },
        { v: 'plan', o: 'ride a bike', t: '자전거를 탈 계획이에요' },
        { v: 'want', o: 'make a snowman', t: '눈사람을 만들고 싶어요' },
        { v: 'need', o: 'wash the dishes', t: '설거지를 해야 해요' },
        { v: 'hope', o: 'win the game', t: '경기에서 이기길 바라요' },
        { v: 'want', o: 'learn the piano', t: '피아노를 배우고 싶어요' },
        { v: 'plan', o: 'visit grandma', t: '할머니를 방문할 계획이에요' },
        { v: 'decide', o: 'join the club', t: '동아리에 들어가기로 했어요' },
        { v: 'need', o: 'drink water', t: '물을 마셔야 해요' },
        { v: 'want', o: 'eat pizza', t: '피자를 먹고 싶어요' },
        { v: 'hope', o: 'be happy', t: '행복하길 바라요' },
        { v: 'want', o: 'fly to Jeju', t: '제주도로 날아가고 싶어요' }
      ];
      const sub = pick(r, SUB);
      const pr = pick(r, PRED);
      const vf = sub.third ? p3(pr.v) : pr.v;
      const ko = sub.t + ' ' + pr.t;
      const f = pr.o.split(' ')[0];
      const rest = pr.o.split(' ').slice(1).join(' ');
      const tof = 'to ' + f;
      const ch = [tof, f, ingOf(f)];
      const useOther = r() < 0.18;
      if (useOther) {
        const OT = [
          { sen: 'I have a book to read.', ok: true, ko: '나는 읽을 책이 있어요', v: 'read', to: 'to read' },
          { sen: 'I have a book read.', ok: false, ko: '나는 읽을 책이 있어요', v: 'read', to: 'to read' },
          { sen: 'I went to the park to play.', ok: true, ko: '나는 놀러 공원에 갔어요', v: 'play', to: 'to play' },
          { sen: 'I went to the park play.', ok: false, ko: '나는 놀러 공원에 갔어요', v: 'play', to: 'to play' },
          { sen: 'She has a lot of homework to do.', ok: true, ko: '그녀는 할 숙제가 많아요', v: 'do', to: 'to do' },
          { sen: 'We need a chair to sit on.', ok: true, ko: '우리는 앉을 의자가 필요해요', v: 'sit', to: 'to sit on' }
        ];
        const o = pick(r, OT);
        if (kind === 'ox') return ox(o.sen, o.ok, `(${o.ko}) → ${o.ok ? '바르게 썼어요.' : o.to + '처럼 to를 붙여요.'}`, { ko: o.ko });
        if (kind === 'order') {
          const words = o.sen.replace(/[.?]$/, '').split(' ');
          return order(words.map((w, i) => [w, i === 0 ? 's' : 'x']), `${o.sen} 순서예요.`);
        }
      }
      if (kind === 'mc') {
        return mc({
          stem: `${sub.e} ${vf} ___ ${rest}.`, ko: ko,
          ask: '빈칸에 알맞은 모양을 고르세요.', choices: ch, answer: ch.indexOf(tof),
          audio: `${sub.e} ${vf} ${tof} ${rest}`,
          why: `${ko} → ${sub.e} ${vf} ${tof} ${rest}. 「~하고 싶다·~할 계획이다」 뒤에는 to + 동사원형을 써요.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        return ox(`${sub.e} ${vf} ${ok ? tof : f} ${rest}.`, ok,
          `${vf} 뒤에는 to + 동사원형. ${f} → ${tof}`);
      }
      if (kind === 'order') {
        return order([[sub.e, 's'], [vf, 'v'], ['to', 'q'], [f, 'v']].concat(rest ? rest.split(' ').map(w => [w, 'x']) : []),
          `${sub.e} ${vf} ${tof} ${rest}. 순서예요.`);
      }
      const ws = [W(sub.e), W(vf), W(f)].concat(rest ? rest.split(' ').map(w => W(w)) : []);
      return fix(ws, 2, tof, ch, `${vf} 뒤에는 ${tof}. ${f} → ${tof}`);
    }
  };

  G.s5_ger = {
    tag: 'gerund', step: 5, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const SUB = [
        { e: 'I', t: '나는', third: false }, { e: 'She', t: '그녀는', third: true }, { e: 'He', t: '그는', third: true },
        { e: 'We', t: '우리는', third: false }, { e: 'They', t: '그들은', third: false }, { e: 'Tom', t: '톰은', third: true },
        { e: 'Mina', t: '미나는', third: true }, { e: 'My dad', t: '아빠는', third: true }
      ];
      const PRED = [
        { v: 'enjoy', o: 'play soccer', t: '축구하는 것을 즐겨요' },
        { v: 'finish', o: 'do the homework', t: '숙제를 끝냈어요' },
        { v: 'stop', o: 'watch TV', t: 'TV 보는 것을 그만뒀어요' },
        { v: 'enjoy', o: 'read comic books', t: '만화책 읽는 것을 즐겨요' },
        { v: 'finish', o: 'clean the room', t: '방 청소를 끝냈어요' },
        { v: 'enjoy', o: 'cook dinner', t: '저녁 요리하는 것을 즐겨요' },
        { v: 'enjoy', o: 'dance', t: '춤추는 것을 즐겨요' },
        { v: 'stop', o: 'play the piano', t: '피아노 치는 것을 그만뒀어요' },
        { v: 'enjoy', o: 'draw pictures', t: '그림 그리는 것을 즐겨요' },
        { v: 'finish', o: 'eat lunch', t: '점심을 다 먹었어요' },
        { v: 'enjoy', o: 'sing songs', t: '노래 부르는 것을 즐겨요' },
        { v: 'finish', o: 'wash the dishes', t: '설거지를 끝냈어요' },
        { v: 'enjoy', o: 'play baseball', t: '야구하는 것을 즐겨요' },
        { v: 'stop', o: 'eat candy', t: '사탕 먹는 것을 그만뒀어요' },
        { v: 'enjoy', o: 'ride a bike', t: '자전거 타는 것을 즐겨요' },
        { v: 'finish', o: 'make a cake', t: '케이크 만들기를 끝냈어요' },
        { v: 'enjoy', o: 'write stories', t: '이야기 쓰는 것을 즐겨요' },
        { v: 'stop', o: 'shout', t: '소리치는 것을 그만뒀어요' },
        { v: 'enjoy', o: 'take pictures', t: '사진 찍는 것을 즐겨요' },
        { v: 'finish', o: 'read the book', t: '책을 다 읽었어요' }
      ];
      const sub = pick(r, SUB);
      const pr = pick(r, PRED);
      const vf = sub.third ? p3(pr.v) : pr.v;
      const ko = sub.t + ' ' + pr.t;
      const f = pr.o.split(' ')[0];
      const rest = pr.o.split(' ').slice(1).join(' ');
      const ing = ingOf(f);
      const ch = [ing, 'to ' + f, f];
      if (kind === 'mc') {
        return mc({
          stem: `${sub.e} ${vf} ___${rest ? ' ' + rest : ''}.`, ko: ko,
          ask: '빈칸에 알맞은 모양을 고르세요.', choices: ch, answer: 0,
          audio: `${sub.e} ${vf} ${ing} ${rest}`,
          why: `${ko} → ${sub.e} ${vf} ${ing} ${rest}. enjoy·finish·stop 뒤에는 동명사(-ing)를 써요.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        return ox(`${sub.e} ${vf} ${ok ? ing : 'to ' + f} ${rest}.`, ok,
          `${vf} 뒤에는 동명사 ${ing}. to ${f}는 틀려요.`);
      }
      if (kind === 'order') {
        return order([[sub.e, 's'], [vf, 'v'], [ing, 'v']].concat(rest ? rest.split(' ').map(w => [w, 'x']) : []),
          `${sub.e} ${vf} ${ing} ${rest}. 순서예요.`);
      }
      const ws = [W(sub.e), W(vf), W('to'), W(f)].concat(rest ? rest.split(' ').map(w => W(w)) : []);
      return fix(ws, 2, ing, [ing, f, 'to ' + f], `to ${f} → ${ing}. ${vf} 뒤에는 동명사를 써요.`);
    }
  };

  G.s5_pp = {
    tag: 'present_perfect', step: 5, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const PPV = IRREG.filter(x => x.pp !== x.b && x.pp !== x.p);
      const it = pick(r, PPV);
      const S = [['I', 'have'], ['You', 'have'], ['We', 'have'], ['They', 'have'], ['He', 'has'],
        ['She', 'has'], ['Tom', 'has'], ['My mom', 'has'], ['The cat', 'has']];
      const s = pick(r, S);
      const adv = pick(r, ['already', 'just', 'never']);
      const ch = ['have', 'has', 'had'];
      if (kind === 'mc') {
        return mc({
          stem: `${s[0]} ___ ${adv} ${it.pp} ${it.o}.`, ask: '현재완료 빈칸에 알맞은 말을 고르세요.',
          choices: ch, answer: ch.indexOf(s[1]), audio: `${s[0]} ${s[1]} ${adv} ${it.pp} ${it.o}`,
          why: `현재완료는 「have/has + 과거분사」. ${s[0]}에는 ${s[1]}, ${it.b}의 과거분사는 ${it.pp}.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        return ox(`${s[0]} ${s[1]} ${ok ? it.pp : it.p} ${it.o}.`, ok,
          `${s[1]} 뒤에는 과거분사 ${it.pp}! ${it.p}는 과거형이에요.`);
      }
      if (kind === 'order') {
        return order([[s[0], 's'], [s[1], 'q'], [adv, 'q'], [it.pp, 'v']].concat(it.o.split(' ').map(w => [w, 'x'])),
          `${s[0]} ${s[1]} ${adv} ${it.pp} ${it.o}. 순서예요.`);
      }
      const ws = [W(s[0]), W(s[1]), W(it.p)].concat(it.o.split(' ').map(w => W(w)));
      return fix(ws, 2, it.pp, [it.pp, it.p, it.p + 'ed'],
        `${it.b}의 과거분사는 ${it.pp}. ${it.p} → ${it.pp}`);
    }
  };

  G.s5_pass = {
    tag: 'passive', step: 5, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const PAS = [
        { s: 'The cake', be: 'is', b: 'make', pp: 'made', by: 'Mom', ko: '케이크는 엄마가 만드세요 → 만들어져요' },
        { s: 'The song', be: 'is', b: 'sing', pp: 'sung', by: 'Mina', ko: '그 노래는 미나가 불러요 → 불려요' },
        { s: 'The window', be: 'was', b: 'break', pp: 'broken', by: 'the ball', ko: '창문이 공 때문에 깨졌어요' },
        { s: 'The car', be: 'is', b: 'wash', pp: 'washed', by: 'Dad', ko: '그 차는 아빠가 씻어요 → 씻겨요' },
        { s: 'The house', be: 'was', b: 'build', pp: 'built', by: 'them', ko: '그 집은 그들이 지었어요' },
        { s: 'The cookies', be: 'are', b: 'make', pp: 'made', by: 'Grandma', ko: '쿠키는 할머니가 만드세요 → 만들어져요' },
        { s: 'The flowers', be: 'are', b: 'plant', pp: 'planted', by: 'us', ko: '꽃은 우리가 심었어요 → 심어져 있어요' },
        { s: 'The book', be: 'was', b: 'write', pp: 'written', by: 'Tom', ko: '그 책은 톰이 썼어요' },
        { s: 'The room', be: 'is', b: 'clean', pp: 'cleaned', by: 'me', ko: '그 방은 내가 청소해요 → 청소돼요' },
        { s: 'The tree', be: 'was', b: 'plant', pp: 'planted', by: 'my dad', ko: '그 나무는 아빠가 심었어요' },
        { s: 'The floor', be: 'is', b: 'clean', pp: 'cleaned', by: 'the robot', ko: '바닥은 로봇이 청소해요 → 청소돼요' },
        { s: 'The pizza', be: 'was', b: 'eat', pp: 'eaten', by: 'us', ko: '그 피자는 우리가 먹었어요 → 먹혔어요' },
        { s: 'The song', be: 'is', b: 'sing', pp: 'sung', by: 'the children', ko: '그 노래는 아이들이 불러요 → 불려요' },
        { s: 'The letter', be: 'was', b: 'send', pp: 'sent', by: 'Mina', ko: '그 편지는 미나가 보냈어요' },
        { s: 'The garden', be: 'is', b: 'water', pp: 'watered', by: 'Dad', ko: '정원은 아빠가 물을 줘요 → 물이 줘져요' },
        { s: 'The window', be: 'was', b: 'open', pp: 'opened', by: 'the wind', ko: '창문이 바람 때문에 열렸어요' },
        { s: 'The homework', be: 'is', b: 'check', pp: 'checked', by: 'the teacher', ko: '숙제는 선생님이 확인해요 → 확인돼요' },
        { s: 'The cake', be: 'was', b: 'bake', pp: 'baked', by: 'Grandma', ko: '그 케이크는 할머니가 구웠어요' },
        { s: 'The pictures', be: 'are', b: 'draw', pp: 'drawn', by: 'the students', ko: '그 그림들은 학생들이 그려요 → 그려져요' },
        { s: 'The car', be: 'was', b: 'fix', pp: 'fixed', by: 'the mechanic', ko: '그 차는 정비사가 고쳤어요' },
        { s: 'The door', be: 'is', b: 'open', pp: 'opened', by: 'the wind', ko: '문이 바람 때문에 열려요' },
        { s: 'The trees', be: 'are', b: 'plant', pp: 'planted', by: 'us', ko: '그 나무들은 우리가 심었어요' },
        { s: 'The cookies', be: 'were', b: 'eat', pp: 'eaten', by: 'the dog', ko: '그 쿠키는 강아지가 먹었어요' },
        { s: 'The film', be: 'was', b: 'watch', pp: 'watched', by: 'many people', ko: '그 영화는 많은 사람이 봤어요' }
      ];
      const t = pick(r, PAS);
      const sent = `${t.s} ${t.be} ${t.pp} by ${t.by}.`;
      const badPp = t.b + 'ed';
      const ch = ['is', 'are', 'was', 'were'];
      if (kind === 'mc') {
        return mc({
          stem: `${t.s} ___ ${t.pp} by ${t.by}.`, ko: t.ko,
          ask: '빈칸에 알맞은 be동사를 고르세요.', choices: ch, answer: ch.indexOf(t.be),
          audio: sent,
          why: `(${t.ko}) → ${sent}. 수동태는 「be동사 + 과거분사」, be동사는 시제와 주어에 맞춰요.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        return ox(`${t.s} ${t.be} ${ok ? t.pp : badPp} by ${t.by}.`, ok,
          `수동태는 be동사 + 과거분사. ${t.b} → ${t.pp}. ${badPp}는 틀린 모양이에요.`);
      }
      if (kind === 'order') {
        return order([[t.s.split(' ')[0], 's']].concat(t.s.split(' ').slice(1).map(w => [w, 's']))
          .concat([[t.be, 'v'], [t.pp, 'v'], ['by', 'q']]).concat(t.by.split(' ').map(w => [w, 'x'])),
          `${sent} 순서예요.`);
      }
      const ws = [W(t.s.split(' ')[0])].concat(t.s.split(' ').slice(1).map(w => W(w))).concat([W(t.be), W(badPp)]);
      return fix(ws, ws.length - 1, t.pp, [t.pp, t.b, badPp],
        `be동사 뒤에는 과거분사 ${t.pp}. ${badPp} → ${t.pp}`);
    }
  };

  G.s5_rel = {
    tag: 'relative', step: 5, kinds: ['mc', 'ox', 'fix', 'order'],
    build(kind, r) {
      const R = [
        { s: 'The boy', rel: 'who', cl: 'is running', main: 'is', end: 'my friend', ko: '달리고 있는 소년은 내 친구예요' },
        { s: 'The girl', rel: 'who', cl: 'has a red bag', main: 'is', end: 'my sister', ko: '빨간 가방을 든 소녀는 내 여동생이에요' },
        { s: 'The book', rel: 'which', cl: 'is on the desk', main: 'is', end: 'mine', ko: '책상 위에 있는 책은 내 것이에요' },
        { s: 'The dog', rel: 'which', cl: 'has white fur', main: 'is', end: 'cute', ko: '흰 털을 가진 강아지는 귀여워요' },
        { s: 'The man', rel: 'who', cl: 'is wearing a hat', main: 'is', end: 'my uncle', ko: '모자를 쓴 남자는 내 삼촌이에요' },
        { s: 'The cat', rel: 'which', cl: 'is sleeping', main: 'is', end: 'very fat', ko: '자고 있는 고양이는 아주 뚱뚱해요' },
        { s: 'The girl', rel: 'who', cl: 'sings well', main: 'is', end: 'my friend', ko: '노래를 잘하는 소녀는 내 친구예요' },
        { s: 'The apple', rel: 'which', cl: 'is on the table', main: 'is', end: 'very sweet', ko: '탁자 위의 사과는 아주 달아요' },
        { s: 'The boy', rel: 'who', cl: 'has a bike', main: 'lives', end: 'next door', ko: '자전거를 가진 소년은 옆집에 살아요' },
        { s: 'The tree', rel: 'which', cl: 'is in the garden', main: 'is', end: 'very tall', ko: '정원에 있는 나무는 아주 커요' },
        { s: 'The woman', rel: 'who', cl: 'is cooking', main: 'is', end: 'my mom', ko: '요리하고 있는 여자는 우리 엄마예요' },
        { s: 'The bag', rel: 'which', cl: 'has a star', main: 'is', end: 'mine', ko: '별이 있는 가방은 내 것이에요' },
        { s: 'The man', rel: 'who', cl: 'is driving', main: 'is', end: 'my uncle', ko: '운전하고 있는 남자는 내 삼촌이에요' },
        { s: 'The girl', rel: 'who', cl: 'has long hair', main: 'is', end: 'Mina', ko: '긴 머리를 가진 소녀는 미나예요' },
        { s: 'The book', rel: 'which', cl: 'has a red cover', main: 'is', end: 'mine', ko: '빨간 표지의 책은 내 것이에요' },
        { s: 'The dog', rel: 'which', cl: 'is barking', main: 'is', end: 'scary', ko: '짖고 있는 강아지는 무서워요' },
        { s: 'The boy', rel: 'who', cl: 'won the game', main: 'is', end: 'my brother', ko: '경기에서 이긴 소년은 내 형이에요' },
        { s: 'The house', rel: 'which', cl: 'is blue', main: 'is', end: 'very old', ko: '파란 집은 아주 오래됐어요' },
        { s: 'The woman', rel: 'who', cl: 'teaches us', main: 'is', end: 'kind', ko: '우리를 가르치는 여자는 친절해요' },
        { s: 'The bike', rel: 'which', cl: 'is red', main: 'is', end: 'mine', ko: '빨간 자전거는 내 것이에요' },
        { s: 'The bird', rel: 'which', cl: 'is singing', main: 'is', end: 'pretty', ko: '노래하는 새는 예뻐요' },
        { s: 'The man', rel: 'who', cl: 'is wearing glasses', main: 'is', end: 'my dad', ko: '안경을 쓴 남자는 우리 아빠예요' },
        { s: 'The flower', rel: 'which', cl: 'is yellow', main: 'is', end: 'pretty', ko: '노란 꽃은 예뻐요' },
        { s: 'The student', rel: 'who', cl: 'is reading', main: 'is', end: 'Tom', ko: '책을 읽고 있는 학생은 톰이에요' },
        { s: 'The cat', rel: 'which', cl: 'is white', main: 'is', end: 'cute', ko: '하얀 고양이는 귀여워요' },
        { s: 'The tree', rel: 'which', cl: 'is tall', main: 'is', end: 'very old', ko: '키가 큰 나무는 아주 오래됐어요' }
      ];
      const t = pick(r, R);
      const sent = `${t.s} ${t.rel} ${t.cl} ${t.main} ${t.end}.`;
      const wrongRel = t.rel === 'who' ? 'which' : 'who';
      const ch = ['who', 'which', 'where', 'when'];
      if (kind === 'mc') {
        return mc({
          stem: `${t.s} ___ ${t.cl} ${t.main} ${t.end}.`, ko: t.ko,
          ask: '빈칸에 알맞은 말을 고르세요.', choices: ch, answer: ch.indexOf(t.rel),
          audio: sent,
          why: `(${t.ko}) → ${sent}. 사람은 who, 사물·동물은 which로 이어요.`
        });
      }
      if (kind === 'ox') {
        const ok = r() < 0.5;
        return ox(`${t.s} ${ok ? t.rel : wrongRel} ${t.cl} ${t.main} ${t.end}.`, ok,
          `(${t.ko}) → ${sent}. ${t.rel === 'who' ? '사람' : '사물'}이므로 ${t.rel}.`);
      }
      if (kind === 'order') {
        return order([[t.s.split(' ')[0], 's']].concat(t.s.split(' ').slice(1).map(w => [w, 's']))
          .concat([[t.rel, 'q']]).concat(t.cl.split(' ').map(w => [w, 'v']))
          .concat([[t.main, 'v']]).concat(t.end.split(' ').map(w => [w, 'x'])),
          `${sent} 순서예요.`);
      }
      const ws = [W(t.s.split(' ')[0])].concat(t.s.split(' ').slice(1).map(w => W(w))).concat([W(wrongRel)]);
      return fix(ws, ws.length - 1, t.rel, ['who', 'which', 'where'],
        `${t.rel === 'who' ? '사람' : '사물'}은 ${t.rel}. ${wrongRel} → ${t.rel}`);
    }
  };

  /* ---------- 학습지 정의 (23장 × 9문항 = 207문항) ---------- */
  const SHEETS = [
    /* ---------- Step 0 · 둘째 · 영어 첫걸음 (8장) ---------- */
    { id: 'S0-A', step: 0, title: 'I · You · He · She 그림 짝꿍', sub: '그림만 봐도 풀 수 있어요', items: [['s0_pron', 'mc', 1101], ['s0_pron', 'mc', 1102], ['s0_pron', 'match', 1103], ['s0_pron', 'ox', 1104], ['s0_pron', 'match', 1105], ['s0_be', 'mc', 1106], ['s0_be', 'ox', 1107], ['s0_article', 'mc', 1108], ['s0_article', 'ox', 1109]] },
    { id: 'S0-B', step: 0, title: '하나(a/an) vs 여러 개(-s)', sub: '사과 하나, 사과 여러 개', items: [['s0_article', 'mc', 1201], ['s0_article', 'mc', 1202], ['s0_article', 'ox', 1203], ['s0_article', 'fix', 1204], ['s0_article', 'mc', 1205], ['s0_article', 'fix', 1206], ['s0_article', 'ox', 1207], ['s0_pron', 'mc', 1208], ['s0_be', 'order', 1209]] },
    { id: 'S0-C', step: 0, title: 'am · is · are 짝꿍', sub: '나는 am, 너는 are', items: [['s0_be', 'mc', 1301], ['s0_be', 'mc', 1302], ['s0_be', 'fix', 1303], ['s0_be', 'order', 1304], ['s0_be', 'ox', 1305], ['s0_be', 'mc', 1306], ['s0_be', 'fix', 1307], ['s0_be', 'order', 1308], ['s0_article', 'mc', 1309]] },
    { id: 'S0-D', step: 0, title: 'This · That · These · Those', sub: '가까이? 멀리? 하나? 여러 개?', items: [['s0_dem', 'mc', 1401], ['s0_dem', 'ox', 1402], ['s0_dem', 'fix', 1403], ['s0_dem', 'mc', 1404], ['s0_dem', 'ox', 1405], ['s0_dem', 'fix', 1406], ['s0_dem', 'mc', 1407], ['s0_dem', 'ox', 1408], ['s0_dem', 'mc', 1409], ['s0_dem', 'ox', 1410]] },
    { id: 'S0-E', step: 0, title: 'my · your · his · her', sub: '누구의 것인지 말해요', items: [['s0_poss', 'mc', 1501], ['s0_poss', 'ox', 1502], ['s0_poss', 'fix', 1503], ['s0_poss', 'match', 1504], ['s0_poss', 'mc', 1505], ['s0_poss', 'ox', 1506], ['s0_poss', 'fix', 1507], ['s0_poss', 'mc', 1508], ['s0_poss', 'ox', 1509], ['s0_poss', 'match', 1510]] },
    { id: 'S0-F', step: 0, title: '크다 · 작다 기본 형용사', sub: 'big · small · fast · slow', items: [['s0_adj', 'mc', 1601], ['s0_adj', 'mc', 1602], ['s0_adj', 'ox', 1603], ['s0_adj', 'fix', 1604], ['s0_adj', 'mc', 1605], ['s0_adj', 'ox', 1606], ['s0_adj', 'fix', 1607], ['s0_adj', 'mc', 1608], ['s0_adj', 'ox', 1609], ['s0_adj', 'mc', 1610]] },
    { id: 'S0-G', step: 0, title: 'in · on · under 위치 말', sub: '상자 안, 책상 위, 의자 아래', items: [['s0_prepb', 'mc', 1701], ['s0_prepb', 'mc', 1702], ['s0_prepb', 'ox', 1703], ['s0_prepb', 'fix', 1704], ['s0_prepb', 'mc', 1705], ['s0_prepb', 'ox', 1706], ['s0_prepb', 'order', 1707], ['s0_prepb', 'mc', 1708], ['s0_prepb', 'fix', 1709], ['s0_prepb', 'ox', 1710]] },
    { id: 'S0-H', step: 0, title: 'Step 0 총정리', sub: '배운 것을 섞어서', items: [['s0_pron', 'mc', 1801], ['s0_article', 'mc', 1802], ['s0_be', 'mc', 1803], ['s0_dem', 'mc', 1804], ['s0_poss', 'mc', 1805], ['s0_adj', 'mc', 1806], ['s0_prepb', 'mc', 1807], ['s0_be', 'ox', 1808], ['s0_dem', 'fix', 1809], ['s0_adj', 'ox', 1810], ['s0_prepb', 'ox', 1811], ['s0_article', 'ox', 1812]] },

    /* ---------- Step 1 · 초등 기초 (9장) ---------- */
    { id: 'S1-A', step: 1, title: 'be동사 부정문 — ~이 아니에요', sub: "isn't · aren't · am not", items: [['s1_be_neg', 'mc', 2101], ['s1_be_neg', 'fix', 2102], ['s1_be_neg', 'ox', 2103], ['s1_be_neg', 'order', 2104], ['s1_be_neg', 'mc', 2105], ['s1_be_neg', 'fix', 2106], ['s1_be_neg', 'ox', 2107], ['s0_be', 'mc', 2108], ['s1_be_neg', 'mc', 2109]] },
    { id: 'S1-B', step: 1, title: 'be동사 의문문 — 질문 만들기', sub: 'be동사를 주어 앞으로!', items: [['s1_be_q', 'order', 2201], ['s1_be_q', 'mc', 2202], ['s1_be_q', 'ox', 2203], ['s1_be_q', 'fix', 2204], ['s1_be_q', 'order', 2205], ['s1_be_q', 'mc', 2206], ['s1_be_q', 'ox', 2207], ['s1_be_q', 'fix', 2208], ['s1_dem', 'mc', 2209]] },
    { id: 'S1-C', step: 1, title: 'This/That · 인칭대명사 바꾸기', sub: 'This is ↔ These are', items: [['s1_dem', 'mc', 2301], ['s1_dem', 'ox', 2302], ['s1_dem', 'fix', 2303], ['s1_dem', 'mc', 2304], ['s1_pron_replace', 'mc', 2305], ['s1_pron_replace', 'mc', 2306], ['s1_pron_replace', 'match', 2307], ['s1_pron_replace', 'ox', 2308], ['s1_pron_replace', 'match', 2309]] },
    { id: 'S1-D', step: 1, title: '일반동사 기본형 (I play · He plays)', sub: '동사 뒤에 -s를 붙이는 때', items: [['s1_vb', 'mc', 2401], ['s1_vb', 'mc', 2402], ['s1_vb', 'ox', 2403], ['s1_vb', 'fix', 2404], ['s1_vb', 'order', 2405], ['s1_vb', 'mc', 2406], ['s1_vb', 'ox', 2407], ['s1_vb', 'fix', 2408], ['s1_vb', 'order', 2409], ['s1_vb', 'mc', 2410]] },
    { id: 'S1-E', step: 1, title: "명령문 Let's · Don't", sub: '같이 하자 / 하지 마', items: [['s1_imp', 'mc', 2501], ['s1_imp', 'mc', 2502], ['s1_imp', 'ox', 2503], ['s1_imp', 'fix', 2504], ['s1_imp', 'order', 2505], ['s1_imp', 'mc', 2506], ['s1_imp', 'ox', 2507], ['s1_imp', 'fix', 2508], ['s1_imp', 'order', 2509], ['s1_imp', 'mc', 2510]] },
    { id: 'S1-F', step: 1, title: 'There is · There are', sub: '~이 있어요', items: [['s1_there', 'mc', 2601], ['s1_there', 'mc', 2602], ['s1_there', 'ox', 2603], ['s1_there', 'fix', 2604], ['s1_there', 'order', 2605], ['s1_there', 'mc', 2606], ['s1_there', 'ox', 2607], ['s1_there', 'fix', 2608], ['s1_there', 'order', 2609], ['s1_there', 'mc', 2610]] },
    { id: 'S1-G', step: 1, title: '소유대명사 mine · yours', sub: '내 것, 네 것', items: [['s1_possp', 'mc', 2701], ['s1_possp', 'ox', 2702], ['s1_possp', 'fix', 2703], ['s1_possp', 'match', 2704], ['s1_possp', 'mc', 2705], ['s1_possp', 'ox', 2706], ['s1_possp', 'fix', 2707], ['s1_possp', 'match', 2708], ['s1_possp', 'mc', 2709]] },
    { id: 'S1-H', step: 1, title: 'be동사 부정 · 의문 섞기', sub: 'not 붙이기 vs 앞으로 보내기', items: [['s1_be_neg', 'mc', 2801], ['s1_be_q', 'order', 2802], ['s1_be_neg', 'ox', 2803], ['s1_be_q', 'mc', 2804], ['s1_be_neg', 'fix', 2805], ['s1_be_q', 'ox', 2806], ['s1_be_neg', 'order', 2807], ['s1_be_q', 'fix', 2808], ['s1_be_neg', 'mc', 2809], ['s1_be_q', 'mc', 2810]] },
    { id: 'S1-I', step: 1, title: 'Step 1 총정리', sub: 'be동사 · 일반동사 · 명령문', items: [['s1_be_neg', 'mc', 2901], ['s1_be_q', 'mc', 2902], ['s1_dem', 'mc', 2903], ['s1_vb', 'mc', 2904], ['s1_imp', 'mc', 2905], ['s1_there', 'mc', 2906], ['s1_possp', 'mc', 2907], ['s1_vb', 'ox', 2908], ['s1_there', 'ox', 2909], ['s1_imp', 'fix', 2910], ['s1_be_q', 'order', 2911], ['s1_possp', 'ox', 2912]] },

    /* ---------- Step 2 · 초등 심화 (9장) ---------- */
    { id: 'S2-A', step: 2, title: 'do vs does 기본기', sub: '3인칭 단수는 Does', items: [['s2_do_does', 'mc', 3101], ['s2_do_does', 'mc', 3102], ['s2_do_does', 'ox', 3103], ['s2_do_does', 'fix', 3104], ['s2_do_does', 'order', 3105], ['s2_do_does', 'mc', 3106], ['s2_do_does', 'ox', 3107], ['s2_do_does', 'fix', 3108], ['s2_do_does', 'order', 3109]] },
    { id: 'S2-B', step: 2, title: 'is/are vs do/does 섞어 풀기', sub: 'be동사와 일반동사를 구분해요', items: [['s2_mix_be_do', 'mc', 3201], ['s2_mix_be_do', 'mc', 3202], ['s2_mix_be_do', 'fix', 3203], ['s2_mix_be_do', 'ox', 3204], ['s2_mix_be_do', 'mc', 3205], ['s2_mix_be_do', 'fix', 3206], ['s2_do_does', 'mc', 3207], ['s2_mix_be_do', 'ox', 3208], ['s2_mix_be_do', 'mc', 3209]] },
    { id: 'S2-C', step: 2, title: '질문 속 인물 → 대명사로 답하기', sub: 'Does Mina...? → Yes, she does.', items: [['s2_pron_answer', 'match', 3301], ['s2_pron_answer', 'mc', 3302], ['s2_pron_answer', 'ox', 3303], ['s2_pron_answer', 'order', 3304], ['s2_pron_answer', 'mc', 3305], ['s2_pron_answer', 'ox', 3306], ['s2_pron_answer', 'match', 3307], ['s2_pron_answer', 'mc', 3308], ['s2_pron_answer', 'order', 3309]] },
    { id: 'S2-D', step: 2, title: 'does 뒤엔 동사원형 (🧲 자석 규칙)', sub: 'Does가 -s를 쏙 가져가요', items: [['s2_does_base', 'mc', 3401], ['s2_does_base', 'ox', 3402], ['s2_does_base', 'fix', 3403], ['s2_does_base', 'order', 3404], ['s2_does_base', 'mc', 3405], ['s2_does_base', 'ox', 3406], ['s2_does_base', 'fix', 3407], ['s2_does_base', 'mc', 3408], ['s2_does_base', 'order', 3409]] },
    { id: 'S2-E', step: 2, title: '현재진행형 be + ~ing', sub: '지금 하고 있는 일', items: [['s2_progressive', 'mc', 3501], ['s2_progressive', 'mc', 3502], ['s2_progressive', 'fix', 3503], ['s2_progressive', 'ox', 3504], ['s2_progressive', 'order', 3505], ['s2_progressive', 'mc', 3506], ['s2_progressive', 'fix', 3507], ['s2_progressive', 'ox', 3508], ['s2_progressive', 'order', 3509]] },
    { id: 'S2-F', step: 2, title: "don't · doesn't 부정문", sub: '~하지 않아요', items: [['s2_doneg', 'mc', 3601], ['s2_doneg', 'mc', 3602], ['s2_doneg', 'ox', 3603], ['s2_doneg', 'fix', 3604], ['s2_doneg', 'order', 3605], ['s2_doneg', 'mc', 3606], ['s2_doneg', 'ox', 3607], ['s2_doneg', 'fix', 3608], ['s2_doneg', 'order', 3609], ['s2_doneg', 'mc', 3610]] },
    { id: 'S2-G', step: 2, title: '빈도부사 always · usually', sub: '얼마나 자주? 위치가 중요해요', items: [['s2_freq', 'mc', 3701], ['s2_freq', 'mc', 3702], ['s2_freq', 'ox', 3703], ['s2_freq', 'fix', 3704], ['s2_freq', 'order', 3705], ['s2_freq', 'mc', 3706], ['s2_freq', 'ox', 3707], ['s2_freq', 'fix', 3708], ['s2_freq', 'order', 3709], ['s2_freq', 'mc', 3710]] },
    { id: 'S2-H', step: 2, title: '현재진행형 의문 · 부정', sub: 'Are you ~ing? / I am not ~ing', items: [['s2_progq', 'mc', 3801], ['s2_progq', 'mc', 3802], ['s2_progq', 'ox', 3803], ['s2_progq', 'fix', 3804], ['s2_progq', 'order', 3805], ['s2_progq', 'mc', 3806], ['s2_progq', 'ox', 3807], ['s2_progq', 'fix', 3808], ['s2_progq', 'order', 3809], ['s2_progq', 'mc', 3810]] },
    { id: 'S2-I', step: 2, title: 'Step 2 총정리', sub: 'do/does · ~ing · 빈도부사', items: [['s2_do_does', 'mc', 3901], ['s2_mix_be_do', 'mc', 3902], ['s2_pron_answer', 'mc', 3903], ['s2_does_base', 'mc', 3904], ['s2_progressive', 'mc', 3905], ['s2_doneg', 'mc', 3906], ['s2_freq', 'mc', 3907], ['s2_progq', 'mc', 3908], ['s2_do_does', 'ox', 3909], ['s2_progressive', 'fix', 3910], ['s2_doneg', 'ox', 3911], ['s2_progq', 'order', 3912]] },

    /* ---------- Step 3 · 초등 중급 (9장) ---------- */
    { id: 'S3-A', step: 3, title: 'was / were 과거 be동사', sub: '어제는 was, were', items: [['s3_past_be', 'mc', 4101], ['s3_past_be', 'mc', 4102], ['s3_past_be', 'fix', 4103], ['s3_past_be', 'ox', 4104], ['s3_past_be', 'mc', 4105], ['s3_past_be', 'fix', 4106], ['s3_past_be', 'ox', 4107], ['s3_past_be', 'mc', 4108], ['s3_irregular', 'match', 4109]] },
    { id: 'S3-B', step: 3, title: 'did + 동사원형', sub: 'Did 뒤에도 동사원형', items: [['s3_past_did', 'mc', 4201], ['s3_past_did', 'mc', 4202], ['s3_past_did', 'ox', 4203], ['s3_past_did', 'fix', 4204], ['s3_past_did', 'order', 4205], ['s3_past_did', 'mc', 4206], ['s3_past_did', 'ox', 4207], ['s3_past_did', 'fix', 4208], ['s3_past_did', 'order', 4209]] },
    { id: 'S3-C', step: 3, title: '불규칙 과거형', sub: 'go → went, eat → ate', items: [['s3_irregular', 'mc', 4301], ['s3_irregular', 'match', 4302], ['s3_irregular', 'ox', 4303], ['s3_irregular', 'mc', 4304], ['s3_irregular', 'match', 4305], ['s3_irregular', 'ox', 4306], ['s3_irregular', 'mc', 4307], ['s3_irregular', 'match', 4308], ['s3_irregular', 'ox', 4309], ['s3_irregular', 'mc', 4310], ['s3_irregular', 'ox', 4311]] },
    { id: 'S3-D', step: 3, title: '과거진행형 was/were + ~ing', sub: '그때 하고 있었어요', items: [['s3_past_prog', 'mc', 4401], ['s3_past_prog', 'mc', 4402], ['s3_past_prog', 'order', 4403], ['s3_past_prog', 'ox', 4404], ['s3_past_prog', 'fix', 4405], ['s3_past_prog', 'mc', 4406], ['s3_past_prog', 'ox', 4407], ['s3_past_prog', 'order', 4408], ['s3_past_prog', 'fix', 4409]] },
    { id: 'S3-E', step: 3, title: '규칙 과거형 -ed', sub: 'played · studied · washed', items: [['s3_reg', 'mc', 4501], ['s3_reg', 'mc', 4502], ['s3_reg', 'ox', 4503], ['s3_reg', 'fix', 4504], ['s3_reg', 'order', 4505], ['s3_reg', 'mc', 4506], ['s3_reg', 'ox', 4507], ['s3_reg', 'fix', 4508], ['s3_reg', 'order', 4509], ['s3_reg', 'mc', 4510]] },
    { id: 'S3-F', step: 3, title: "didn't 부정문", sub: '~하지 않았어요', items: [['s3_didneg', 'mc', 4601], ['s3_didneg', 'mc', 4602], ['s3_didneg', 'ox', 4603], ['s3_didneg', 'fix', 4604], ['s3_didneg', 'order', 4605], ['s3_didneg', 'mc', 4606], ['s3_didneg', 'ox', 4607], ['s3_didneg', 'fix', 4608], ['s3_didneg', 'order', 4609], ['s3_didneg', 'mc', 4610]] },
    { id: 'S3-G', step: 3, title: '규칙 · 불규칙 과거 섞기', sub: '규칙인지 불규칙인지 눈으로 확인', items: [['s3_mix', 'mc', 4701], ['s3_mix', 'mc', 4702], ['s3_mix', 'ox', 4703], ['s3_mix', 'fix', 4704], ['s3_mix', 'mc', 4705], ['s3_mix', 'ox', 4706], ['s3_mix', 'fix', 4707], ['s3_mix', 'mc', 4708], ['s3_mix', 'ox', 4709], ['s3_mix', 'mc', 4710], ['s3_mix', 'ox', 4711]] },
    { id: 'S3-H', step: 3, title: '과거 총정리', sub: 'was/were · did · -ed · 불규칙', items: [['s3_past_be', 'mc', 4801], ['s3_past_did', 'mc', 4802], ['s3_irregular', 'mc', 4803], ['s3_past_prog', 'mc', 4804], ['s3_reg', 'mc', 4805], ['s3_didneg', 'mc', 4806], ['s3_mix', 'mc', 4807], ['s3_past_did', 'ox', 4808], ['s3_past_be', 'fix', 4809], ['s3_didneg', 'order', 4810], ['s3_past_prog', 'ox', 4811], ['s3_irregular', 'match', 4812]] },
    { id: 'S3-I', step: 3, title: '현재 vs 과거 바꾸기', sub: 'every day ↔ yesterday', items: [['s2_progressive', 'mc', 4901], ['s3_past_prog', 'mc', 4902], ['s1_vb', 'mc', 4903], ['s3_reg', 'mc', 4904], ['s3_didneg', 'mc', 4905], ['s3_mix', 'ox', 4906], ['s3_reg', 'fix', 4907], ['s2_progq', 'mc', 4908], ['s3_past_prog', 'order', 4909], ['s3_mix', 'mc', 4910]] },

    /* ---------- Step 4 · 초등 고급 (10장) ---------- */
    { id: 'S4-A', step: 4, title: 'will 미래', sub: 'will + 동사원형', items: [['s4_will', 'mc', 5101], ['s4_will', 'order', 5102], ['s4_will', 'fix', 5103], ['s4_will', 'ox', 5104], ['s4_will', 'mc', 5105], ['s4_will', 'order', 5106], ['s4_will', 'fix', 5107], ['s4_will', 'ox', 5108], ['s4_going_to', 'mc', 5109]] },
    { id: 'S4-B', step: 4, title: 'be going to', sub: '이미 정한 미래', items: [['s4_going_to', 'mc', 5201], ['s4_going_to', 'mc', 5202], ['s4_going_to', 'ox', 5203], ['s4_going_to', 'order', 5204], ['s4_going_to', 'fix', 5205], ['s4_going_to', 'mc', 5206], ['s4_going_to', 'ox', 5207], ['s4_going_to', 'order', 5208], ['s4_will', 'mc', 5209]] },
    { id: 'S4-C', step: 4, title: '조동사 can · must · should', sub: '조동사 뒤엔 동사원형', items: [['s4_modal', 'mc', 5301], ['s4_modal', 'mc', 5302], ['s4_modal', 'fix', 5303], ['s4_modal', 'ox', 5304], ['s4_modal', 'mc', 5305], ['s4_modal', 'fix', 5306], ['s4_modal', 'ox', 5307], ['s4_modal', 'mc', 5308], ['s4_modal', 'fix', 5309]] },
    { id: 'S4-D', step: 4, title: '비교급 · 최상급', sub: 'taller than, the tallest', items: [['s4_compare', 'mc', 5401], ['s4_compare', 'mc', 5402], ['s4_compare', 'fix', 5403], ['s4_compare', 'ox', 5404], ['s4_compare', 'mc', 5405], ['s4_compare', 'mc', 5406], ['s4_compare', 'fix', 5407], ['s4_compare', 'ox', 5408], ['s4_compare', 'mc', 5409]] },
    { id: 'S4-E', step: 4, title: 'can — 할 수 있어요', sub: 'can + 동사원형', items: [['s4_can', 'mc', 5501], ['s4_can', 'mc', 5502], ['s4_can', 'ox', 5503], ['s4_can', 'fix', 5504], ['s4_can', 'order', 5505], ['s4_can', 'mc', 5506], ['s4_can', 'ox', 5507], ['s4_can', 'fix', 5508], ['s4_can', 'order', 5509], ['s4_can', 'mc', 5510]] },
    { id: 'S4-F', step: 4, title: 'may — 해도 돼요', sub: 'May I ~? / You may ~', items: [['s4_may', 'mc', 5601], ['s4_may', 'mc', 5602], ['s4_may', 'ox', 5603], ['s4_may', 'fix', 5604], ['s4_may', 'order', 5605], ['s4_may', 'mc', 5606], ['s4_may', 'ox', 5607], ['s4_may', 'fix', 5608], ['s4_may', 'order', 5609]] },
    { id: 'S4-G', step: 4, title: 'must — 꼭 해야 해요', sub: 'must / must not', items: [['s4_must', 'mc', 5701], ['s4_must', 'mc', 5702], ['s4_must', 'ox', 5703], ['s4_must', 'fix', 5704], ['s4_must', 'order', 5705], ['s4_must', 'mc', 5706], ['s4_must', 'ox', 5707], ['s4_must', 'fix', 5708], ['s4_must', 'order', 5709], ['s4_must', 'mc', 5710]] },
    { id: 'S4-H', step: 4, title: 'should — 하는 게 좋아요', sub: "should / shouldn't", items: [['s4_should', 'mc', 5801], ['s4_should', 'mc', 5802], ['s4_should', 'ox', 5803], ['s4_should', 'fix', 5804], ['s4_should', 'order', 5805], ['s4_should', 'mc', 5806], ['s4_should', 'ox', 5807], ['s4_should', 'fix', 5808], ['s4_should', 'order', 5809], ['s4_should', 'mc', 5810]] },
    { id: 'S4-I', step: 4, title: '최상급 the -est', sub: '가장 ~한 하나', items: [['s4_super', 'mc', 5901], ['s4_super', 'mc', 5902], ['s4_super', 'ox', 5903], ['s4_super', 'fix', 5904], ['s4_super', 'order', 5905], ['s4_super', 'mc', 5906], ['s4_super', 'ox', 5907], ['s4_super', 'fix', 5908], ['s4_super', 'order', 5909], ['s4_super', 'mc', 5910]] },
    { id: 'S4-J', step: 4, title: 'Step 4 총정리', sub: '미래 · 조동사 · 비교', items: [['s4_will', 'mc', 5951], ['s4_going_to', 'mc', 5952], ['s4_can', 'mc', 5953], ['s4_may', 'mc', 5954], ['s4_must', 'mc', 5955], ['s4_should', 'mc', 5956], ['s4_compare', 'mc', 5957], ['s4_super', 'mc', 5958], ['s4_can', 'ox', 5959], ['s4_should', 'fix', 5960], ['s4_must', 'order', 5961], ['s4_will', 'ox', 5962]] },

    /* ---------- Step 5 · 문장 완성 · 중등 기초 (11장) ---------- */
    { id: 'S5-A', step: 5, title: '전치사 in · on · at · under', sub: '장소와 시간을 콕', items: [['s5_prep', 'mc', 6101], ['s5_prep', 'mc', 6102], ['s5_prep', 'mc', 6103], ['s5_prep', 'fix', 6104], ['s5_prep', 'mc', 6105], ['s5_prep', 'ox', 6106], ['s5_prep', 'order', 6107], ['s5_prep', 'mc', 6108], ['s5_prep', 'fix', 6109]] },
    { id: 'S5-B', step: 5, title: '접속사 and · but · because', sub: '두 문장을 이어요', items: [['s5_conj', 'mc', 6201], ['s5_conj', 'mc', 6202], ['s5_conj', 'mc', 6203], ['s5_conj', 'order', 6204], ['s5_conj', 'ox', 6205], ['s5_conj', 'mc', 6206], ['s5_conj', 'order', 6207], ['s5_conj', 'mc', 6208], ['s5_conj', 'ox', 6209]] },
    { id: 'S5-C', step: 5, title: '문장 블록 조립 (어순)', sub: '주어 → 동사 → 나머지', items: [['s5_order', 'order', 6301], ['s5_order', 'order', 6302], ['s5_order', 'match', 6303], ['s5_order', 'order', 6304], ['s5_order', 'order', 6305], ['s5_order', 'match', 6306], ['s5_order', 'order', 6307], ['s5_order', 'order', 6308], ['s5_order', 'order', 6309]] },
    { id: 'S5-D', step: 5, title: '질문 ↔ 대답 짝꿍', sub: '의문사에 맞게 대답해요', items: [['s5_match', 'match', 6401], ['s5_match', 'mc', 6402], ['s5_match', 'ox', 6403], ['s5_match', 'match', 6404], ['s5_match', 'mc', 6405], ['s5_match', 'match', 6406], ['s5_match', 'ox', 6407], ['s5_match', 'mc', 6408], ['s5_match', 'match', 6409]] },
    { id: 'S5-E', step: 5, title: '시간 전치사 at · on · in', sub: '시각 at, 요일 on, 달·계절 in', items: [['s5_time', 'mc', 6501], ['s5_time', 'mc', 6502], ['s5_time', 'ox', 6503], ['s5_time', 'fix', 6504], ['s5_time', 'order', 6505], ['s5_time', 'mc', 6506], ['s5_time', 'ox', 6507], ['s5_time', 'fix', 6508], ['s5_time', 'order', 6509], ['s5_time', 'mc', 6510]] },
    { id: 'S5-F', step: 5, title: '의문사 what · who · where', sub: '대답을 보고 질문을 골라요', items: [['s5_wh', 'mc', 6601], ['s5_wh', 'mc', 6602], ['s5_wh', 'ox', 6603], ['s5_wh', 'fix', 6604], ['s5_wh', 'order', 6605], ['s5_wh', 'mc', 6606], ['s5_wh', 'ox', 6607], ['s5_wh', 'fix', 6608], ['s5_wh', 'order', 6609], ['s5_wh', 'mc', 6610]] },
    { id: 'S5-G', step: 5, title: 'to부정사 (~하는 것)', sub: 'want to · hope to · to read', items: [['s5_to', 'mc', 6701], ['s5_to', 'mc', 6702], ['s5_to', 'ox', 6703], ['s5_to', 'fix', 6704], ['s5_to', 'order', 6705], ['s5_to', 'mc', 6706], ['s5_to', 'ox', 6707], ['s5_to', 'fix', 6708], ['s5_to', 'order', 6709], ['s5_to', 'mc', 6710]] },
    { id: 'S5-H', step: 5, title: '동명사 -ing vs to부정사', sub: 'enjoy · finish · stop 뒤에는 ~ing', items: [['s5_ger', 'mc', 6801], ['s5_ger', 'mc', 6802], ['s5_ger', 'ox', 6803], ['s5_ger', 'fix', 6804], ['s5_ger', 'order', 6805], ['s5_ger', 'mc', 6806], ['s5_ger', 'ox', 6807], ['s5_ger', 'fix', 6808], ['s5_ger', 'order', 6809], ['s5_ger', 'mc', 6810]] },
    { id: 'S5-I', step: 5, title: '현재완료 have p.p.', sub: 'have/has + 과거분사', items: [['s5_pp', 'mc', 6901], ['s5_pp', 'mc', 6902], ['s5_pp', 'ox', 6903], ['s5_pp', 'fix', 6904], ['s5_pp', 'order', 6905], ['s5_pp', 'mc', 6906], ['s5_pp', 'ox', 6907], ['s5_pp', 'fix', 6908], ['s5_pp', 'order', 6909], ['s5_pp', 'mc', 6910]] },
    { id: 'S5-J', step: 5, title: '수동태 be p.p.', sub: 'is made by ~', items: [['s5_pass', 'mc', 7001], ['s5_pass', 'mc', 7002], ['s5_pass', 'ox', 7003], ['s5_pass', 'fix', 7004], ['s5_pass', 'order', 7005], ['s5_pass', 'mc', 7006], ['s5_pass', 'ox', 7007], ['s5_pass', 'fix', 7008], ['s5_pass', 'order', 7009], ['s5_pass', 'mc', 7010]] },
    { id: 'S5-K', step: 5, title: '관계대명사 who · which', sub: '사람은 who, 사물은 which', items: [['s5_rel', 'mc', 7101], ['s5_rel', 'mc', 7102], ['s5_rel', 'ox', 7103], ['s5_rel', 'fix', 7104], ['s5_rel', 'order', 7105], ['s5_rel', 'mc', 7106], ['s5_rel', 'ox', 7107], ['s5_rel', 'fix', 7108], ['s5_rel', 'order', 7109], ['s5_rel', 'mc', 7110]] }
  ];

  const STEPS = [
    { n: 0, title: '출발선', who: '이름 · a/an · be동사 · this/that', emoji: '🐣', color: 'mint' },
    { n: 1, title: '초등 기초', who: 'be부정/의문 · 일반동사 · There is', emoji: '🌱', color: 'sky' },
    { n: 2, title: '초등 심화', who: 'do·does · ~ing · 빈도부사', emoji: '🎯', color: 'coral' },
    { n: 3, title: '초등 중급', who: '과거형 · did · 불규칙', emoji: '🌿', color: 'olive' },
    { n: 4, title: '초등 고급', who: '미래 · 조동사 · 비교급', emoji: '🌳', color: 'plum' },
    { n: 5, title: '문장 완성', who: '전치사 · 의문사 · to부정사 · 수동태', emoji: '🏅', color: 'sand' }
  ];

  /* ---------- 문제 만들기 ---------- */
  function stableShuffle(key, arr) {
    const r = mk(hash(key));
    const out = shuf(r, arr);
    if (out.length > 2 && out.every((v, i) => v === i)) { const t = out[0]; out[0] = out[1]; out[1] = t; }
    return out;
  }

  function buildQ(gKey, kind, seed) {
    const gen = G[gKey];
    if (!gen) return null;
    if (gen.kinds.indexOf(kind) < 0) kind = gen.kinds[0];
    const r = mk(seed || 1);
    const body = gen.build(kind, r);
    if (!body) return null;
    const q = Object.assign({ g: gKey, kind, tag: gen.tag, step: gen.step }, body);
    q.qid = gKey + '|' + kind + '|' + (seed >>> 0);
    q.ask = body.ask || ASK[kind];
    if (q.kind === 'order') {
      const first = (q.tokens[0].t || '').toLowerCase().replace(/[^a-z]/g, '');
      const isQ = ['do', 'does', 'did', 'is', 'are', 'am', 'was', 'were', 'can', 'will', 'must', 'should', 'may', 'what', 'where', 'when', 'why', 'how', 'who', 'which', 'whose'].indexOf(first) >= 0;
      const last = q.tokens[q.tokens.length - 1];
      if (!/[.?!]$/.test(last.t)) last.t += isQ ? '?' : '.';
      q.display = stableShuffle(q.qid + '#d', q.tokens.map((_, i) => i));
      q.audio = q.tokens.map(t => t.t).join(' ');
    }
    if (q.kind === 'fix') {
      const f0 = (q.words[0].t || '').toLowerCase().replace(/[^a-z]/g, '');
      const isQF = ['do', 'does', 'did', 'is', 'are', 'am', 'was', 'were', 'can', 'will', 'must', 'should', 'may', 'what', 'where', 'when', 'why', 'how', 'who', 'which', 'whose'].indexOf(f0) >= 0;
      const lastW = q.words[q.words.length - 1];
      if (!/[.?!]$/.test(lastW.t)) lastW.t += isQF ? '?' : '.';
      q.toChoices = stableShuffle(q.qid + '#c', q.toChoices || [q.to]);
      q.audio = q.words.map(w => w.t).join(' ');
      q.broken = q.words.map(w => w.t).join(' ');
      const w2 = q.words.slice();
      w2[q.answer] = { t: q.to, c: 'v' };
      q.fixed = w2.map(w => w.t).join(' ');
    }
    if (q.kind === 'mc') {
      if (!q.audio) q.audio = q.stem.replace('___', q.choices[q.answer]);
    }
    if (q.kind === 'match') {
      q.rightOrder = stableShuffle(q.qid + '#m', q.pairs.map((_, i) => i));
      q.audio = 'Match. ' + q.pairs.map(p => p.l + ' ' + p.r).join(' ');
    }
    if (q.kind === 'ox' && !q.audio) q.audio = demoText(q);
    return q;
  }

  function demoText(q) {
    return q.sentence;
  }

  /* 문제의 대표 문장 (중복 검사·미리보기용) */
  function qText(q) {
    if (!q) return '';
    if (q.kind === 'mc') return q.stem.replace('___', q.choices[q.answer]);
    if (q.kind === 'ox') return q.sentence;
    if (q.kind === 'fix') return q.broken;
    if (q.kind === 'order') return q.audio;
    if (q.kind === 'match') return q.pairs.map(p => p.l + '=' + p.r).join('|');
    return q.qid;
  }

  /* 같은 규칙의 다른 문제(쌍둥이). 가능하면 유형도 바꿔 본다. */
  function makeTwin(q, salt, avoidTexts) {
    const gen = G[q.g];
    if (!gen) return null;
    const avoid = avoidTexts || [];
    const kinds = gen.kinds.slice();
    const firstKind = q.kind;
    const altKinds = kinds.filter(k => k !== firstKind);
    for (let i = 0; i < 14; i++) {
      const useAlt = altKinds.length && ((salt + i) % 2 === 1);
      const kind = useAlt ? altKinds[(i + salt) % altKinds.length] : firstKind;
      const cand = buildQ(q.g, kind, (hash(q.qid + '|twin|' + salt + '|' + i) % 900000) + 31);
      if (!cand) continue;
      const txt = qText(cand);
      if (txt === qText(q)) continue;
      if (avoid.indexOf(txt) >= 0) continue;
      cand.origin = 'twin';
      return cand;
    }
    return null;
  }

  /* ---------- 회차별 난이도: ★1 기초 → ★★2 응용 → ★★★3 함정 혼합 ---------- */
  const LEVEL_TAG = { 1: '★1 기초', 2: '★★2 응용', 3: '★★★3 함정' };
  function levelOf(salt) {
    const s = Number(salt) || 1;
    return s <= 1 ? 1 : s === 2 ? 2 : 3;
  }
  /* 같은 학습지라도 회차가 바뀌면 유형 조합이 달라진다 */
  function kindFor(sheetKind, gen, level, idx) {
    if (level <= 1) return sheetKind;
    const ks = (gen && gen.kinds) ? gen.kinds.slice() : [sheetKind];
    if (ks.indexOf(sheetKind) < 0) ks.unshift(sheetKind);
    if (level === 2) return idx % 2 === 1 ? ks[(ks.indexOf(sheetKind) + 1) % ks.length] : sheetKind;
    const traps = ks.filter(k => k === 'ox' || k === 'fix');
    if (traps.length && idx % 2 === 0) return traps[Math.floor(idx / 2) % traps.length];
    return ks[(idx + 1) % ks.length];
  }

  /* 시트 빌드: salt(회차)가 커지면 같은 학습지도 새 문제가 되고,
     문항 수도 원하는 만큼(10/15/20/30) 채운다. */
  function buildSheetItems(sheet, salt, count, levelIn) {
    const base = sheet.items || [];
    const want = Math.max(1, count || base.length);
    /* 난이도는 '완주한 횟수'로 정해진다(기본은 회차). 몇 번 열어 봤는지와 무관하게
       ★1을 끝내야 ★★2, ★★2를 끝내야 ★★★3이 나온다. */
    const level = levelIn || levelOf(salt);
    const out = [];
    const seen = {};
    for (let idx = 0; idx < want; idx++) {
      const it = base[idx % base.length];
      const round = Math.floor(idx / base.length);
      const gen = G[it[0]];
      const kind = kindFor(it[1], gen, level, idx);
      let q = null, fresh = null;
      for (let k = 0; k < 24; k++) {
        const seed = it[2] + (salt || 0) * 7919 + round * 977 + k * 13;
        q = buildQ(it[0], kind, seed);
        if (!q) continue;
        if (seen[qText(q)]) continue;
        /* 함정 회차(★★★3): O/X는 일부러 틀린 문장을 먼저 보여 준다 */
        if (level >= 3 && q.kind === 'ox' && q.answer === true && k < 8) continue;
        fresh = q; break;
      }
      q = fresh || q;
      if (q) { seen[qText(q)] = 1; q.level = level; out.push(q); }
    }
    return out;
  }

  global.GW = {
    G, TAGS, SHEETS, STEPS, buildQ, buildSheetItems, makeTwin, qText, mk, hash, pick, shuf,
    KIDS, VB, ING_VB, NOUNS, IRREG, REG_VB, levelOf, LEVEL_TAG
  };
})(window);
