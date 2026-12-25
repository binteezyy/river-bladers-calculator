const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const appSource = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");

const players = [
  { name: "p1", eligible: [2, 5] },
  { name: "p2", eligible: [1, 4] },
  { name: "p3", eligible: [1, 2, 3, 5] },
  { name: "p4", eligible: [2, 5] },
  { name: "p5", eligible: [1, 2, 4, 5] },
  { name: "p6", eligible: [1, 2] },
  { name: "p7", eligible: [1, 3, 5] },
  { name: "p8", eligible: [1, 2, 4] },
  { name: "p9", eligible: [1, 2, 3, 5] },
];

function createApp({ impossibleLineup = false, singleLineup = false, twoLineups = false } = {}) {
  const elements = new Map();
  const alerts = [];
  const results = new Map(
    players.map(({ name }) => [name, { pf: { value: "4" }, pa: { value: "2" } }]),
  );

  function element(id) {
    if (!elements.has(id)) {
      const classes = new Set();
      elements.set(id, {
        id,
        innerHTML: "",
        textContent: "",
        value: "",
        onclick: null,
        classList: {
          toggle(name, force) {
            if (force) classes.add(name);
            else classes.delete(name);
          },
        },
      });
    }
    return elements.get(id);
  }

  const pages = ["dashboard", "lineup", "results", "standings", "history"].map(element);
  const tabs = pages.map(({ id }) => ({ dataset: { page: id }, classList: { toggle() {} } }));
  const document = {
    getElementById: element,
    querySelectorAll(selector) {
      if (selector === ".page") return pages;
      if (selector === ".tabs button") return tabs;
      return [];
    },
    querySelector(selector) {
      const match = selector.match(/^\[data-(pf|pa)="([^"]+)"\]$/);
      if (!match) return null;
      return results.get(match[2])?.[match[1]] || null;
    },
  };

  const initialLineup = ["p2", "p6", "p3", "p5", "p1"];
  const singleLineupEligibility = {
    p1: [5],
    p2: [1],
    p3: [3],
    p4: [2],
    p5: [4],
    p6: [2],
    p7: [],
    p8: [4],
    p9: [],
  };
  const twoLineupEligibility = { ...singleLineupEligibility, p9: [2] };
  const lineupPlayers = players.map((player) =>
    impossibleLineup && player.name === "p2"
      ? { ...player, eligible: [] }
      : singleLineup
        ? { ...player, eligible: singleLineupEligibility[player.name] }
        : twoLineups
          ? { ...player, eligible: twoLineupEligibility[player.name] }
        : player,
  );
  const roundResults = initialLineup.map((name) => ({
    name,
    pf: name === "p6" || name === "p5" ? 1 : 4,
    pa: name === "p6" || name === "p5" ? 4 : 1,
    won: name !== "p6" && name !== "p5",
  }));
  const initialState = {
    day: 1,
    round: 2,
    players: lineupPlayers,
    initialLineup,
    currentLineup: initialLineup,
    rounds: [],
    dailyRounds: [{ day: 1, label: "R1", lineup: initialLineup, results: roundResults }],
    dayStats: {},
    dayStreaks: {},
    tournamentStats: {},
    tournamentStreaks: {},
    history: [],
  };
  const localStorage = {
    value: JSON.stringify(initialState),
    getItem() {
      return this.value;
    },
    setItem(_key, value) {
      this.value = value;
    },
  };
  const context = vm.createContext({
    alert(message) {
      alerts.push(message);
    },
    confirm: () => true,
    document,
    localStorage,
    location: { protocol: "file:" },
    navigator: {},
    structuredClone,
    window: { scrollTo() {} },
  });

  vm.runInContext(appSource, context);
  return {
    alerts,
    element,
    state: () => vm.runInContext("state", context),
  };
}

test("generates the next ranked replacement lineup and keeps the accepted round", () => {
  const app = createApp();
  const previousResults = JSON.stringify(app.state().dailyRounds);
  const roundResults = app.state().dailyRounds[0].results;
  const winners = roundResults.filter((result) => result.won).map((result) => result.name);
  const losers = roundResults.filter((result) => !result.won).map((result) => result.name);

  app.element("recalculate").onclick();

  const initialSuggestion = [...app.state().suggested];
  assert.equal(app.element("lineupHeading").textContent, "R2 · Suggested lineup");
  assert.match(app.element("lineupReason").textContent, /Round 2 suggestion generated/);
  assert.equal(new Set(initialSuggestion).size, 5);
  assert.ok(winners.every((winner) => initialSuggestion.includes(winner)));
  assert.ok(losers.every((loser) => !initialSuggestion.includes(loser)));
  initialSuggestion.forEach((name, position) => {
    assert.ok(app.state().players.find((player) => player.name === name).eligible.includes(position + 1));
  });
  assert.equal(JSON.stringify(app.state().dailyRounds), previousResults);
  assert.deepEqual(Array.from(app.state().currentLineup), ["p2", "p6", "p3", "p5", "p1"]);

  app.element("recalculate").onclick();
  const nextSuggestion = Array.from(app.state().suggested);
  assert.notDeepEqual(nextSuggestion, initialSuggestion);
  assert.match(app.element("lineupReason").textContent, /Next-ranked suggestion generated/);
  assert.ok(winners.every((winner) => nextSuggestion.includes(winner)));
  assert.ok(losers.every((loser) => !nextSuggestion.includes(loser)));
  nextSuggestion.forEach((name, position) => {
    assert.ok(app.state().players.find((player) => player.name === name).eligible.includes(position + 1));
  });
  assert.notDeepEqual(
    nextSuggestion.filter((name) => !winners.includes(name)),
    initialSuggestion.filter((name) => !winners.includes(name)),
  );
  assert.equal(JSON.stringify(app.state().dailyRounds), previousResults);

  app.element("acceptLineup").onclick();
  assert.equal(app.state().round, 2);
  assert.deepEqual(Array.from(app.state().currentLineup), nextSuggestion);
  assert.match(app.element("lineupReason").textContent, /R2 lineup accepted/);

  app.element("saveResults").onclick();
  assert.equal(app.state().round, 3);
  assert.equal(app.state().dailyRounds.at(-1).label, "R2");
});

test("repeats the only valid lineup with explicit feedback", () => {
  const app = createApp({ singleLineup: true });

  app.element("recalculate").onclick();
  const onlySuggestion = Array.from(app.state().suggested);
  app.element("recalculate").onclick();

  assert.deepEqual(Array.from(app.state().suggested), onlySuggestion);
  assert.match(app.element("lineupReason").textContent, /Only one valid lineup is available/);
});

test("wraps to the top-ranked lineup after the last valid option", () => {
  const app = createApp({ twoLineups: true });

  app.element("recalculate").onclick();
  const firstSuggestion = Array.from(app.state().suggested);
  app.element("recalculate").onclick();
  assert.notDeepEqual(Array.from(app.state().suggested), firstSuggestion);
  app.element("recalculate").onclick();

  assert.deepEqual(Array.from(app.state().suggested), firstSuggestion);
  assert.match(app.element("lineupReason").textContent, /Reached the end of valid suggestions/);
});

test("shows an inline reason when no eligible winner-retaining lineup exists", () => {
  const app = createApp({ impossibleLineup: true });
  const previousLineup = Array.from(app.state().currentLineup);

  app.element("recalculate").onclick();

  assert.match(app.element("lineupReason").textContent, /No valid lineup can retain all/);
  assert.deepEqual(Array.from(app.state().currentLineup), previousLineup);
  assert.equal(app.state().suggested, null);
  assert.equal(app.alerts.length, 0);
});
