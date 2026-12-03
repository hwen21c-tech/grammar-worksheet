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
    { b: 'fix', s: 'fixes', ing: 'fixing', past: 'fixed', objs: ['bikes', 'the robot', 'my toy', 'the chair'] },
    { b: 'carry', s: 'carries', ing: 'carrying', past: 'carried', objs: ['a bag', 'the box', 'my books'] },
    { b: 'cook', s: 'cooks', ing: 'cooking', past: 'cooked', objs: ['dinner', 'pasta', 'rice', 'soup'] },
    { b: 'sing', s: 'sings', ing: 'singing', past: 'sang', objs: ['songs', 'a song', 'happy songs'] },
    { b: 'jump', s: 'jumps', ing: 'jumping', past: 'jumped', objs: ['high', 'over the rope', 'on the bed'] },
    { b: 'kick', s: 'kicks', ing: 'kicking', past: 'kicked', objs: ['the ball', 'a goal', 'the door'] },
    { b: 'wash', s: 'washes', ing: 'washing', past: 'washed', objs: ['the dishes', 'my hands', 'the car'] },
    { b: 'help', s: 'helps', ing: 'helping', past: 'helped', objs: ['my mom', 'the teacher', 'my friends', 'my dad'] },
    { b: 'open', s: 'opens', ing: 'opening', past: 'opened', objs: ['the window', 'the box', 'the door'] },
    { b: 'walk', s: 'walks', ing: 'walking', past: 'walked', objs: ['to school', 'the dog', 'in the park'] },
    { b: 'talk', s: 'talks', ing: 'talking', past: 'talked', objs: ['to me', 'with friends', 'on the phone'] },
    { b: 'swim', s: 'swims', ing: 'swimming', past: 'swam', objs: ['in the pool', 'very fast', 'with Dad'] },
    { b: 'run', s: 'runs', ing: 'running', past: 'ran', objs: ['to school', 'very fast', 'in the park'] },
    { b: 'write', s: 'writes', ing: 'writing', past: 'wrote', objs: ['a letter', 'my name', 'a story', 'an email'] },
    { b: 'sleep', s: 'sleeps', ing: 'sleeping', past: 'slept', objs: ['well', 'in my room', 'on the sofa'] },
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
    { b: 'go', p: 'went', o: 'to school' }, { b: 'eat', p: 'ate', o: 'an apple' },
    { b: 'see', p: 'saw', o: 'a movie' }, { b: 'make', p: 'made', o: 'a cake' },
    { b: 'take', p: 'took', o: 'a bus' }, { b: 'buy', p: 'bought', o: 'a book' },
    { b: 'write', p: 'wrote', o: 'a letter' }, { b: 'run', p: 'ran', o: 'to the park' },
    { b: 'swim', p: 'swam', o: 'in the pool' }, { b: 'sing', p: 'sang', o: 'a song' },
    { b: 'drink', p: 'drank', o: 'some milk' }, { b: 'come', p: 'came', o: 'home early' },
    { b: 'get', p: 'got', o: 'a gift' }, { b: 'sleep', p: 'slept', o: 'well' },
    { b: 'teach', p: 'taught', o: 'us English' }, { b: 'fly', p: 'flew', o: 'to Busan' },
    { b: 'ride', p: 'rode', o: 'a bike' }, { b: 'speak', p: 'spoke', o: 'English' },
    { b: 'meet', p: 'met', o: 'my friend' }, { b: 'find', p: 'found', o: 'a key' },
    { b: 'lose', p: 'lost', o: 'my pencil' }, { b: 'throw', p: 'threw', o: 'a ball' },
    { b: 'catch', p: 'caught', o: 'the ball' }, { b: 'stand', p: 'stood', o: 'in line' }
  ];

  /* 오답 태그 (약점 카운터 단위) */
  const TAGS = {
    pronoun_basic: { ko: 'I · You · He · She', step: 0 },
    a_an_s: { ko: 'a / an · -s', step: 0 },
    am_is_are_basic: { ko: 'am · is · are', step: 0 },
    be_negative: { ko: 'be동사 부정문', step: 1 },
    be_question: { ko: 'be동사 의문문', step: 1 },
    this_that: { ko: 'This · That · These · Those', step: 1 },
    pronoun_replace: { ko: '인칭대명사 바꾸기', step: 1 },
    do_does: { ko: 'do / does', step: 2 },
    is_are: { ko: 'is·are / do·does 구분', step: 2 },
    pronoun_answer: { ko: '질문 속 인물 → 대명사 답', step: 2 },
    does_base_verb: { ko: 'does 뒤 동사원형', step: 2 },
    present_prog: { ko: '현재진행형 be + ~ing', step: 2 },
    past_be: { ko: 'was / were', step: 3 },
    past_did: { ko: 'did + 동사원형', step: 3 },
    irregular_past: { ko: '불규칙 과거형', step: 3 },
    past_prog: { ko: '과거진행형', step: 3 },
    future_will: { ko: 'will 미래', step: 4 },
    going_to: { ko: 'be going to', step: 4 },
    modal: { ko: '조동사 can · must · should', step: 4 },
    comparative: { ko: '비교급 · 최상급', step: 4 },
    preposition: { ko: '전치사 in · on · at · under', step: 5 },
    conjunction: { ko: '접속사 and · but · because', step: 5 },
    word_order: { ko: '문장 어순', step: 5 },
    qna: { ko: '질문 ↔ 대답', step: 5 }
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
        { a: 'She was hungry', b: 'she made a sandwich', c: 'so', bad: 'because', ko: '배고파서 샌드위치를 만들었어요' }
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

  /* ---------- 학습지 정의 (23장 × 9문항 = 207문항) ---------- */
  const SHEETS = [
    { id: 'S0-A', step: 0, title: 'I · You · He · She 그림 짝꿍', sub: '그림만 봐도 풀 수 있어요', items: [['s0_pron', 'mc', 1101], ['s0_pron', 'mc', 1102], ['s0_pron', 'match', 1103], ['s0_pron', 'ox', 1104], ['s0_pron', 'match', 1105], ['s0_be', 'mc', 1106], ['s0_be', 'ox', 1107], ['s0_article', 'mc', 1108], ['s0_article', 'ox', 1109]] },
    { id: 'S0-B', step: 0, title: '하나(a/an) vs 여러 개(-s)', sub: '사과 하나, 사과 여러 개', items: [['s0_article', 'mc', 1201], ['s0_article', 'mc', 1202], ['s0_article', 'ox', 1203], ['s0_article', 'fix', 1204], ['s0_article', 'mc', 1205], ['s0_article', 'fix', 1206], ['s0_article', 'ox', 1207], ['s0_pron', 'mc', 1208], ['s0_be', 'order', 1209]] },
    { id: 'S0-C', step: 0, title: 'am · is · are 짝꿍', sub: '나는 am, 너는 are', items: [['s0_be', 'mc', 1301], ['s0_be', 'mc', 1302], ['s0_be', 'fix', 1303], ['s0_be', 'order', 1304], ['s0_be', 'ox', 1305], ['s0_be', 'mc', 1306], ['s0_be', 'fix', 1307], ['s0_be', 'order', 1308], ['s0_article', 'mc', 1309]] },
    { id: 'S1-A', step: 1, title: 'be동사 부정문 — ~이 아니에요', sub: "isn't · aren't · am not", items: [['s1_be_neg', 'mc', 2101], ['s1_be_neg', 'fix', 2102], ['s1_be_neg', 'ox', 2103], ['s1_be_neg', 'order', 2104], ['s1_be_neg', 'mc', 2105], ['s1_be_neg', 'fix', 2106], ['s1_be_neg', 'ox', 2107], ['s0_be', 'mc', 2108], ['s1_be_neg', 'mc', 2109]] },
    { id: 'S1-B', step: 1, title: 'be동사 의문문 — 질문 만들기', sub: 'be동사를 주어 앞으로!', items: [['s1_be_q', 'order', 2201], ['s1_be_q', 'mc', 2202], ['s1_be_q', 'ox', 2203], ['s1_be_q', 'fix', 2204], ['s1_be_q', 'order', 2205], ['s1_be_q', 'mc', 2206], ['s1_be_q', 'ox', 2207], ['s1_be_q', 'fix', 2208], ['s1_dem', 'mc', 2209]] },
    { id: 'S1-C', step: 1, title: 'This/That · 인칭대명사 바꾸기', sub: 'This is ↔ These are', items: [['s1_dem', 'mc', 2301], ['s1_dem', 'ox', 2302], ['s1_dem', 'fix', 2303], ['s1_dem', 'mc', 2304], ['s1_pron_replace', 'mc', 2305], ['s1_pron_replace', 'mc', 2306], ['s1_pron_replace', 'match', 2307], ['s1_pron_replace', 'ox', 2308], ['s1_pron_replace', 'match', 2309]] },
    { id: 'S2-A', step: 2, title: 'do vs does 기본기', sub: '3인칭 단수는 Does', items: [['s2_do_does', 'mc', 3101], ['s2_do_does', 'mc', 3102], ['s2_do_does', 'ox', 3103], ['s2_do_does', 'fix', 3104], ['s2_do_does', 'order', 3105], ['s2_do_does', 'mc', 3106], ['s2_do_does', 'ox', 3107], ['s2_do_does', 'fix', 3108], ['s2_do_does', 'order', 3109]] },
    { id: 'S2-B', step: 2, title: 'is/are vs do/does 섞어 풀기', sub: 'be동사와 일반동사를 구분해요', items: [['s2_mix_be_do', 'mc', 3201], ['s2_mix_be_do', 'mc', 3202], ['s2_mix_be_do', 'fix', 3203], ['s2_mix_be_do', 'ox', 3204], ['s2_mix_be_do', 'mc', 3205], ['s2_mix_be_do', 'fix', 3206], ['s2_do_does', 'mc', 3207], ['s2_mix_be_do', 'ox', 3208], ['s2_mix_be_do', 'mc', 3209]] },
    { id: 'S2-C', step: 2, title: '질문 속 인물 → 대명사로 답하기', sub: 'Does Mina...? → Yes, she does.', items: [['s2_pron_answer', 'match', 3301], ['s2_pron_answer', 'mc', 3302], ['s2_pron_answer', 'ox', 3303], ['s2_pron_answer', 'order', 3304], ['s2_pron_answer', 'mc', 3305], ['s2_pron_answer', 'ox', 3306], ['s2_pron_answer', 'match', 3307], ['s2_pron_answer', 'mc', 3308], ['s2_pron_answer', 'order', 3309]] },
    { id: 'S2-D', step: 2, title: 'does 뒤엔 동사원형 (🧲 자석 규칙)', sub: 'Does가 -s를 쏙 가져가요', items: [['s2_does_base', 'mc', 3401], ['s2_does_base', 'ox', 3402], ['s2_does_base', 'fix', 3403], ['s2_does_base', 'order', 3404], ['s2_does_base', 'mc', 3405], ['s2_does_base', 'ox', 3406], ['s2_does_base', 'fix', 3407], ['s2_does_base', 'mc', 3408], ['s2_does_base', 'order', 3409]] },
    { id: 'S2-E', step: 2, title: '현재진행형 be + ~ing', sub: '지금 하고 있는 일', items: [['s2_progressive', 'mc', 3501], ['s2_progressive', 'mc', 3502], ['s2_progressive', 'fix', 3503], ['s2_progressive', 'ox', 3504], ['s2_progressive', 'order', 3505], ['s2_progressive', 'mc', 3506], ['s2_progressive', 'fix', 3507], ['s2_progressive', 'ox', 3508], ['s2_progressive', 'order', 3509]] },
    { id: 'S3-A', step: 3, title: 'was / were 과거 be동사', sub: '어제는 was, were', items: [['s3_past_be', 'mc', 4101], ['s3_past_be', 'mc', 4102], ['s3_past_be', 'fix', 4103], ['s3_past_be', 'ox', 4104], ['s3_past_be', 'mc', 4105], ['s3_past_be', 'fix', 4106], ['s3_past_be', 'ox', 4107], ['s3_past_be', 'mc', 4108], ['s3_irregular', 'match', 4109]] },
    { id: 'S3-B', step: 3, title: 'did + 동사원형', sub: 'Did 뒤에도 동사원형', items: [['s3_past_did', 'mc', 4201], ['s3_past_did', 'mc', 4202], ['s3_past_did', 'ox', 4203], ['s3_past_did', 'fix', 4204], ['s3_past_did', 'order', 4205], ['s3_past_did', 'mc', 4206], ['s3_past_did', 'ox', 4207], ['s3_past_did', 'fix', 4208], ['s3_past_did', 'order', 4209]] },
    { id: 'S3-C', step: 3, title: '불규칙 과거형', sub: 'go → went, eat → ate', items: [['s3_irregular', 'mc', 4301], ['s3_irregular', 'match', 4302], ['s3_irregular', 'ox', 4303], ['s3_irregular', 'mc', 4304], ['s3_irregular', 'match', 4305], ['s3_irregular', 'ox', 4306], ['s3_irregular', 'mc', 4307], ['s3_irregular', 'match', 4308], ['s3_irregular', 'ox', 4309]] },
    { id: 'S3-D', step: 3, title: '과거진행형 was/were + ~ing', sub: '그때 하고 있었어요', items: [['s3_past_prog', 'mc', 4401], ['s3_past_prog', 'mc', 4402], ['s3_past_prog', 'order', 4403], ['s3_past_prog', 'ox', 4404], ['s3_past_prog', 'fix', 4405], ['s3_past_prog', 'mc', 4406], ['s3_past_prog', 'ox', 4407], ['s3_past_prog', 'order', 4408], ['s3_past_prog', 'fix', 4409]] },
    { id: 'S4-A', step: 4, title: 'will 미래', sub: 'will + 동사원형', items: [['s4_will', 'mc', 5101], ['s4_will', 'order', 5102], ['s4_will', 'fix', 5103], ['s4_will', 'ox', 5104], ['s4_will', 'mc', 5105], ['s4_will', 'order', 5106], ['s4_will', 'fix', 5107], ['s4_will', 'ox', 5108], ['s4_going_to', 'mc', 5109]] },
    { id: 'S4-B', step: 4, title: 'be going to', sub: '이미 정한 미래', items: [['s4_going_to', 'mc', 5201], ['s4_going_to', 'mc', 5202], ['s4_going_to', 'ox', 5203], ['s4_going_to', 'order', 5204], ['s4_going_to', 'fix', 5205], ['s4_going_to', 'mc', 5206], ['s4_going_to', 'ox', 5207], ['s4_going_to', 'order', 5208], ['s4_will', 'mc', 5209]] },
    { id: 'S4-C', step: 4, title: '조동사 can · must · should', sub: '조동사 뒤엔 동사원형', items: [['s4_modal', 'mc', 5301], ['s4_modal', 'mc', 5302], ['s4_modal', 'fix', 5303], ['s4_modal', 'ox', 5304], ['s4_modal', 'mc', 5305], ['s4_modal', 'fix', 5306], ['s4_modal', 'ox', 5307], ['s4_modal', 'mc', 5308], ['s4_modal', 'fix', 5309]] },
    { id: 'S4-D', step: 4, title: '비교급 · 최상급', sub: 'taller than, the tallest', items: [['s4_compare', 'mc', 5401], ['s4_compare', 'mc', 5402], ['s4_compare', 'fix', 5403], ['s4_compare', 'ox', 5404], ['s4_compare', 'mc', 5405], ['s4_compare', 'mc', 5406], ['s4_compare', 'fix', 5407], ['s4_compare', 'ox', 5408], ['s4_compare', 'mc', 5409]] },
    { id: 'S5-A', step: 5, title: '전치사 in · on · at · under', sub: '장소와 시간을 콕', items: [['s5_prep', 'mc', 6101], ['s5_prep', 'mc', 6102], ['s5_prep', 'mc', 6103], ['s5_prep', 'fix', 6104], ['s5_prep', 'mc', 6105], ['s5_prep', 'ox', 6106], ['s5_prep', 'order', 6107], ['s5_prep', 'mc', 6108], ['s5_prep', 'fix', 6109]] },
    { id: 'S5-B', step: 5, title: '접속사 and · but · because', sub: '두 문장을 이어요', items: [['s5_conj', 'mc', 6201], ['s5_conj', 'mc', 6202], ['s5_conj', 'mc', 6203], ['s5_conj', 'order', 6204], ['s5_conj', 'ox', 6205], ['s5_conj', 'mc', 6206], ['s5_conj', 'order', 6207], ['s5_conj', 'mc', 6208], ['s5_conj', 'ox', 6209]] },
    { id: 'S5-C', step: 5, title: '문장 블록 조립 (어순)', sub: '주어 → 동사 → 나머지', items: [['s5_order', 'order', 6301], ['s5_order', 'order', 6302], ['s5_order', 'match', 6303], ['s5_order', 'order', 6304], ['s5_order', 'order', 6305], ['s5_order', 'match', 6306], ['s5_order', 'order', 6307], ['s5_order', 'order', 6308], ['s5_order', 'order', 6309]] },
    { id: 'S5-D', step: 5, title: '질문 ↔ 대답 짝꿍', sub: '의문사에 맞게 대답해요', items: [['s5_match', 'match', 6401], ['s5_match', 'mc', 6402], ['s5_match', 'ox', 6403], ['s5_match', 'match', 6404], ['s5_match', 'mc', 6405], ['s5_match', 'match', 6406], ['s5_match', 'ox', 6407], ['s5_match', 'mc', 6408], ['s5_match', 'match', 6409]] }
  ];

  const STEPS = [
    { n: 0, title: '출발선', who: '둘째 · 영어 첫걸음', emoji: '🐣', color: 'mint' },
    { n: 1, title: '초등 기초', who: 'am·is·are / this·that', emoji: '🌱', color: 'sky' },
    { n: 2, title: '초등 심화', who: 'do·does / 대명사 / ~ing', emoji: '🎯', color: 'coral' },
    { n: 3, title: '초등 중급', who: '과거형 did / was·were', emoji: '🌿', color: 'olive' },
    { n: 4, title: '초등 고급', who: 'will / 조동사 / 비교급', emoji: '🌳', color: 'plum' },
    { n: 5, title: '문장 완성', who: '전치사 / 접속사 / 어순', emoji: '🏅', color: 'sand' }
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
      const isQ = ['do', 'does', 'did', 'is', 'are', 'am', 'was', 'were', 'can', 'will', 'must', 'should'].indexOf(first) >= 0;
      const last = q.tokens[q.tokens.length - 1];
      if (!/[.?!]$/.test(last.t)) last.t += isQ ? '?' : '.';
      q.display = stableShuffle(q.qid + '#d', q.tokens.map((_, i) => i));
      q.audio = q.tokens.map(t => t.t).join(' ');
    }
    if (q.kind === 'fix') {
      const f0 = (q.words[0].t || '').toLowerCase().replace(/[^a-z]/g, '');
      const isQF = ['do', 'does', 'did', 'is', 'are', 'am', 'was', 'were', 'can', 'will', 'must', 'should'].indexOf(f0) >= 0;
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

  /* 시트 빌드: salt가 커지면 같은 학습지도 새 문제가 된다.
     count를 주면 그 수만큼 문항을 채운다(9/15/20문제). 9를 넘으면
     학습지의 문제 틀을 돌려 가며 변형 문제를 이어 붙인다. */
  function buildSheetItems(sheet, salt, count) {
    const base = sheet.items || [];
    const want = Math.max(1, count || base.length);
    const out = [];
    const seen = {};
    for (let idx = 0; idx < want; idx++) {
      const it = base[idx % base.length];
      const round = Math.floor(idx / base.length);
      let q = null, fresh = null;
      for (let k = 0; k < 10; k++) {
        q = buildQ(it[0], it[1], it[2] + (salt || 0) * 7919 + round * 977 + k * 13);
        if (!q) continue;
        if (!seen[qText(q)]) { fresh = q; break; }
      }
      q = fresh || q;
      if (q) { seen[qText(q)] = 1; out.push(q); }
    }
    return out;
  }

  global.GW = {
    G, TAGS, SHEETS, STEPS, buildQ, buildSheetItems, makeTwin, qText, mk, hash, pick, shuf,
    KIDS, VB, ING_VB, NOUNS, IRREG
  };
})(window);
