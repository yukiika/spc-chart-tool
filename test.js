// 使い方: node test.js   （数式と判定ルールの確認）
const assert = require("assert");
const fs0 = require("fs");
const code = fs0.readFileSync(__dirname + "/index.html", "utf8").split("<script>")[1].split("</script>")[0];
const mod = { exports: {} };
new Function("module", "document", code)(mod, undefined);
const { parseGroups, analyze, findSignals } = mod.exports;
const fs = require("fs");
const { groups, n } = parseGroups(fs.readFileSync("sample_data.csv", "utf8"));
assert.strictEqual(n, 5); assert.strictEqual(groups.length, 25);
const r = analyze(groups, n, 495, 505);
const close = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, a + " vs " + b);
// 独立に計算した値（README の「確かめ方」参照）
const xb = groups.map(g => g.reduce((s, v) => s + v, 0) / n);
const R = groups.map(g => Math.max(...g) - Math.min(...g));
const xbb = xb.reduce((s, v) => s + v, 0) / xb.length, rbar = R.reduce((s, v) => s + v, 0) / R.length;
close(r.xbb, xbb); close(r.rbar, rbar);
close(r.xUcl, xbb + 0.577 * rbar); close(r.xLcl, xbb - 0.577 * rbar);
close(r.rUcl, 2.114 * rbar); close(r.rLcl, 0);
close(r.cp, 10 / (6 * (rbar / 2.326)));
// 合図：1個だけ大きく外れた値を入れた群11（添字10）は、R管理図で限界の外になる
assert.ok(r.rSig[10] && r.rSig[10].includes("管理限界の外"), "群11はR管理図で外れる");
// 後半（群17〜）の平均のずれは、7点連続の合図になる
assert.ok(r.xSig[20] && r.xSig[20].includes("7点連続で中心線の片側"), "平均のずれ");
// 同じ理由は重複して数えない
Object.values(r.xSig).forEach(a => assert.strictEqual(new Set(a).size, a.length));
// 7点連続の判定
const s1 = findSignals([1,1,1,1,1,1,1,0.5], 0, 3, -3, true);
assert.ok(s1[0] && s1[0].includes("7点連続で中心線の片側"));
const s2 = findSignals([1,2,3,4,5,6,7], 4, 99, -99, true);
assert.ok(s2[3].includes("7点連続で上昇/下降"));
assert.deepStrictEqual(findSignals([1,-1,1,-1,1,-1,1], 0, 3, -3, true), {});
// 入力のエラー
assert.throws(() => analyze([[1,2,3]], 3, NaN, NaN), /群が少なすぎます/);
assert.throws(() => analyze([[1,2],[3,4]], 11, NaN, NaN), /2〜10/);
assert.throws(() => analyze(groups, 5, 505, 495), /規格上限/);
// 見出し行は読み飛ばす
assert.strictEqual(parseGroups("群,x1,x2\n1,2\n3,4\n").groups.length, 2);
console.log("OK：すべてのテストが通りました");
