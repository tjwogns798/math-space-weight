// ===== 문제 생성기 (3학년 2학기 · 들이와 무게) =====
// 문제는 미리 저장해 두지 않고 매번 무작위로 만들어 냅니다.
// 문제 형식:
//   { kind: 통계용 유형 이름, key: 중복 방지용, type: 'mc'|'num'|'num2'|'ox',
//     text, figure(SVG/HTML 문자열), options:[{label}], answer, multi, unit, units:[큰 단위, 작은 단위], explain }
const Problems = (() => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const pair = arr => { const s = shuffle(arr); return [s[0], s[1]]; };

  function mc(p, opts) {
    const sh = shuffle(opts);
    p.type = 'mc';
    p.options = sh.map(o => ({ label: o.label }));
    const idx = sh.map((o, i) => (o.ok ? i : -1)).filter(i => i >= 0);
    p.answer = p.multi ? idx : idx[0];
    return p;
  }
  // 순서를 섞지 않는 보기 (가/나/같아요 처럼)
  function mcFixed(p, opts) {
    p.type = 'mc';
    p.options = opts.map(o => ({ label: o.label }));
    p.answer = opts.findIndex(o => o.ok);
    return p;
  }
  const ox = (prefix, bank) => () => { const [t, a, e] = pick(bank); return { kind: 'O/X 개념 확인', key: prefix + t, type: 'ox', text: t, answer: a, explain: e }; };

  // 단위 표기: 2300 → "2 L 300 mL"
  const U = {
    L: { big: 'L', small: 'mL', what: '들이', eun: '는', reul: '를', ye: '예요' },
    kg: { big: 'kg', small: 'g', what: '무게', eun: '은', reul: '을', ye: '이에요' },
  };
  const n = (v, u) => `${v}&nbsp;${u}`;
  function fmt(v, u) {
    const a = Math.floor(v / 1000), b = v % 1000;
    if (!a) return n(b, u.small);
    if (!b) return n(a, u.big);
    return n(a, u.big) + ' ' + n(b, u.small);
  }
  const num2 = (p, v, u) => Object.assign(p, { type: 'num2', units: [u.big, u.small], answer: [Math.floor(v / 1000), v % 1000] });

  // 수준별 '몇 L 몇 mL' 만들기 (작은 단위 값)
  function smallPart(level) {
    if (level === 0) return R(1, 8) * 100;
    if (level === 1) return R(1, 9) * 100;
    return pick([R(1, 99) * 10, R(1, 19) * 50]);
  }

  // ===== 공통: 단위 바꾸기 =====
  function toSmall(u, key) {
    return {
      min: 0, w: 3,
      make(level) {
        const a = R(1, 9);
        let b = level === 0 ? R(1, 9) * 100 : pick([R(1, 99) * 10, R(1, 9) * 100]);
        if (level >= 1 && Math.random() < 0.4) b = R(1, 9) * 10;   // 2 L 50 mL 같은 함정
        const v = a * 1000 + b;
        return { kind: '단위 바꾸기', key: key + 'ts' + v, type: 'num', unit: u.small, answer: v,
          text: `<b>${fmt(v, u)}</b>${u.eun} 몇 ${u.small}인가요?`,
          explain: `1&nbsp;${u.big} = 1000&nbsp;${u.small}이므로 ${n(a, u.big)} = ${n(a * 1000, u.small)}, 여기에 ${n(b, u.small)}${u.reul} 더하면 ${n(v, u.small)}${u.ye}.` };
      },
    };
  }
  function toMixed(u, key) {
    return {
      min: 0, w: 3,
      make(level) {
        const a = R(1, 9), b = level === 0 ? R(1, 9) * 100 : level === 1 ? R(1, 99) * 10 : pick([R(1, 9) * 10, R(1, 99) * 10]);
        const v = a * 1000 + b;
        return num2({ kind: '단위 바꾸기', key: key + 'tm' + v,
          text: `<b>${n(v, u.small)}</b>${u.eun} 몇 ${u.big} 몇 ${u.small}인가요?`,
          explain: `1000&nbsp;${u.small} = 1&nbsp;${u.big}${u.ye}. ${n(v, u.small)} = ${n(a * 1000, u.small)} + ${n(b, u.small)} = ${fmt(v, u)}${u.ye}.` }, v, u);
      },
    };
  }
  // 두 양 비교 (몇 L 몇 mL ↔ mL)
  function compare(u, key) {
    return {
      min: 1, w: 2,
      make(level) {
        const a = R(1, 6);
        const b = pick([R(1, 9) * 10, R(1, 9) * 100, R(1, 99) * 10]);
        const v1 = a * 1000 + b;
        // 헷갈리기 쉬운 값: 숫자를 이어 붙인 것, 또는 같은 값
        const cands = [Number(String(a) + String(b)), v1, v1 + pick([-100, 100, -10, 10, 50])].filter(x => x > 0 && x < 10000 && Math.floor(x / 1000) <= 9);
        const v2 = pick(cands);
        const left = Math.random() < 0.5;
        const A = left ? fmt(v1, u) : n(v2, u.small), B = left ? n(v2, u.small) : fmt(v1, u);
        const va = left ? v1 : v2, vb = left ? v2 : v1;
        return mcFixed({ kind: `${u.what} 비교하기`, key: key + 'cmp' + va + '-' + vb,
          text: `${u.what === '무게' ? '더 무거운' : '들이가 더 많은'} 것은?<br><b>가: ${A}</b> &nbsp; <b>나: ${B}</b>`,
          explain: `단위를 같게 바꿔 비교해요. 가 = ${n(va, u.small)}, 나 = ${n(vb, u.small)}이에요.` }, [
          { label: '가', ok: va > vb }, { label: '나', ok: vb > va }, { label: '같아요', ok: va === vb },
        ]);
      },
    };
  }

  // ===== 공통: 덧셈과 뺄셈 =====
  function addGen(u, key) {
    return {
      min: 0, w: 3,
      make(level) {
        let a1, a2, b1, b2;
        for (;;) {
          a1 = R(1, 5); a2 = R(1, 4); b1 = smallPart(level); b2 = smallPart(level);
          if (level === 0 ? b1 + b2 < 1000 : b1 + b2 > 1000) break;
        }
        const x = a1 * 1000 + b1, y = a2 * 1000 + b2, s = x + y;
        const carry = b1 + b2 >= 1000;
        return num2({ kind: `${u.what}의 덧셈`, key: key + 'add' + x + '+' + y,
          text: `<b>${fmt(x, u)} + ${fmt(y, u)}</b><br>= □&nbsp;${u.big} □&nbsp;${u.small}`,
          explain: carry
            ? `${u.small}끼리 더하면 ${n(b1 + b2, u.small)} = 1&nbsp;${u.big} ${n(b1 + b2 - 1000, u.small)}이므로 ${u.big}에 1을 받아올림해요. → ${fmt(s, u)}`
            : `${u.big}끼리, ${u.small}끼리 더해요. ${a1}+${a2}=${a1 + a2}, ${b1}+${b2}=${b1 + b2} → ${fmt(s, u)}` }, s, u);
      },
    };
  }
  function subGen(u, key) {
    return {
      min: 0, w: 3,
      make(level) {
        let a1, a2, b1, b2;
        for (;;) {
          a1 = R(2, 8); a2 = R(1, a1 - 1); b1 = smallPart(level); b2 = smallPart(level);
          if (level === 0 ? b1 >= b2 : b1 < b2) break;
        }
        const x = a1 * 1000 + b1, y = a2 * 1000 + b2, d = x - y;
        return num2({ kind: `${u.what}의 뺄셈`, key: key + 'sub' + x + '-' + y,
          text: `<b>${fmt(x, u)} − ${fmt(y, u)}</b><br>= □&nbsp;${u.big} □&nbsp;${u.small}`,
          explain: b1 < b2
            ? `${u.small}끼리 뺄 수 없으므로 1&nbsp;${u.big}를 ${n(1000, u.small)}로 받아내림해요. ${b1 + 1000}−${b2}=${b1 + 1000 - b2}, ${a1 - 1}−${a2}=${a1 - 1 - a2} → ${fmt(d, u)}`
            : `${u.big}끼리, ${u.small}끼리 빼요. ${a1}−${a2}=${a1 - a2}, ${b1}−${b2}=${b1 - b2} → ${fmt(d, u)}` }, d, u);
      },
    };
  }
  function smallSum(u, key) {
    return {
      min: 0, w: 1,
      make() {
        let b1, b2; do { b1 = R(2, 9) * 100; b2 = R(2, 9) * 100; } while (b1 + b2 <= 1000);
        const s = b1 + b2;
        return num2({ kind: `${u.what}의 덧셈`, key: key + 'ss' + b1 + '+' + b2,
          text: `<b>${n(b1, u.small)} + ${n(b2, u.small)}</b>${u.eun} 몇 ${u.big} 몇 ${u.small}인가요?`,
          explain: `${n(b1, u.small)} + ${n(b2, u.small)} = ${n(s, u.small)} = ${fmt(s, u)}${u.ye}.` }, s, u);
      },
    };
  }

  // ===== 그림 재료 =====
  // [이름, 그림, 실제 들이(mL)/무게(g) 어림값] — 그림 속 결과가 실제 생활과 어긋나지 않도록 순서를 맞춤
  const CONTAINERS = [['물병', '🍶', 500], ['보온병', '🧴', 700], ['꽃병', '🏺', 1000], ['주전자', '🫖', 2000], ['냄비', '🍲', 3000], ['양동이', '🪣', 8000], ['어항', '🐠', 20000]];
  const OBJECTS = [['딸기', '🍓', 20], ['지우개', '🧽', 25], ['풀', '🧴', 40], ['가위', '✂️', 60], ['귤', '🍊', 100], ['야구공', '⚾', 145], ['공책', '📒', 160], ['필통', '✏️', 220], ['사과', '🍎', 300], ['책', '📕', 450], ['배', '🍐', 550], ['수박', '🍉', 5000]];
  // k개를 골라 실제 값이 큰 것부터 차례로
  const ordered = (list, k) => shuffle(list).slice(0, k).sort((a, b) => b[2] - a[2]);
  // 두 개를 골라 [큰 것, 작은 것]을 화면에 놓을 순서(섞음)와 함께
  function duo(list) { const [hi, lo] = ordered(list, 2); return Math.random() < 0.5 ? { A: hi, B: lo, aBig: true } : { A: lo, B: hi, aBig: false }; }
  const counts = (k, lo, hi) => { let c; do { c = Array.from({ length: k }, () => R(lo, hi)); } while (new Set(c).size < k); return c.sort((a, b) => b - a); };

  // ================= 1차시: 들이 비교하기 =================
  const L1 = [
    { min: 0, w: 3,
      make() {
        const { A, B, aBig } = duo(CONTAINERS); const [hi, lo] = counts(2, 3, 9), a = aBig ? hi : lo, b = aBig ? lo : hi;
        return mc({ kind: '컵 수로 들이 비교', key: 'cc' + A[0] + B[0] + a + b,
          text: `두 그릇에 물을 가득 채운 뒤, <b>같은 컵</b>으로 덜어 냈어요. 들이가 <b>더 많은</b> 그릇은?`,
          figure: Meas.cupCount([{ name: A[1] + A[0], n: a }, { name: B[1] + B[0], n: b }], '🥛'),
          explain: `같은 컵으로 덜어 냈을 때 컵 수가 많을수록 들이가 많아요. ${A[0]} ${a}컵, ${B[0]} ${b}컵이에요.` },
          [{ label: A[0], ok: a > b }, { label: B[0], ok: b > a }]);
      } },
    { min: 0, w: 2,
      make() {
        const { A, B, aBig } = duo(CONTAINERS); const [hi, lo] = counts(2, 3, 9), a = aBig ? hi : lo, b = aBig ? lo : hi;
        const [big, small] = a > b ? [A, B] : [B, A];
        return { kind: '컵 수로 들이 비교', key: 'cd' + A[0] + B[0] + a + b, type: 'num', unit: '컵', answer: Math.abs(a - b),
          text: `같은 컵으로 덜어 냈어요. <b>${big[0]}</b>는 <b>${small[0]}</b>보다 컵 몇 개만큼 물이 더 많이 들어가나요?`,
          figure: Meas.cupCount([{ name: A[1] + A[0], n: a }, { name: B[1] + B[0], n: b }], '🥛'),
          explain: `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}(컵)이에요.` };
      } },
    { min: 0, w: 2,
      make() {
        const lv = shuffle([30, 50, 70, 85]).slice(0, 2);
        return mcFixed({ kind: '옮겨 담아 비교', key: 'tr' + lv.join(),
          text: '가와 나 그릇에 물을 가득 채운 뒤, <b>모양과 크기가 같은 그릇</b>에 각각 옮겨 담았어요. 들이가 <b>더 많은</b> 그릇은?',
          figure: Meas.cups(lv, ['가의 물', '나의 물']),
          explain: '모양과 크기가 같은 그릇에 옮겨 담으면 물의 높이가 높을수록 들이가 많아요.' },
          [{ label: '가', ok: lv[0] > lv[1] }, { label: '나', ok: lv[1] > lv[0] }]);
      } },
    { min: 0, w: 2,
      make() {
        const { A, B, aBig: over } = duo(CONTAINERS);
        return mc({ kind: '옮겨 담아 비교', key: 'ov' + A[0] + B[0] + over,
          text: `${A[1]}${A[0]}에 물을 가득 채워 ${B[1]}${B[0]}에 옮겨 담았더니 <b>${over ? '물이 넘쳤어요' : '가득 차지 않았어요'}</b>. 들이가 더 많은 것은?`,
          explain: over ? `물이 넘쳤으니 ${A[0]}의 들이가 더 많아요.` : `가득 차지 않았으니 ${B[0]}의 들이가 더 많아요.` },
          [{ label: A[0], ok: over }, { label: B[0], ok: !over }]);
      } },
    { min: 1, w: 2,
      make(level) {
        const srt = ordered(CONTAINERS, 3), cs = counts(3, 3, 9), idx = shuffle([0, 1, 2]); const three = idx.map(i => srt[i]), cnt = idx.map(i => cs[i]);
        const most = Math.random() < 0.5;
        const target = cnt.indexOf(most ? Math.max(...cnt) : Math.min(...cnt));
        return mc({ kind: '컵 수로 들이 비교', key: 'c3' + three.map(x => x[0]).join() + cnt.join() + most,
          text: `같은 컵으로 덜어 냈어요. 들이가 <b>가장 ${most ? '많은' : '적은'}</b> 그릇은?`,
          figure: Meas.cupCount(three.map((c, i) => ({ name: c[1] + c[0], n: cnt[i] })), '🥛'),
          explain: `컵 수가 ${most ? '가장 많은' : '가장 적은'} ${three[target][0]}(${cnt[target]}컵)예요.` },
          three.map((c, i) => ({ label: c[0], ok: i === target })));
      } },
    { min: 1, w: 2,
      make() {
        const small = Math.random() < 0.5;
        return mc({ kind: '단위의 크기와 컵 수', key: 'unit' + small,
          text: `같은 물병의 들이를 민준이는 <b>큰 컵</b>으로, 서아는 <b>작은 컵</b>으로 재었어요. 컵 수가 <b>더 ${small ? '많은' : '적은'}</b> 사람은?`,
          explain: '작은 컵으로 재면 여러 번 부어야 하므로 컵 수가 더 많아요. 그래서 들이를 비교할 때는 같은 컵을 써야 해요.' },
          [{ label: '민준', ok: !small }, { label: '서아', ok: small }, { label: '같아요', ok: false }]);
      } },
    { min: 2, w: 2,
      make() {
        const { A, B, aBig: bigA } = duo(CONTAINERS); const a = R(2, 5), b = bigA ? R(a * 2 - 3, a * 2 - 1) : R(a * 2 + 1, a * 2 + 3);
        return mc({ kind: '단위의 크기와 컵 수', key: 'conv' + a + b,
          text: `큰 컵 1개에는 작은 컵 2개만큼 물이 들어가요. ${A[0]}는 <b>큰 컵 ${a}개</b>, ${B[0]}는 <b>작은 컵 ${b}개</b>만큼 들어가요. 들이가 더 많은 것은?`,
          explain: `${A[0]}를 작은 컵으로 바꾸면 ${a} × 2 = ${a * 2}개예요. ${a * 2}개와 ${b}개를 비교하면 ${bigA ? A[0] : B[0]}가 더 많아요.` },
          [{ label: A[0], ok: bigA }, { label: B[0], ok: !bigA }]);
      } },
    { min: 2, w: 1,
      make() {
        const [A, B] = pair(CONTAINERS); const a = R(3, 8), b = R(3, 8);
        return { kind: '컵 수로 들이 비교', key: 'sum' + a + b, type: 'num', unit: '번', answer: a + b,
          text: `같은 컵으로 ${A[0]}에는 <b>${a}번</b>, ${B[0]}에는 <b>${b}번</b> 부으면 가득 차요. 두 그릇을 모두 가득 채우려면 컵으로 몇 번 부어야 하나요?`,
          explain: `${a} + ${b} = ${a + b}(번)이에요.` };
      } },
    { min: 0, w: 2, make: ox('ox1', [
      ['그릇에 담을 수 있는 양을 들이라고 해요.', true, '그릇 안쪽 공간의 크기가 들이예요.'],
      ['크기가 다른 컵으로 재면 들이를 정확하게 비교하기 어려워요.', true, '컵의 크기가 다르면 컵 수만으로 비교할 수 없어요.'],
      ['같은 컵으로 재었을 때 컵 수가 적을수록 들이가 많아요.', false, '컵 수가 많을수록 들이가 많아요.'],
      ['그릇의 높이가 높으면 들이도 항상 많아요.', false, '높아도 폭이 좁으면 들이가 적을 수 있어요.'],
      ['모양과 크기가 같은 그릇에 옮겨 담으면 물의 높이로 들이를 비교할 수 있어요.', true, '물의 높이가 높을수록 들이가 많아요.'],
      ['가 그릇의 물을 나 그릇에 옮겼더니 넘쳤다면 나 그릇의 들이가 더 많아요.', false, '넘쳤다면 가 그릇의 들이가 더 많아요.'],
    ]) },
  ];

  // ================= 2차시: 들이의 단위와 어림 =================
  const L_ITEMS = [
    ['요구르트병', 'mL', 65], ['우유갑', 'mL', 200], ['음료수 캔', 'mL', 350], ['생수병', 'mL', 500], ['종이컵', 'mL', 180], ['물약병', 'mL', 30], ['찻숟가락', 'mL', 5],
    ['양동이', 'L', 10], ['욕조', 'L', 200], ['어항', 'L', 30], ['세탁기', 'L', 60], ['주전자', 'L', 2], ['큰 생수통', 'L', 18],
  ];
  const L2 = [
    { min: 0, w: 1,
      make() {
        if (Math.random() < 0.5) return { kind: 'L와 mL의 관계', key: 'b1', type: 'num', unit: 'mL', answer: 1000, text: '<b>1&nbsp;L</b>는 몇 mL인가요?', explain: '1&nbsp;L = 1000&nbsp;mL예요. L는 리터, mL는 밀리리터라고 읽어요.' };
        const k = R(2, 9);
        return { kind: 'L와 mL의 관계', key: 'b2' + k, type: 'num', unit: 'L', answer: k, text: `<b>${k}000&nbsp;mL</b>는 몇 L인가요?`, explain: `1000&nbsp;mL = 1&nbsp;L이므로 ${k}000&nbsp;mL = ${k}&nbsp;L예요.` };
      } },
    toSmall(U.L, 'L'), toMixed(U.L, 'L'),
    { min: 0, w: 3,
      make(level) {
        let o, v, p;
        if (level === 0) { v = R(1, 9) * 100; o = { cap: 1000, minor: 100, major: 500, labelEvery: 200, level: v }; }
        else if (level === 1) { v = R(1, 19) * 50; o = { cap: 1000, minor: 50, major: 100, labelEvery: 200, level: v }; }
        else { v = R(11, 29) * 100; if (v % 1000 === 0) v += 300; o = { cap: 3000, minor: 100, major: 500, labelEvery: 1000, big: 'L', level: v }; }
        const fig = Meas.cup(o);
        if (level < 2) p = { kind: '눈금 읽기', key: 'rd' + v + level, type: 'num', unit: 'mL', answer: v,
          text: '물의 양은 몇 mL인가요?', figure: fig,
          explain: `물의 윗면과 눈금이 만나는 곳을 읽어요. 작은 눈금 한 칸은 ${o.minor}&nbsp;mL예요. → ${n(v, 'mL')}` };
        else p = num2({ kind: '눈금 읽기', key: 'rd' + v + level, text: '물의 양은 몇 L 몇 mL인가요?', figure: fig,
          explain: `큰 눈금 한 칸은 1&nbsp;L, 작은 눈금 한 칸은 100&nbsp;mL예요. → ${fmt(v, U.L)}` }, v, U.L);
        return p;
      } },
    { min: 0, w: 2,
      make() {
        const [name, unit] = pick(L_ITEMS.filter(x => x[2] < 100000));
        return mcFixed({ kind: '알맞은 단위 고르기', key: 'un' + name,
          text: `<b>${name}</b>의 들이를 나타내기에 알맞은 단위는?`,
          explain: `${name}의 들이는 ${unit === 'mL' ? '1&nbsp;L보다 적어서 mL' : '1&nbsp;L보다 훨씬 많아서 L'}로 나타내는 것이 알맞아요.` },
          [{ label: 'mL', ok: unit === 'mL' }, { label: 'L', ok: unit === 'L' }]);
      } },
    { min: 1, w: 2,
      make() {
        const [name, unit, v] = pick(L_ITEMS);
        const right = n(v, unit);
        const wrongs = unit === 'mL' ? [n(v, 'L'), n(v * 100, 'mL'), n(v * 10, 'L')] : [n(v, 'mL'), n(v * 100, 'L'), n(v * 10, 'mL')];
        return mc({ kind: '들이 어림하기', key: 'es' + name, text: `<b>${name}</b>의 들이로 가장 알맞은 것은?`,
          explain: `${name}의 들이는 약 ${right}예요.` },
          [{ label: '약 ' + right, ok: true }, ...[...new Set(wrongs)].filter(w => w !== right).slice(0, 3).map(w => ({ label: '약 ' + w, ok: false }))]);
      } },
    compare(U.L, 'L'),
    { min: 2, w: 1,
      make() {
        const vals = shuffle([R(1, 3) * 1000 + R(1, 9) * 100, R(1, 3) * 1000 + R(1, 9) * 10, R(10, 39) * 100]);
        if (new Set(vals).size < 3) return this.make();
        const shows = [fmt(vals[0], U.L), fmt(vals[1], U.L), n(vals[2], 'mL')];
        const order = shuffle([0, 1, 2]), names = ['가', '나', '다'];
        const most = vals.indexOf(Math.max(...vals));
        return mcFixed({ kind: '들이 비교하기', key: 'ord' + vals.join(),
          text: `들이가 <b>가장 많은</b> 것은?<br>` + order.map((k, i) => `<b>${names[i]}: ${shows[k]}</b>`).join(' &nbsp; '),
          explain: '모두 mL로 바꾸면 ' + order.map((k, i) => `${names[i]} ${n(vals[k], 'mL')}`).join(', ') + '이에요.' },
          order.map((k, i) => ({ label: names[i], ok: k === most })));
      } },
    { min: 0, w: 2, make: ox('ox2', [
      ['1&nbsp;L는 1000&nbsp;mL예요.', true, '1&nbsp;L = 1000&nbsp;mL예요.'],
      ['3&nbsp;L 5&nbsp;mL는 3500&nbsp;mL예요.', false, '3&nbsp;L 5&nbsp;mL = 3005&nbsp;mL예요. 3500&nbsp;mL는 3&nbsp;L 500&nbsp;mL예요.'],
      ['2&nbsp;L 300&nbsp;mL는 2300&nbsp;mL예요.', true, '2000&nbsp;mL + 300&nbsp;mL = 2300&nbsp;mL예요.'],
      ['4050&nbsp;mL는 4&nbsp;L 50&nbsp;mL예요.', true, '4000&nbsp;mL = 4&nbsp;L, 남은 50&nbsp;mL → 4&nbsp;L 50&nbsp;mL예요.'],
      ['900&nbsp;mL는 1&nbsp;L보다 많아요.', false, '1&nbsp;L = 1000&nbsp;mL이므로 900&nbsp;mL가 더 적어요.'],
      ['mL는 밀리리터라고 읽어요.', true, 'L는 리터, mL는 밀리리터라고 읽어요.'],
      ['우유갑 1개의 들이는 약 200&nbsp;L예요.', false, '우유갑 1개의 들이는 약 200&nbsp;mL예요.'],
      ['양동이의 들이는 L로 나타내는 것이 알맞아요.', true, '양동이는 1&nbsp;L보다 훨씬 많이 들어가서 L로 나타내요.'],
    ]) },
  ];

  // ================= 3차시: 들이의 덧셈과 뺄셈 =================
  const L3 = [
    addGen(U.L, 'L'), subGen(U.L, 'L'), smallSum(U.L, 'L'),
    { min: 1, w: 3,
      make(level) {
        const add = Math.random() < 0.5;
        const a1 = R(1, 4), b1 = smallPart(level), b2 = smallPart(level);
        const x = a1 * 1000 + b1;
        if (add) {
          const y = R(1, 2) * 1000 + b2, s = x + y;
          const ctx = pick([
            [`수조에 물이 <b>${fmt(x, U.L)}</b> 들어 있었어요. 물을 <b>${fmt(y, U.L)}</b> 더 부었어요. 수조의 물은 모두 몇 L 몇 mL인가요?`],
            [`오렌지주스 <b>${fmt(x, U.L)}</b>와 사과주스 <b>${fmt(y, U.L)}</b>를 섞어 과일 펀치를 만들었어요. 과일 펀치는 모두 몇 L 몇 mL인가요?`],
            [`어제는 물을 <b>${fmt(x, U.L)}</b>, 오늘은 <b>${fmt(y, U.L)}</b> 마셨어요. 이틀 동안 마신 물은 모두 몇 L 몇 mL인가요?`],
          ])[0];
          return num2({ kind: '들이 문장제', key: 'wa' + x + y, text: ctx, explain: `${fmt(x, U.L)} + ${fmt(y, U.L)} = ${fmt(s, U.L)}` }, s, U.L);
        }
        const big = x + R(1, 3) * 1000 + R(1, 9) * 100, y = x;
        const d = big - y;
        const ctx = pick([
          `물통에 물이 <b>${fmt(big, U.L)}</b> 있었어요. 화분에 <b>${fmt(y, U.L)}</b>를 주었어요. 남은 물은 몇 L 몇 mL인가요?`,
          `가 물병에는 <b>${fmt(big, U.L)}</b>, 나 물병에는 <b>${fmt(y, U.L)}</b>가 들어 있어요. 가는 나보다 몇 L 몇 mL 더 많나요?`,
          `우유 <b>${fmt(big, U.L)}</b> 중에서 <b>${fmt(y, U.L)}</b>로 빵을 만들었어요. 남은 우유는 몇 L 몇 mL인가요?`,
        ]);
        return num2({ kind: '들이 문장제', key: 'ws' + big + y, text: ctx, explain: `${fmt(big, U.L)} − ${fmt(y, U.L)} = ${fmt(d, U.L)}` }, d, U.L);
      } },
    { min: 2, w: 2,
      make() {
        const x = R(3, 5) * 1000 + R(1, 9) * 100, y = R(1, 2) * 1000 + R(1, 9) * 100, z = R(1, 2) * 1000 + R(1, 9) * 100;
        if (x + y - z <= 0) return this.make();
        const r = x + y - z;
        return num2({ kind: '들이 문장제', key: 'w3' + x + y + z,
          text: `물통에 물이 <b>${fmt(x, U.L)}</b> 있었어요. <b>${fmt(y, U.L)}</b>를 더 붓고, <b>${fmt(z, U.L)}</b>를 사용했어요. 물통에 남은 물은 몇 L 몇 mL인가요?`,
          explain: `${fmt(x, U.L)} + ${fmt(y, U.L)} = ${fmt(x + y, U.L)}, ${fmt(x + y, U.L)} − ${fmt(z, U.L)} = ${fmt(r, U.L)}` }, r, U.L);
      } },
    { min: 2, w: 1,
      make() {
        const total = R(2, 4) * 1000, used = R(1, 9) * 100 + R(0, 1) * 1000, r = total - used;
        return num2({ kind: '들이 문장제', key: 'wf' + total + used,
          text: `<b>${n(total / 1000, 'L')}</b>짜리 물통에서 <b>${fmt(used, U.L)}</b>를 따라 냈어요. 남은 물은 몇 L 몇 mL인가요?`,
          explain: `${n(total / 1000, 'L')} = ${n(total / 1000 - 1, 'L')} 1000&nbsp;mL로 생각해서 빼면 ${fmt(r, U.L)}예요.` }, r, U.L);
      } },
    { min: 0, w: 1, make: ox('ox3', [
      ['L는 L끼리, mL는 mL끼리 더해요.', true, '같은 단위끼리 계산해요.'],
      ['mL끼리 더한 값이 1000이 넘으면 1000&nbsp;mL를 1&nbsp;L로 받아올림해요.', true, '1000&nbsp;mL = 1&nbsp;L이에요.'],
      ['mL끼리 뺄 수 없을 때는 1&nbsp;L를 100&nbsp;mL로 받아내림해요.', false, '1&nbsp;L = 1000&nbsp;mL로 받아내림해요.'],
      ['1&nbsp;L 600&nbsp;mL + 400&nbsp;mL = 2&nbsp;L예요.', true, '600 + 400 = 1000(mL) = 1&nbsp;L → 1&nbsp;L + 1&nbsp;L = 2&nbsp;L'],
      ['3&nbsp;L − 200&nbsp;mL = 1&nbsp;L예요.', false, '3&nbsp;L − 200&nbsp;mL = 2&nbsp;L 800&nbsp;mL예요.'],
    ]) },
  ];

  // ================= 4차시: 무게 비교하기 =================
  const L4 = [
    { min: 0, w: 3,
      make() {
        const { A, B, aBig } = duo(OBJECTS), t = aBig ? 1 : -1;
        return mc({ kind: '양팔 저울로 비교', key: 'bal' + A[0] + B[0] + t,
          text: `양팔 저울에 올려 보았어요. <b>더 무거운</b> 것은?`,
          figure: Meas.balance({ icon: A[1], name: A[0] }, { icon: B[1], name: B[0] }, t),
          explain: '양팔 저울은 무거운 쪽이 아래로 내려가요.' },
          [{ label: A[0], ok: t === 1 }, { label: B[0], ok: t === -1 }]);
      } },
    { min: 0, w: 2,
      make() {
        const { A, B, aBig } = duo(OBJECTS), t = aBig ? 1 : -1;
        return mc({ kind: '양팔 저울로 비교', key: 'bl' + A[0] + B[0] + t,
          text: `양팔 저울에 올려 보았어요. <b>더 가벼운</b> 것은?`,
          figure: Meas.balance({ icon: A[1], name: A[0] }, { icon: B[1], name: B[0] }, t),
          explain: '위로 올라간 쪽이 더 가벼워요.' },
          [{ label: A[0], ok: t === -1 }, { label: B[0], ok: t === 1 }]);
      } },
    { min: 0, w: 3,
      make() {
        const { A, B, aBig } = duo(OBJECTS); const [hi0, lo0] = counts(2, 12, 40), a = aBig ? hi0 : lo0, b = aBig ? lo0 : hi0;
        const unit = pick(['바둑돌', '클립', '100원짜리 동전']);
        if (Math.random() < 0.5) return mc({ kind: '단위 물건으로 비교', key: 'go' + A[0] + B[0] + a + b,
          text: `양팔 저울로 무게를 재었더니 ${A[0]}는 <b>${unit} ${a}개</b>, ${B[0]}는 <b>${unit} ${b}개</b>와 무게가 같았어요. 더 무거운 것은?`,
          explain: `같은 ${unit}로 재었을 때 개수가 많을수록 더 무거워요.` },
          [{ label: A[0], ok: a > b }, { label: B[0], ok: b > a }]);
        const [hi, lo] = a > b ? [A, B] : [B, A];
        return { kind: '단위 물건으로 비교', key: 'gd' + A[0] + B[0] + a + b, type: 'num', unit: '개', answer: Math.abs(a - b),
          text: `${A[0]}는 <b>${unit} ${a}개</b>, ${B[0]}는 <b>${unit} ${b}개</b>와 무게가 같아요. ${hi[0]}는 ${lo[0]}보다 ${unit} 몇 개만큼 더 무거운가요?`,
          explain: `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}(개)예요.` };
      } },
    { min: 1, w: 3,
      make() {
        const [A, B, C] = ordered(OBJECTS.filter(o => o[2] < 1000), 3);   // 무거운 순서: A > B > C
        const heavy = Math.random() < 0.5;
        const fig = `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px">`
          + `<div style="flex:1 1 220px;max-width:260px">${Meas.balance({ icon: A[1], name: A[0] }, { icon: B[1], name: B[0] }, 1)}</div>`
          + `<div style="flex:1 1 220px;max-width:260px">${Meas.balance({ icon: C[1], name: C[0] }, { icon: B[1], name: B[0] }, -1)}</div></div>`;
        return mc({ kind: '세 물건 무게 비교', key: 'b3' + A[0] + B[0] + C[0] + heavy,
          text: `두 번 재어 보았어요. <b>가장 ${heavy ? '무거운' : '가벼운'}</b> 것은?`, figure: fig,
          explain: `${A[0]}는 ${B[0]}보다 무겁고, ${B[0]}는 ${C[0]}보다 무거워요. 그래서 ${A[0]} > ${B[0]} > ${C[0]} 순서예요.` },
          [A, B, C].map((x, i) => ({ label: x[0], ok: heavy ? i === 0 : i === 2 })));
      } },
    { min: 1, w: 1,
      make() {
        return mc({ kind: '단위 물건으로 비교', key: 'diffunit',
          text: '지우는 바둑돌로, 하준이는 동전으로 같은 필통의 무게를 재었어요. 두 사람이 잰 개수가 다른 까닭은?',
          explain: '바둑돌과 동전은 한 개의 무게가 달라서 개수가 다르게 나와요. 무게를 비교할 때는 같은 단위 물건을 써야 해요.' }, [
          { label: '단위 물건의 무게가 달라서', ok: true }, { label: '필통의 무게가 바뀌어서', ok: false },
          { label: '저울이 고장 나서', ok: false }, { label: '필통의 색깔 때문에', ok: false },
        ]);
      } },
    { min: 2, w: 2,
      make() {
        const k1 = R(2, 4), k2 = R(3, 6), q = R(2, 3);
        const left = k1 * q, right = k2;
        if (left === right) return this.make();
        return mcFixed({ kind: '세 물건 무게 비교', key: 'chain' + k1 + k2 + q,
          text: `사과 1개는 <b>귤 ${k1}개</b>와, 배 1개는 <b>귤 ${k2}개</b>와 무게가 같아요. <b>사과 ${q}개</b>와 <b>배 1개</b> 중 더 무거운 쪽은?`,
          explain: `사과 ${q}개는 귤 ${k1} × ${q} = ${left}개, 배 1개는 귤 ${right}개와 같아요. → ${left > right ? '사과 ' + q + '개' : '배 1개'}가 더 무거워요.` }, [
          { label: `사과 ${q}개`, ok: left > right }, { label: '배 1개', ok: right > left },
        ]);
      } },
    { min: 2, w: 1,
      make() {
        const a = R(15, 40), b = R(15, 40);
        return { kind: '단위 물건으로 비교', key: 'gs' + a + b, type: 'num', unit: '개', answer: a + b,
          text: `필통은 <b>클립 ${a}개</b>, 공책은 <b>클립 ${b}개</b>와 무게가 같아요. 필통과 공책을 함께 올리면 클립 몇 개와 무게가 같을까요?`,
          explain: `${a} + ${b} = ${a + b}(개)예요.` };
      } },
    { min: 0, w: 2, make: ox('ox4', [
      ['양팔 저울에서 아래로 내려간 쪽이 더 무거워요.', true, '무거운 쪽이 아래로 내려가요.'],
      ['크기가 큰 물건은 항상 더 무거워요.', false, '크기가 커도 가벼울 수 있어요. (예: 풍선)'],
      ['손으로 들어 보면 무게를 정확하게 비교할 수 있어요.', false, '무게가 비슷하면 손으로는 정확히 알기 어려워요.'],
      ['두 물건의 무게가 같으면 양팔 저울이 수평이 돼요.', true, '무게가 같으면 어느 쪽으로도 기울지 않아요.'],
      ['같은 바둑돌로 재었을 때 바둑돌 수가 많을수록 더 무거워요.', true, '바둑돌 개수가 많을수록 무거워요.'],
      ['바둑돌과 동전처럼 다른 물건으로 재어도 개수로 정확히 비교할 수 있어요.', false, '단위 물건이 다르면 개수로 비교할 수 없어요.'],
    ]) },
  ];

  // ================= 5차시: 무게의 단위와 어림 =================
  const G_ITEMS = [
    ['클립 1개', 'g', 1], ['지우개', 'g', 20], ['연필 1자루', 'g', 5], ['사과 1개', 'g', 300], ['달걀 1개', 'g', 60], ['동화책 1권', 'g', 400],
    ['3학년 학생', 'kg', 30], ['쌀 한 포대', 'kg', 20], ['수박 1통', 'kg', 5], ['강아지', 'kg', 8], ['책가방', 'kg', 2],
    ['트럭', 't', 10], ['코끼리', 't', 5], ['버스', 't', 12], ['고래', 't', 30],
  ];
  const L5 = [
    { min: 0, w: 1,
      make() {
        const v = pick(['kg', 'kg2', 't', 't2']);
        if (v === 'kg') return { kind: 'kg·g·t의 관계', key: 'kg1', type: 'num', unit: 'g', answer: 1000, text: '<b>1&nbsp;kg</b>은 몇 g인가요?', explain: '1&nbsp;kg = 1000&nbsp;g이에요. kg은 킬로그램, g은 그램이라고 읽어요.' };
        if (v === 't') return { kind: 'kg·g·t의 관계', key: 't1', type: 'num', unit: 'kg', answer: 1000, text: '<b>1&nbsp;t</b>은 몇 kg인가요?', explain: '1&nbsp;t = 1000&nbsp;kg이에요. t은 톤이라고 읽어요.' };
        const k = R(2, 9);
        if (v === 'kg2') return { kind: 'kg·g·t의 관계', key: 'kg2' + k, type: 'num', unit: 'kg', answer: k, text: `<b>${k}000&nbsp;g</b>은 몇 kg인가요?`, explain: `1000&nbsp;g = 1&nbsp;kg이므로 ${k}000&nbsp;g = ${k}&nbsp;kg이에요.` };
        return { kind: 'kg·g·t의 관계', key: 't2' + k, type: 'num', unit: 'kg', answer: k * 1000, text: `<b>${k}&nbsp;t</b>은 몇 kg인가요?`, explain: `1&nbsp;t = 1000&nbsp;kg이므로 ${k}&nbsp;t = ${k}000&nbsp;kg이에요.` };
      } },
    toSmall(U.kg, 'G'), toMixed(U.kg, 'G'),
    { min: 0, w: 3,
      make(level) {
        let o, v;
        if (level === 0) { v = R(1, 9) * 100; o = { max: 1000, minor: 100, major: 100, value: v }; }
        else if (level === 1) { v = R(1, 19) * 50; o = { max: 1000, minor: 50, major: 100, value: v }; }
        else { v = R(11, 39) * 100; if (v % 1000 === 0) v += 200; o = { max: 4000, minor: 100, major: 500, labelEvery: 1000, big: 'kg', value: v }; }
        o.icon = pick(OBJECTS)[1];
        const fig = Meas.dial(o);
        if (level < 2) return { kind: '저울 눈금 읽기', key: 'dl' + v + level, type: 'num', unit: 'g', answer: v,
          text: '저울의 바늘이 가리키는 무게는 몇 g인가요?', figure: fig,
          explain: `작은 눈금 한 칸은 ${o.minor}&nbsp;g이에요. → ${n(v, 'g')}` };
        return num2({ kind: '저울 눈금 읽기', key: 'dl' + v + level,
          text: '저울의 바늘이 가리키는 무게는 몇 kg 몇 g인가요?', figure: fig,
          explain: `큰 숫자 사이는 1&nbsp;kg, 작은 눈금 한 칸은 100&nbsp;g이에요. → ${fmt(v, U.kg)}` }, v, U.kg);
      } },
    { min: 0, w: 3,
      make() {
        const [name, unit] = pick(G_ITEMS);
        return mcFixed({ kind: '알맞은 단위 고르기', key: 'gu' + name,
          text: `<b>${name}</b>의 무게를 나타내기에 알맞은 단위는?`,
          explain: `가벼운 물건은 g, 사람·가방처럼 무거운 것은 kg, 트럭·코끼리처럼 아주 무거운 것은 t으로 나타내요. ${name} → ${unit}` },
          [{ label: 'g', ok: unit === 'g' }, { label: 'kg', ok: unit === 'kg' }, { label: 't', ok: unit === 't' }]);
      } },
    { min: 1, w: 2,
      make() {
        const [name, unit, v] = pick(G_ITEMS);
        const right = n(v, unit), others = ['g', 'kg', 't'].filter(u => u !== unit);
        const wrongs = [n(v, others[0]), n(v, others[1]), n(v * 100, unit)];
        return mc({ kind: '무게 어림하기', key: 'ge' + name, text: `<b>${name}</b>의 무게로 가장 알맞은 것은?`,
          explain: `${name}의 무게는 약 ${right}이에요.` },
          [{ label: '약 ' + right, ok: true }, ...wrongs.map(w => ({ label: '약 ' + w, ok: false }))]);
      } },
    compare(U.kg, 'G'),
    { min: 2, w: 1,
      make() {
        const a = R(1, 5), b = R(1, 9) * 100, v = a * 1000 + b;
        return num2({ kind: 'kg·g·t의 관계', key: 'tt' + v, units: ['t', 'kg'],
          text: `<b>${n(v, 'kg')}</b>은 몇 t 몇 kg인가요?`,
          explain: `1000&nbsp;kg = 1&nbsp;t이므로 ${n(v, 'kg')} = ${n(a, 't')} ${n(b, 'kg')}이에요.` }, v, { big: 't', small: 'kg' });
      } },
    { min: 0, w: 2, make: ox('ox5', [
      ['1&nbsp;kg은 1000&nbsp;g이에요.', true, '1&nbsp;kg = 1000&nbsp;g이에요.'],
      ['1&nbsp;t은 100&nbsp;kg이에요.', false, '1&nbsp;t = 1000&nbsp;kg이에요.'],
      ['2&nbsp;kg 30&nbsp;g은 2300&nbsp;g이에요.', false, '2&nbsp;kg 30&nbsp;g = 2030&nbsp;g이에요.'],
      ['5400&nbsp;g은 5&nbsp;kg 400&nbsp;g이에요.', true, '5000&nbsp;g = 5&nbsp;kg, 남은 400&nbsp;g → 5&nbsp;kg 400&nbsp;g'],
      ['코끼리의 무게는 t으로 나타내는 것이 알맞아요.', true, '코끼리는 아주 무거워서 t으로 나타내요.'],
      ['지우개 1개의 무게는 약 20&nbsp;kg이에요.', false, '지우개 1개의 무게는 약 20&nbsp;g이에요.'],
      ['kg은 킬로그램, g은 그램이라고 읽어요.', true, 'kg은 킬로그램, g은 그램, t은 톤이라고 읽어요.'],
      ['1&nbsp;kg보다 800&nbsp;g이 더 무거워요.', false, '1&nbsp;kg = 1000&nbsp;g이므로 800&nbsp;g이 더 가벼워요.'],
    ]) },
  ];

  // ================= 6차시: 무게의 덧셈과 뺄셈 =================
  const L6 = [
    addGen(U.kg, 'G'), subGen(U.kg, 'G'), smallSum(U.kg, 'G'),
    { min: 1, w: 3,
      make(level) {
        const add = Math.random() < 0.5;
        const b1 = smallPart(level), b2 = smallPart(level);
        if (add) {
          const x = R(1, 4) * 1000 + b1, y = R(1, 3) * 1000 + b2, s = x + y;
          const ctx = pick([
            `빈 가방의 무게는 <b>${fmt(x, U.kg)}</b>이에요. 여기에 <b>${fmt(y, U.kg)}</b>만큼 책을 넣었어요. 가방의 무게는 몇 kg 몇 g인가요?`,
            `감자 <b>${fmt(x, U.kg)}</b>과 고구마 <b>${fmt(y, U.kg)}</b>을 샀어요. 산 것은 모두 몇 kg 몇 g인가요?`,
            `수박은 <b>${fmt(x, U.kg)}</b>, 멜론은 <b>${fmt(y, U.kg)}</b>이에요. 두 과일의 무게는 모두 몇 kg 몇 g인가요?`,
          ]);
          return num2({ kind: '무게 문장제', key: 'ga' + x + y, text: ctx, explain: `${fmt(x, U.kg)} + ${fmt(y, U.kg)} = ${fmt(s, U.kg)}` }, s, U.kg);
        }
        const y = R(1, 3) * 1000 + b2, x = R(Math.floor(y / 1000) + 1, 7) * 1000 + b1, d = x - y;
        const ctx = pick([
          `강아지를 안고 저울에 올라가면 <b>${fmt(x + 25000, U.kg)}</b>, 나 혼자 올라가면 <b>${fmt(25000 + y, U.kg)}</b>이에요. 강아지의 무게는 몇 kg 몇 g인가요?`,
          `쌀 <b>${fmt(x, U.kg)}</b> 중에서 <b>${fmt(y, U.kg)}</b>으로 밥을 지었어요. 남은 쌀은 몇 kg 몇 g인가요?`,
          `수박은 <b>${fmt(x, U.kg)}</b>, 멜론은 <b>${fmt(y, U.kg)}</b>이에요. 수박은 멜론보다 몇 kg 몇 g 더 무거운가요?`,
        ]);
        const bigPart = ctx.startsWith('강아지');
        return num2({ kind: '무게 문장제', key: 'gs' + x + y + bigPart, text: ctx,
          explain: bigPart ? `(강아지를 안은 무게) − (내 몸무게) = ${fmt(d, U.kg)}` : `${fmt(x, U.kg)} − ${fmt(y, U.kg)} = ${fmt(d, U.kg)}` }, d, U.kg);
      } },
    { min: 2, w: 2,
      make() {
        const box = R(1, 2) * 1000 + R(1, 9) * 100, ap = R(1, 4) * 100, k = R(3, 6);
        const total = box + ap * k;
        return num2({ kind: '무게 문장제', key: 'g3' + box + ap + k,
          text: `빈 상자의 무게는 <b>${fmt(box, U.kg)}</b>이에요. 이 상자에 <b>${n(ap, 'g')}</b>짜리 배를 <b>${k}개</b> 담았어요. 전체 무게는 몇 kg 몇 g인가요?`,
          explain: `배 ${k}개: ${ap} × ${k} = ${n(ap * k, 'g')}, 상자와 더하면 ${fmt(box, U.kg)} + ${n(ap * k, 'g')} = ${fmt(total, U.kg)}` }, total, U.kg);
      } },
    { min: 2, w: 1,
      make() {
        const total = R(2, 5) * 1000, used = R(1, 9) * 100 + R(0, 1) * 1000, r = total - used;
        return num2({ kind: '무게 문장제', key: 'gf' + total + used,
          text: `밀가루 <b>${n(total / 1000, 'kg')}</b> 중에서 <b>${fmt(used, U.kg)}</b>으로 빵을 만들었어요. 남은 밀가루는 몇 kg 몇 g인가요?`,
          explain: `${n(total / 1000, 'kg')} = ${n(total / 1000 - 1, 'kg')} 1000&nbsp;g으로 생각해서 빼면 ${fmt(r, U.kg)}이에요.` }, r, U.kg);
      } },
    { min: 0, w: 1, make: ox('ox6', [
      ['kg은 kg끼리, g은 g끼리 계산해요.', true, '같은 단위끼리 계산해요.'],
      ['g끼리 더해서 1000이 넘으면 1000&nbsp;g을 1&nbsp;kg으로 받아올림해요.', true, '1000&nbsp;g = 1&nbsp;kg이에요.'],
      ['1&nbsp;kg 700&nbsp;g + 300&nbsp;g = 2&nbsp;kg이에요.', true, '700 + 300 = 1000(g) = 1&nbsp;kg → 2&nbsp;kg'],
      ['5&nbsp;kg − 500&nbsp;g = 4&nbsp;kg이에요.', false, '5&nbsp;kg − 500&nbsp;g = 4&nbsp;kg 500&nbsp;g이에요.'],
      ['g끼리 뺄 수 없으면 1&nbsp;kg을 1000&nbsp;g으로 받아내림해요.', true, '1&nbsp;kg = 1000&nbsp;g으로 바꿔서 빼요.'],
    ]) },
  ];

  const BANK = { '1': L1, '2': L2, '3': L3, '4': L4, '5': L5, '6': L6 };

  // level: 0(기본) 1(적용) 2(심화). recent: 최근 문제 key 목록
  // 단원 평가('final'): pool(열린 차시 목록) 중에서 차시를 먼저 고르게 뽑고, 그 차시의 문제를 냄
  function next(lessonId, level, recent, pool) {
    let from = lessonId;
    if (lessonId === 'final') {
      const ids = (pool && pool.length ? pool : Object.keys(BANK)).filter(id => BANK[id]);
      const fresh = ids.filter(id => !recent.slice(-4).includes('L' + id));
      from = pick(fresh.length ? fresh : ids);
    }
    const gens = BANK[from] || L1;
    const avail = gens.filter(g => g.min <= level);
    for (let tries = 0; tries < 25; tries++) {
      const weights = avail.map(g => g.w * (g.min === level && level > 0 ? 1.6 : 1));
      let r = Math.random() * weights.reduce((x, y) => x + y, 0), gi = 0;
      while (r > weights[gi]) { r -= weights[gi]; gi++; }
      const p = avail[gi].make(level);
      p.lesson = from;
      if (!recent.includes(p.key) || tries === 24) return p;
    }
  }

  return { next, hasLesson: id => id === 'final' || !!BANK[id], BANK };
})();
