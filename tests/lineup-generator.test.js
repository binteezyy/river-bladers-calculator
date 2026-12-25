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

function createApp({ impossibleLineup = false } = {}) {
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
  const lineupPlayers = players.map((player) =>
    impossibleLineup && player.name === "p2" ? { ...player, eligible: [] } : player,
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

test("generates a visible lineup that replaces losers and keeps the accepted round", () => {
  const app = createApp();
  const previousResults = JSON.stringify(app.state().dailyRounds);
  const roundResults = app.state().dailyRounds[0].results;
  const winners = roundResults.filter((result) => result.won).map((result) => result.name);
  const losers = roundResults.filter((result) => !result.won).map((result) => result.name);

  app.element("recalculate").onclick();

  const suggestion = [...app.state().suggested];
  assert.equal(app.element("lineupHeading").textContent, "R2 · Suggested lineup");
  assert.match(app.element("lineupReason").textContent, /Round 2 suggestion generated/);
  assert.equal(new Set(suggestion).size, 5);
  assert.ok(winners.every((winner) => suggestion.includes(winner)));
  assert.ok(losers.every((loser) => !suggestion.includes(loser)));
  suggestion.forEach((name, position) => {
    assert.ok(app.state().players.find((player) => player.name === name).eligible.includes(position + 1));
  });
  assert.equal(JSON.stringify(app.state().dailyRounds), previousResults);
  assert.deepEqual(Array.from(app.state().currentLineup), ["p2", "p6", "p3", "p5", "p1"]);

  app.element("acceptLineup").onclick();
  assert.equal(app.state().round, 2);
  assert.deepEqual(Array.from(app.state().currentLineup), suggestion);
  assert.match(app.element("lineupReason").textContent, /R2 lineup accepted/);

  app.element("saveResults").onclick();
  assert.equal(app.state().round, 3);
  assert.equal(app.state().dailyRounds.at(-1).label, "R2");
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
