/*
 * TRIG ARCADE — answer-key tests
 * Run in a terminal:   node tests.js
 * Or open tests.html in a browser.
 *
 * Checks every one of the 1200 questions:
 *  - exactly 300 questions per level, unique ids and unique questions
 *  - no look-alikes inside a level: with the numbers hidden, at most two
 *    questions read the same (and those two have different answers), no
 *    question reuses another's numbers on the same topic, and no topic
 *    takes more than its share of the level
 *  - 5 different answer choices, no broken text, a worked solution
 *  - the correct answer matches an independent numeric computation
 *    (Math.sin & friends, a numeric root search for equations, triangle
 *    coordinates, complex arithmetic), or passes the question's own test
 *    (for "which of these is a root" and equation-conversion questions)
 *  - every wrong choice fails that check, and no two choices are equal
 */
(function () {
  'use strict';
  const inNode = typeof window === 'undefined';
  const BANK = inNode ? require('./problems.js') : window.TrigBank;
  const { same, skeleton, fingerprint, plainText, SKELETON_CAP, TOPIC_CAP } = BANK._api;
  const PER = BANK.PER_LEVEL;

  const failures = [];
  let checks = 0;
  const fail = (id, msg) => failures.push(`${id}: ${msg}`);
  const allIds = new Set(), allQ = new Set();
  const summary = [];
  const text = s => s.replace(/<[^>]*>/g, '');

  for (const L of BANK.LEVELS.trig) {
    const list = BANK.problems.trig[L.level] || [];
    checks++;
    if (list.length !== PER) fail(`Level ${L.level}`, `expected ${PER} questions, found ${list.length}`);
    const topics = {}, looks = new Map(), lookAnswers = new Set(), prints = new Map();
    for (const p of list) {
      topics[p.topic] = (topics[p.topic] || 0) + 1;
      checks++;
      if (allIds.has(p.id)) fail(p.id, 'duplicate id');
      allIds.add(p.id);
      const qk = p.prompt + '|' + p.expr;
      if (allQ.has(qk)) fail(p.id, 'duplicate question');
      allQ.add(qk);

      // look-alike rules
      checks++;
      const sk = skeleton(p), ak = sk + '=' + plainText(p.answer), fp = fingerprint(p);
      looks.set(sk, (looks.get(sk) || 0) + 1);
      if (looks.get(sk) > SKELETON_CAP) fail(p.id, `more than ${SKELETON_CAP} questions look like this one`);
      if (lookAnswers.has(ak)) fail(p.id, 'looks like another question and has the same answer');
      lookAnswers.add(ak);
      if (fp && prints.has(fp)) fail(p.id, `uses the same numbers as ${prints.get(fp)} on the same topic`);
      if (fp) prints.set(fp, p.id);

      const choices = [p.answer, ...p.wrongs];
      checks++;
      if (choices.length !== 5) fail(p.id, `expected 5 choices, found ${choices.length}`);
      if (new Set(choices).size !== choices.length) fail(p.id, 'two choices look identical');
      if (choices.concat(p.steps, [p.expr, p.prompt]).some(s => typeof s !== 'string' || /undefined|NaN|\[object|null/.test(text(s)))) fail(p.id, 'broken text in the question, choices or steps');
      checks++;
      if (!p.steps || p.steps.length < 2) fail(p.id, 'missing worked solution');

      const c = p.check;
      checks++;
      if (c.pred) {
        if (!c.pred(c.ans)) fail(p.id, 'CORRECT ANSWER FAILS ITS CHECK');
        c.wrongs.forEach((w, i) => { checks++; if (c.pred(w)) fail(p.id, `wrong choice #${i + 1} actually passes the check`); });
      } else {
        if (!same(c.ans, c.truth, c.tol)) fail(p.id, `CORRECT ANSWER IS WRONG: ${JSON.stringify(c.ans)} vs ${JSON.stringify(c.truth)}`);
        const seen = [c.ans];
        c.wrongs.forEach((w, i) => {
          checks++;
          if (same(w, c.truth, c.tol)) fail(p.id, `wrong choice #${i + 1} is actually correct`);
          if (seen.some(v => same(v, w))) fail(p.id, `wrong choice #${i + 1} equals another choice`);
          seen.push(w);
        });
      }
    }
    checks++;
    Object.entries(topics).forEach(([t, n]) => { if (n > TOPIC_CAP) fail(`Level ${L.level}`, `${n} questions on "${t}" (limit ${TOPIC_CAP})`); });
    summary.push(`Level ${L.level} — ${L.name}: ${list.length} questions\n  ` + Object.entries(topics).map(([t, n]) => `${t} ${n}`).join(' · '));
  }

  const head = failures.length ? `FAILED: ${failures.length} problem(s) in ${checks} checks` : `ALL PASSED: ${checks} checks on ${allIds.size} questions`;
  const report = [head, '', ...summary, '', ...failures.slice(0, 200)].join('\n');
  if (inNode) {
    console.log(report);
    process.exitCode = failures.length ? 1 : 0;
  } else {
    const out = document.getElementById('out');
    out.textContent = report;
    out.className = failures.length ? 'bad' : 'good';
  }
})();
