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

function createApp({ impossibleLineup = false, singleLineup = false, twoLineups = false, stateOverrides = {} } = {}) {
  const elements = new Map();
  const eligibilityControls = new Map();
  const lineupControls = Array.from({ length: 5 }, () => ({ value: "", onchange: null }));
  const alerts = [];
  const initialLineup = ["p2", "p6", "p3", "p5", "p1"];
  const results = new Map(
    initialLineup.map((name, index) => [
      String(index),
      { pf: { value: name === "p6" || name === "p5" ? "1" : "4" }, pa: { value: name === "p6" || name === "p5" ? "4" : "1" } },
    ]),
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
      if (selector === "#lineupSlots select") return lineupControls;
      const eligibilityMatch = selector.match(/^\[data-eligible-player="(\d+)"\]:checked$/);
      if (eligibilityMatch) return (eligibilityControls.get(eligibilityMatch[1]) || []).filter((input) => input.checked);
      return [];
    },
    querySelector(selector) {
      const match = selector.match(/^\[data-(pf|pa)="([^"]+)"\]$/);
      if (!match) return null;
      return results.get(match[2])?.[match[1]] || null;
    },
  };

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
    ...stateOverrides,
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
    run: (expression) => vm.runInContext(expression, context),
    storage: localStorage,
    lineupControls,
    setEligibilityControls: (index, inputs) => eligibilityControls.set(String(index), inputs),
  };
}

test("supports manual overrides before accepting a generated lineup", () => {
  const app = createApp();
  const previousResults = JSON.stringify(app.state().dailyRounds);
  const previousLineup = Array.from(app.state().currentLineup);

  app.element("recalculate").onclick();

  const generated = Array.from(app.state().suggested);
  assert.deepEqual(app.lineupControls.map((control) => control.value), generated);
  assert.equal((app.element("lineupSlots").innerHTML.match(/<select\b/g) || []).length, 5);
  assert.match(app.element("lineupSlots").innerHTML, /Position 1 · Opener/);
  assert.match(app.element("lineupSlots").innerHTML, /value="p6"/);

  app.lineupControls[0].value = "p6";
  app.lineupControls[0].onchange();

  assert.equal(app.state().suggested[0], "p6");
  assert.deepEqual(Array.from(app.state().currentLineup), previousLineup);
  assert.equal(JSON.stringify(app.state().dailyRounds), previousResults);

  app.element("acceptLineup").onclick();

  assert.equal(app.state().round, 2);
  assert.equal(app.state().currentLineup[0], "p6");
  assert.ok(!app.state().currentLineup.includes("p2"));
  assert.equal(JSON.stringify(app.state().dailyRounds), previousResults);
});

test("regeneration advances from the last generated lineup after manual edits", () => {
  const app = createApp({ twoLineups: true });

  app.element("recalculate").onclick();
  const firstGenerated = Array.from(app.state().suggested);
  app.lineupControls[1].value = "p6";
  app.lineupControls[1].onchange();

  app.element("recalculate").onclick();

  assert.notDeepEqual(Array.from(app.state().suggested), firstGenerated);
  assert.ok(!app.state().suggested.includes("p6"));
  assert.match(app.element("lineupReason").textContent, /Next-ranked suggestion generated/);
});

test("generated selectors only offer present players eligible for their position", () => {
  const app = createApp();
  app.run("setPlayerPresence(0, false)");

  app.element("recalculate").onclick();

  const state = app.state();
  const selectors = [...app.element("lineupSlots").innerHTML.matchAll(/<select id="lineupPlayer(\d+)" data-slot="(\d+)">([\s\S]*?)<\/select>/g)];
  assert.equal(selectors.length, 5);
  selectors.forEach(([, , position, content]) => {
    const eligibleOptions = [...content.matchAll(/<option value="([^"]+)"/g)].map(([, name]) => name);
    assert.ok(eligibleOptions.length > 0);
    eligibleOptions.forEach((name) => {
      const candidate = state.players.find((player) => player.name === name);
      assert.ok(candidate.present);
      assert.ok(candidate.eligible.includes(Number(position) + 1));
    });
    assert.ok(!eligibleOptions.includes("p1"));
  });
});

