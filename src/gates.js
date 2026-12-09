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

const hardOriginal = [
  {
    topic: '心算',
    gates: [
      add('+ 7² − 6 × 9', -5),
      add('+ 2³ − 15', -7),
    ],
    note: '49 − 54 = −5，8 − 15 = −7。',
  },
  {
    topic: '分数',
    gates: [
      times(math('<mo>×</mo>' + fraction(n(11), n(18))), 11 / 18),
      add('− 18', -18),
    ],
    note: '乘以 11/18 会损失约 38.9% 的队员。要用进门前的人数比较。',
  },
  {
    topic: '百分比',
    gates: [
      add('+ 16% × 125', 20),
      times('× (1 + ¼)', 1.25),
    ],
    note: '第一项增加 20 人。第二项增加当前人数的 25%。',
  },
  {
    topic: '对数',
    gates: [
      add('+ 5 log₂ 32 − 9', 16),
      add('+ 3 log₃ 243 + 2', 17),
    ],
    note: 'log₂ 32 = 5，log₃ 243 = 5。',
  },
  {
    topic: '三角函数',
    gates: [
      times(math('<mo>×</mo>' + fraction(n(5) + '<mi>sin</mi><mo>(</mo>' + fraction('<mi>π</mi>', n(6)) + '<mo>)</mo>', n(4))), 5 / 8),
      times('× cos(π/4)', Math.SQRT1_2),
    ],
    note: 'sin(π/6) = ½，cos(π/4) = √2/2，后者更大。',
  },
  {
    topic: '指数极限',
    gates: [
      times(math(limit(log(n(1) + plus + n(9) + x), x)), 9),
      times(math(limit(powerE(n(35) + x) + minus + n(1), n(4) + x)), 35 / 4),
    ],
    note: 'ln(1+9x) ≈ 9x，e³⁵ˣ − 1 ≈ 35x。倍率为 9 与 8.75。',
  },
  {
    topic: '导数',
    gates: [
      add('+ (x⁴ − x³)′ |ₓ₌₂', 20),
      add('+ (3x³ − 8x)′ |ₓ₌₂', 28),
    ],
    note: '在 x = 2 时，4x³ − 3x² = 20，9x² − 8 = 28。',
  },
  {
    topic: '定积分',
    gates: [
      add('− ∫₀³ (4x + 2) dx', -24),
      add('− ∫₀² (6x² + 5) dx', -26),
    ],
    note: '两个积分分别是 24 和 26。扣除 24 人保留得更多。',
  },
  {
    topic: '二阶极限',
    gates: [
      times(math(limit(powerE(n(2) + x) + minus + n(1) + minus + n(2) + x, x2)), 2),
      times(math(limit(n(3) + '<mo>(</mo>' + n(1) + minus + '<mi>cos</mi>' + x + '<mo>)</mo>', x2)), 1.5),
    ],
    note: 'e²ˣ 的二次项系数为 2，1 − cos x 的二次项系数为 ½。',
  },
  {
    topic: '组合数',
    gates: [
      add('− 2C(9, 3) + 11', -157),
      add('− 3C(8, 2) − 75', -159),
    ],
    note: 'C(9, 3) = 84，C(8, 2) = 28。少扣 2 人的一边获胜。',
  },
  {
    topic: '泰勒展开',
    gates: [
      times(math(limit(n(2) + '<mo>[</mo>' + n(3) + x + minus + log(n(1) + plus + n(3) + x) + '<mo>]</mo>', n(10) + x2)), .9),
      times(math('<mo>×</mo>' + fraction(n(8), n(9))), 8 / 9),
    ],
    note: '3x − ln(1+3x) 的二次项系数是 9/2。极限式换算后为 0.9，大于 8/9。',
  },
  {
    topic: '三阶极限',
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

const increase = (topic, [left, a], [right, b], note = '') => ({
  topic, gates: [add(left, a), add(right, b)], note,
});
const arithmetic = (left, a, right, b) => increase('心算', [left, a], [right, b]);
const multiplier = (topic, [left, a], [right, b], note) => ({
  topic, gates: [times(left, a), times(right, b)], note,
});

const easy = [
  arithmetic('+ (8 + 7)', 15, '+ (9 + 5)', 14),
  arithmetic('+ (17 − 8)', 9, '+ (15 − 4)', 11),
  arithmetic('+ 4 × 6', 24, '+ 5 × 5', 25),
  arithmetic('− (12 − 5)', -7, '− (16 − 8)', -8),
  arithmetic('+ 36 ÷ 4', 9, '+ 42 ÷ 6', 7),
  arithmetic('+ (6 + 8 + 3)', 17, '+ (5 + 4 + 7)', 16),
  arithmetic('+ 7 × 3', 21, '+ 4 × 5', 20),
  arithmetic('− 3 × 4', -12, '− 2 × 5', -10),
  arithmetic('+ (20 − 9)', 11, '+ (18 − 6)', 12),
  arithmetic('+ 54 ÷ 9', 6, '+ 32 ÷ 4', 8),
  arithmetic('+ (8 × 2 − 3)', 13, '+ (4 × 4 − 1)', 15),
  arithmetic('+ (6 × 3 − 2)', 16, '+ (9 × 2 − 3)', 15),
  arithmetic('+ (3 × 5 + 3)', 18, '+ (4 × 4 + 1)', 17),
  arithmetic('− (15 − 9)', -6, '− (12 − 8)', -4),
  arithmetic('+ 7 × 7', 49, '+ 6 × 8', 48),
  arithmetic('+ (24 + 9)', 33, '+ (19 + 13)', 32),
  arithmetic('+ 63 ÷ 7', 9, '+ 36 ÷ 6', 6),
  arithmetic('+ (13 + 17)', 30, '+ (18 + 11)', 29),
  arithmetic('+ (28 − 9)', 19, '+ (33 − 15)', 18),
  arithmetic('+ 24 ÷ 3', 8, '+ 45 ÷ 5', 9),
  arithmetic('− (5 + 4)', -9, '− (3 + 5)', -8),
  arithmetic('+ 8 × 6', 48, '+ 7 × 7', 49),
  arithmetic('+ (7 × 2 + 1)', 15, '+ (5 × 3 + 2)', 17),
  arithmetic('+ (30 − 13)', 17, '+ (27 − 8)', 19),
];

const medium = [
  increase('百分比', ['+ 15% × 120', 18], ['+ 21% × 80', 16.8]),
  increase('分数', ['+ ¾ × 48', 36], ['+ ⅚ × 42', 35]),
  increase('负数', ['+ (−3)² + 7', 16], ['+ (−2)³ + 23', 15]),
  increase('绝对值', ['+ |−19 + 4|', 15], ['+ |8 − 24|', 16]),
  increase('小数', ['+ 2.5 × 7.6', 19], ['+ 3.4 × 6', 20.4]),
  increase('比例', ['+ 96 × 5/8', 60], ['+ 126 × 3/7', 54]),
  increase('平方根', ['+ √225 + 4', 19], ['+ √144 + 8', 20]),
  increase('基础代数', ['+ 3x² · x = 3', 27], ['+ 5x + 13 · x = 3', 28]),
  increase('乘方', ['+ 2⁵ + 4', 36], ['+ 3³ + 8', 35]),
  increase('数列', ['+ (3 + 6 + 9 + 12)', 30], ['+ (5 + 8 + 11 + 14)', 38]),
  increase('百分比', ['+ 35% × 80', 28], ['+ 18% × 150', 27]),
  increase('分数', ['+ 7/12 × 60', 35], ['+ 4/9 × 81', 36]),
  increase('科学记数法', ['+ 3.6 × 10¹', 36], ['+ 0.34 × 10²', 34]),
  increase('小数', ['+ 7.5 × 5.2', 39], ['+ 6.4 × 6', 38.4]),
  increase('基础代数', ['+ x² − 2x · x = 7', 35], ['+ 4x + 8 · x = 7', 36]),
  increase('平方根', ['+ √400 − 2', 18], ['+ √289 + 2', 19]),
  increase('负数', ['+ (−4)² − 3', 13], ['+ 20 − |−8|', 12]),
  increase('数列', ['+ (2 + 4 + 6 + 8)', 20], ['+ (3 + 4 + 5 + 6)', 18]),
  increase('比例', ['+ 72 × 5/9', 40], ['+ 100 × 2/5 − 1', 39]),
  increase('分数', ['− ⅚ × 18', -15], ['− ¾ × 16', -12]),
  multiplier('百分比', ['× (1 + 20%)', 1.2], ['× (1 + ¼)', 1.25]),
  multiplier('分数', ['× 7/8', 7 / 8], ['× 8/9', 8 / 9]),
  multiplier('百分比', ['× (1 − 18%)', .82], ['× (1 − ⅙)', 5 / 6]),
  multiplier('乘方', ['× (1.2)²', 1.44], ['× 1.45', 1.45]),
];

const hardAlternatives = [
  increase('混合运算', ['+ (3³ − 4 × 8)', -5], ['+ (5² − 4 × 8)', -7]),
  multiplier('分数', ['× 7/10', .7], ['× 18/25', .72]),
  increase('百分比', ['+ 18% × 120', 21.6], ['+ ⅐ × 154', 22]),
  increase('对数', ['+ 4 log₂ 64 − 6', 18], ['+ 5 log₃ 81 − 1', 19]),
  multiplier('三角函数', ['× sin(π/3)', Math.sqrt(3) / 2], ['× (cos(π/6) − 0.02)', Math.sqrt(3) / 2 - .02]),
  multiplier('指数极限',
    [math(limit(powerE(n(16) + x) + minus + n(1), n(2) + x)), 8],
    [math(limit(log(n(1) + plus + n(17) + x), n(2) + x)), 8.5],
    '两个分子的线性项系数分别为 16 和 17，再除以 2。'),
  increase('导数', ['+ (x³ + 2x)′ |ₓ₌₃', 29], ['+ (2x² + 6x)′ |ₓ₌₃', 18]),
  increase('定积分', ['− ∫₀² (8x + 3) dx', -22], ['− ∫₀³ (4x + 1) dx', -21]),
  multiplier('二阶极限',
    [math(limit(n(4) + '<mo>(</mo>' + n(1) + minus + '<mi>cos</mi>' + x + '<mo>)</mo>', x2)), 2],
    [math(limit(powerE(n(3) + x) + minus + n(1) + minus + n(3) + x, n(2) + x2)), 2.25],
    '两个分子的二次项系数为 2 和 9/2，第二式还要除以 2。'),
  increase('组合数', ['− 2C(8, 3) + 6', -106], ['− 3C(9, 2)', -108]),
  multiplier('泰勒展开',
    [math(limit(n(2) + x + minus + log(n(1) + plus + n(2) + x), n(2) + x2)), 1],
    ['× 19/20', .95],
    '2x − ln(1+2x) 的二次项是 2x²。'),
  multiplier('三阶极限',
    [math(limit(n(7) + '<mo>(</mo>' + x + minus + '<mi>sin</mi>' + x + '<mo>)</mo>', sup(x, n(3)))), 7 / 6],
    [math(limit(n(8) + '<mo>(</mo>' + '<mi>tan</mi>' + x + minus + x + '<mo>)</mo>', n(3) + sup(x, n(3)))), 8 / 9],
    'x − sin x 的三次项系数为 1/6，tan x − x 的三次项系数为 1/3。'),
];

function geometry(topic, metric, [left, a], [right, b], note) {
  return {
    topic,
    gates: [
      { ...add('+ ' + metric, a), context: left },
      { ...add('+ ' + metric, b), context: right },
    ],
    note,
  };
}

const hell = [
  geometry('勾股定理', '斜边长', ['直角边 9、12', 15], ['直角边 8、15', 17], '斜边分别为 √225 = 15 和 √289 = 17。'),
  geometry('海伦公式', '三角形面积', ['三边 13、14、15', 84], ['三边 15、15、18', 108], '半周长分别为 21 和 24，海伦公式算得面积 84 和 108。'),
  geometry('扇形比较', '扇形面积 ÷ π', ['半径 12，圆心角 90°', 36], ['半径 9，圆心角 180°', 40.5], '面积除以 π 后是 r²θ/360°，分别为 36 和 40.5。'),
  geometry('圆锥与圆柱', '体积 ÷ π', ['圆锥底半径 6，高 10', 120], ['圆柱底半径 4，高 8', 128], '圆锥体积是同底同高圆柱的三分之一。'),
  geometry('三角形内切圆', '内切圆半径', ['直角边 9、12', 3], ['直角边 10、24', 4], '直角三角形内切圆半径为 (a + b − c)/2，分别为 3 和 4。'),
  geometry('坐标几何', '两点距离', ['(−3, 2) 与 (5, 17)', 17], ['(1, 1) 与 (13, 10)', 15], '两组坐标的横纵差为 8、15 和 12、9。'),
  geometry('多边形内角', '单个内角 ÷ 10°', ['正十二边形', 15], ['正九边形', 14], '正 n 边形内角为 180° − 360°/n。'),
  geometry('空间对角线', '体对角线平方', ['长方体边长 5、7、9', 155], ['长方体边长 4、8、9', 161], '体对角线的平方为三条边长的平方和。'),
  geometry('梯形面积', '梯形面积', ['两底 9、17，高 8', 104], ['两底 12、15，高 8', 108], '梯形面积为两底之和乘高再除以二。'),
  geometry('三角形相似', '相似后面积', ['原面积 24，对应边从 4 到 7', 73.5], ['原面积 32，对应边从 6 到 9', 72], '要用边长比的平方，分别得到 73.5 和 72。'),
  geometry('弦长', '圆的弦长', ['半径 13，圆心到弦距离 5', 24], ['半径 17，圆心到弦距离 8', 30], '圆心垂线平分弦。弦长为 2√(r² − d²)。'),
  geometry('圆环面积', '圆环面积 ÷ π', ['外半径 13，内半径 5', 144], ['外半径 15，内半径 8', 161], '用外半径平方减去内半径平方，分别得到 144 和 161。'),
  geometry('中线定理', '对最长边的中线²', ['三边 8、10、12', 46], ['三边 7、11、12', 49], '最长边中线² = (2a² + 2b² − c²)/4。'),
  geometry('圆幂定理', '切线长', ['割线外段 9，全长 16', 12], ['割线外段 8，全长 32', 16], '切线长的平方等于割线外段乘全长。'),
  geometry('余弦定理', '夹角对边²', ['邻边 7、9，夹角 60°', 67], ['邻边 5、8，夹角 120°', 129], '余弦定理给出 a² + b² − 2ab cos θ。'),
  geometry('三角面积', '三角形面积', ['邻边 12、14，夹角 30°', 42], ['邻边 10、16，夹角 150°', 40], '两种夹角的正弦都是 ½，面积为 ab sin θ / 2。'),
  geometry('切割立体', '剩余体积', ['边长 6 的立方体挖去边长 3 的立方体', 189], ['边长 7 的立方体挖去边长 5 的立方体', 218], '分别算 6³ − 3³ 和 7³ − 5³。'),
  geometry('点到直线', '原点到直线距离', ['3x + 4y = 25', 5], ['5x + 12y = 78', 6], '用常数项绝对值除以 √(a² + b²)。'),
  geometry('正方形与圆', '圆面积 ÷ π', ['边长 10 的正方形内切圆', 25], ['边长 8 的正方形外接圆', 32], '前者半径是边长一半，后者半径是对角线一半。'),
  geometry('球与球壳', '体积 ÷ π', ['半径 6 的实心球', 288], ['外半径 7、内半径 5 的球壳', 872 / 3], '球体积除以 π 为 4r³/3。球壳再减掉内球。'),
  geometry('圆锥侧面积', '侧面积 ÷ π', ['底半径 5，高 12', 65], ['底半径 4，高 15', 4 * Math.sqrt(241)], '侧面积除以 π 是底半径乘母线长，母线用勾股定理。'),
  geometry('角平分线定理', '所求线段长', ['∠A 的平分线交 BC 于 D。AB:AC = 3:5，DC = 30，求 BD', 18], ['∠A 的平分线交 BC 于 D。AB:AC = 2:3，BC = 50，求 BD', 20], 'BD:DC = AB:AC。分别得到 30 × 3/5 = 18 和 50 × 2/5 = 20。'),
  geometry('圆的交弦', '公共弦长', ['两圆半径均为 13，圆心距 10', 24], ['两圆半径均为 17，圆心距 16', 30], '两圆等大时，公共弦到圆心的距离为圆心距的一半。用勾股定理算半弦。'),
  geometry('三角形垂心', '垂心横坐标 + 纵坐标', ['三顶点 (0,0)、(8,0)、(2,6)', 4], ['三顶点 (0,0)、(12,0)、(3,9)', 6], '从第三个顶点作高，得 x = 2 或 3。另一条高斜率均为 1，得垂心 (2,2) 和 (3,3)。'),
];

export const ROUND_COUNT = 12;
export const difficulties = [
  { id: 'easy', label: '简单', seconds: 2, summary: '加减乘除', bank: easy },
  { id: 'medium', label: '中等', seconds: 7, summary: '分数、百分比、代数', bank: medium },
  { id: 'hard', label: '困难', seconds: 12, summary: '导数、积分、极限', bank: [...hardOriginal, ...hardAlternatives] },
  { id: 'hell', label: '地狱', seconds: 17, summary: '平面、空间、解析几何', bank: hell },
];

export function drawStages(difficulty) {
  if (difficulty.id === 'hard') {
    return hardOriginal.map((question, index) => Math.random() < .5 ? question : hardAlternatives[index]);
  }
  const bank = [...difficulty.bank];
  for (let i = bank.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bank[i], bank[j]] = [bank[j], bank[i]];
  }
  return bank.slice(0, ROUND_COUNT);
}
