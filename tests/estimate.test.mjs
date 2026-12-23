import test from "node:test";
import assert from "node:assert/strict";
import { estimate, rates } from "../lib/estimate.mjs";

test("no selection means no estimate", () => {
  assert.equal(estimate([]), null);
});

test("WordPress with migration combines both ranges exactly once", () => {
  const cms = "WordPress & WooCommerce Dev";
  const migration = "Website Migration";
  const pair = estimate([cms, migration]);
  assert.equal(pair.budget, "From $350");
  assert.equal(pair.timeline, "12–14 working days");
  assert.deepEqual(pair, estimate([migration, cms, cms]));
  assert.equal(estimate([cms]).timeline, "2 weeks");
  assert.equal(estimate([cms]).budget, "From $150");
  assert.match(estimate([cms]).note,/Hosting and server costs are excluded/);
  assert.equal(estimate(["Speed & SEO"]).timeline, "3 working days");
});

test("every service combination is order independent and adding work increases both minima", () => {
  const keys = Object.keys(rates);
  for(let mask=1; mask < 2**keys.length; mask++){
    const selection=keys.filter((_,i)=>mask & (1<<i));
    const total=estimate(selection);
    assert.deepEqual(total,estimate([...selection].reverse()));
    for (const key of keys.filter(k=>!selection.includes(k))) {
      const next=estimate([...selection,key]);
      assert.ok(next.low>total.low && next.fast>total.fast);
    }
  }
});