test("rejects duplicate and roster-invalid manual selections without changing the active lineup", () => {
  const app = createApp();
  const previousLineup = Array.from(app.state().currentLineup);
  const previousResults = JSON.stringify(app.state().dailyRounds);

  app.element("recalculate").onclick();
  const generated = Array.from(app.state().suggested);
  app.lineupControls[1].value = app.state().suggested[0];
  app.lineupControls[1].onchange();
  app.element("acceptLineup").onclick();

  assert.match(app.element("lineupReason").textContent, /Choose five different players/);
  assert.deepEqual(Array.from(app.state().currentLineup), previousLineup);
  assert.equal(JSON.stringify(app.state().dailyRounds), previousResults);

  app.lineupControls[1].value = generated[1];
  app.lineupControls[1].onchange();
  const invalidPlayer = app.state().suggested[0];
  const invalidIndex = app.state().players.findIndex((player) => player.name === invalidPlayer);
  app.run(`state.players[${invalidIndex}].eligible = []`);
  app.element("acceptLineup").onclick();

  assert.match(app.element("lineupReason").textContent, /not eligible for position/);
  assert.deepEqual(Array.from(app.state().currentLineup), previousLineup);
  assert.equal(JSON.stringify(app.state().dailyRounds), previousResults);
});

test("roster changes clear stale suggestions and reset the generation cursor", () => {
  const app = createApp();
  app.element("recalculate").onclick();
  assert.ok(app.state().suggested);

  app.run("setPlayerPresence(0, false)");

  assert.equal(app.state().suggested, null);
  assert.match(app.element("lineupReason").textContent, /Attendance updated/);
  assert.doesNotMatch(app.element("lineupSlots").innerHTML, /<select/);

  app.element("recalculate").onclick();

  assert.match(app.element("lineupReason").textContent, /Top-ranked suggestion generated/);
});

test("eligibility edits clear the unaccepted suggestion and refresh the lineup", () => {
  const app = createApp();
  const previousLineup = Array.from(app.state().currentLineup);
  app.element("recalculate").onclick();

  app.run('updatePlayer(0, "p1", [2])');

  assert.equal(app.state().suggested, null);
  assert.equal(app.run("generatedRankingCursor"), null);
  assert.match(app.element("lineupReason").textContent, /Roster updated/);
  assert.doesNotMatch(app.element("lineupSlots").innerHTML, /<select/);
  assert.deepEqual(Array.from(app.state().currentLineup), previousLineup);
});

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

  assert.match(app.element("lineupReason").textContent, /No valid lineup can retain all present winners/);
  assert.deepEqual(Array.from(app.state().currentLineup), previousLineup);
  assert.equal(app.state().suggested, null);
  assert.equal(app.alerts.length, 0);
});

test("renaming a player updates all stat, lineup, and history references", () => {
  const app = createApp({
    stateOverrides: {
      suggested: ["p2", "p6", "p3", "p5", "p1"],
      dayStats: { p2: { w: 2, l: 1, games: 3, pf: 10, pa: 8 } },
      dayStreaks: { p2: { type: "W", count: 2 } },
      tournamentStats: { p2: { w: 4, l: 2, games: 6, pf: 20, pa: 17 } },
      tournamentStreaks: { p2: { type: "L", count: 1 } },
      rounds: [{ lineup: ["p2"], results: [{ name: "p2", pf: 4, pa: 2, won: true }] }],
      history: [{ lineup: ["p2"], results: [{ name: "p2", pf: 4, pa: 2, won: true }] }],
    },
  });

  app.element("playerName1").value = "Renamed";
  app.setEligibilityControls(1, [
    { value: "1", checked: true },
    { value: "3", checked: true },
  ]);
  assert.equal(app.run("savePlayerEdits(1)"), true);
  const state = app.state();
  assert.equal(state.players[1].name, "Renamed");
  assert.deepEqual(Array.from(state.players[1].eligible), [1, 3]);
  assert.deepEqual(Array.from(state.currentLineup), ["Renamed", "p6", "p3", "p5", "p1"]);
  assert.deepEqual(Array.from(state.initialLineup), ["Renamed", "p6", "p3", "p5", "p1"]);
  assert.equal(state.suggested, null);
  assert.equal(state.dayStats.Renamed.w, 2);
  assert.equal(state.dayStats.p2, undefined);
  assert.equal(state.tournamentStats.Renamed.games, 6);
  assert.equal(state.dayStreaks.Renamed.count, 2);
  assert.equal(state.tournamentStreaks.Renamed.type, "L");
  assert.equal(state.dailyRounds[0].results[0].name, "Renamed");
  assert.equal(state.rounds[0].results[0].name, "Renamed");
  assert.equal(state.history[0].lineup[0], "Renamed");
});

