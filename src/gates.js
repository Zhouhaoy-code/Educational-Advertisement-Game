const math = body => '<math>' + body + '</math>';
const fraction = (a, b) => '<mfrac><mrow>' + a + '</mrow><mrow>' + b + '</mrow></mfrac>';
const sup = (a, b) => '<msup><mrow>' + a + '</mrow><mrow>' + b + '</mrow></msup>';
const limit = (a, b) => '<mo>×</mo><munder><mo>lim</mo><mrow><mi>x</mi><mo>→</mo><mn>0</mn></mrow></munder>' + fraction(a, b);
const x = '<mi>x</mi>';
const x2 = sup(x, '<mn>2</mn>');
const powerE = power => sup('<mi>e</mi>', power);
const n = value => '<mn>' + value + '</mn>';
const minus = '<mo>−</mo>';
const plus = '<mo>+</mo>';
const log = body => '<mi>ln</mi><mo>(</mo>' + body + '<mo>)</mo>';

const add = (formula, value) => ({ formula, value, op: 'add' });
const times = (formula, value) => ({ formula, value, op: 'times' });

export const stages = [
  {
    topic: '01 · 心算',
    gates: [
      add('+ 7² − 6 × 9', -5),
      add('+ 2³ − 15', -7),
    ],
    note: '49 − 54 = −5，8 − 15 = −7。',
  },
  {
    topic: '02 · 分数',
    gates: [
      times(math('<mo>×</mo>' + fraction(n(11), n(18))), 11 / 18),
      add('− 18', -18),
    ],
    note: '乘以 11/18 会损失约 38.9% 的队员。要用进门前的人数比较。',
  },
  {
    topic: '03 · 百分比',
    gates: [
      add('+ 16% × 125', 20),
      times('× (1 + ¼)', 1.25),
    ],
    note: '第一项增加 20 人。第二项增加当前人数的 25%。',
  },
  {
    topic: '04 · 对数',
    gates: [
      add('+ 5 log₂ 32 − 9', 16),
      add('+ 3 log₃ 243 + 2', 17),
    ],
    note: 'log₂ 32 = 5，log₃ 243 = 5。',
  },
  {
    topic: '05 · 三角函数',
    gates: [
      times(math('<mo>×</mo>' + fraction(n(5) + '<mi>sin</mi><mo>(</mo>' + fraction('<mi>π</mi>', n(6)) + '<mo>)</mo>', n(4))), 5 / 8),
      times('× cos(π/4)', Math.SQRT1_2),
    ],
    note: 'sin(π/6) = ½，cos(π/4) = √2/2，后者更大。',
  },
  {
    topic: '06 · 指数极限',
    gates: [
      times(math(limit(log(n(1) + plus + n(9) + x), x)), 9),
      times(math(limit(powerE(n(35) + x) + minus + n(1), n(4) + x)), 35 / 4),
    ],
    note: 'ln(1+9x) ≈ 9x，e³⁵ˣ − 1 ≈ 35x。倍率为 9 与 8.75。',
  },
  {
    topic: '07 · 导数',
    gates: [
      add('+ (x⁴ − x³)′ |ₓ₌₂', 20),
      add('+ (3x³ − 8x)′ |ₓ₌₂', 28),
    ],
    note: '在 x = 2 时，4x³ − 3x² = 20，9x² − 8 = 28。',
  },
  {
    topic: '08 · 定积分',
    gates: [
      add('− ∫₀³ (4x + 2) dx', -24),
      add('− ∫₀² (6x² + 5) dx', -26),
    ],
    note: '两个积分分别是 24 和 26。扣除 24 人保留得更多。',
  },
  {
    topic: '09 · 二阶极限',
    gates: [
      times(math(limit(powerE(n(2) + x) + minus + n(1) + minus + n(2) + x, x2)), 2),
      times(math(limit(n(3) + '<mo>(</mo>' + n(1) + minus + '<mi>cos</mi>' + x + '<mo>)</mo>', x2)), 1.5),
    ],
    note: 'e²ˣ 的二次项系数为 2，1 − cos x 的二次项系数为 ½。',
  },
  {
    topic: '10 · 组合数',
    gates: [
      add('− 2C(9, 3) + 11', -157),
      add('− 3C(8, 2) − 75', -159),
    ],
    note: 'C(9, 3) = 84，C(8, 2) = 28。少扣 2 人的一边获胜。',
  },
  {
    topic: '11 · 泰勒展开',
    gates: [
      times(math(limit(n(2) + '<mo>[</mo>' + n(3) + x + minus + log(n(1) + plus + n(3) + x) + '<mo>]</mo>', n(10) + x2)), .9),
      times(math('<mo>×</mo>' + fraction(n(8), n(9))), 8 / 9),
    ],
    note: '3x − ln(1+3x) 的二次项系数是 9/2。极限式换算后为 0.9，大于 8/9。',
  },
  {
    topic: '12 · 三阶极限',
    gates: [
      times(math(limit(n(8) + '<mo>(</mo>' + x + minus + '<mi>sin</mi>' + x + '<mo>)</mo>', sup(x, n(3)))), 4 / 3),
      times(math(limit(powerE(n(2) + x) + minus + n(1) + minus + n(2) + x + minus + n(2) + x2, n(2) + sup(x, n(3)))), 2 / 3),
    ],
    note: 'x − sin x 的三次项系数是 1/6。e²ˣ 的三次项系数是 4/3，再除以 2 得 2/3。',
  },
];

export function remaining(gate, population) {
  const result = gate.op === 'times' ? population * gate.value : population + gate.value;
  return Math.max(0, Math.floor(result + 1e-9));
}