test("rejects blank and case-insensitive duplicate names without changing the roster", () => {
  const app = createApp();

  app.run('updatePlayer(0, "  ", [1])');
  app.run('updatePlayer(0, "P2", [1])');

  assert.equal(app.state().players[0].name, "p1");
  assert.equal(app.alerts.length, 2);
  assert.match(app.alerts[0], /cannot be blank/);
  assert.match(app.alerts[1], /already has that name/);
});

test("supports special valid names without corrupting stats or rendered markup", () => {
  const app = createApp({ stateOverrides: { dayStats: { p1: { w: 1, l: 0, games: 1, pf: 4, pa: 2 } } } });

  app.run('updatePlayer(0, "__proto__", [1])');
  app.run('updatePlayer(1, "<script>alert(1)</script>", [1])');

  const state = app.state();
  assert.equal(Object.prototype.hasOwnProperty.call(state.dayStats, "__proto__"), true);
  assert.equal(state.dayStats["__proto__"].w, 1);
  assert.match(app.element("eligibilityList").innerHTML, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(app.element("eligibilityList").innerHTML, /<script>alert\(1\)<\/script>/);
});

test("attendance defaults existing players to present and persists daily changes", () => {
  const app = createApp({ stateOverrides: { suggested: ["p2", "p6", "p3", "p5", "p1"] } });

  assert.ok(app.state().players.every((player) => player.present === true));
  app.run("setPlayerPresence(1, false)");
  assert.equal(app.state().players[1].present, false);
  assert.equal(app.state().suggested, null);

  const savedState = JSON.parse(app.storage.value);
  assert.equal(savedState.players[1].present, false);
  assert.doesNotMatch(app.run("options()"), /value="p2"/);
  const reloaded = createApp({ stateOverrides: savedState });
  assert.equal(reloaded.state().players[1].present, false);
});

test("absent previous-round winners are excluded from suggestions", () => {
  const app = createApp();
  const previousWinners = app.state().dailyRounds[0].results
    .filter((result) => result.won)
    .map((result) => result.name);
  app.run("setPlayerPresence(1, false)");

  app.element("recalculate").onclick();

  const suggestion = Array.from(app.state().suggested);
  assert.ok(!suggestion.includes("p2"));
  assert.ok(previousWinners.filter((name) => name !== "p2").every((name) => suggestion.includes(name)));
  assert.ok(suggestion.every((name) => app.state().players.find((player) => player.name === name).present));
});

test("changing tournament days resets attendance to present without changing history", () => {
  const app = createApp();
  const previousHistory = JSON.stringify(app.state().history);
  app.run("setPlayerPresence(1, false)");
  app.element("dayInput").value = "2";

  app.element("setDayBtn").onclick();

  assert.equal(app.state().day, 2);
  assert.ok(app.state().players.every((player) => player.present === true));
  assert.equal(JSON.stringify(app.state().history), previousHistory);
});

test("shows feedback instead of suggesting a lineup with fewer than five present players", () => {
  const app = createApp();
  app.run("state.players.forEach((player, index) => { if (index > 3) player.present = false; })");

  app.element("recalculate").onclick();

  assert.equal(app.state().suggested, null);
  assert.match(app.element("lineupReason").textContent, /Only 4 players are present/);
});

test("suggestions follow edited position eligibility", () => {
  const app = createApp();
  app.run('updatePlayer(6, "p7", [4])');

  app.element("recalculate").onclick();

  const suggestion = Array.from(app.state().suggested);
  assert.equal(suggestion[3], "p7");
  suggestion.forEach((name, position) => {
    assert.ok(app.state().players.find((player) => player.name === name).eligible.includes(position + 1));
  });
});

test("replaces an unavailable opening player with a valid lineup when no round is recorded", () => {
  const app = createApp({ stateOverrides: { dailyRounds: [] } });
  app.run("setPlayerPresence(1, false)");

  app.element("recalculate").onclick();

  assert.ok(app.state().suggested);
  assert.ok(!app.state().suggested.includes("p2"));
  app.state().suggested.forEach((name, position) => {
    const player = app.state().players.find((candidate) => candidate.name === name);
    assert.notEqual(player.present, false);
    assert.ok(player.eligible.includes(position + 1));
  });
});
