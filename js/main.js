const listOfTeams = {
  A: { name: "group A", teams: ["Brazil", "Morocco", "Haiti", "Scotland"] },
  B: {
    name: "group B",
    teams: ["Portugal", "Congo", "Uzbekistan", "Colombia"],
  },
  C: {
    name: "group C",
    teams: ["Spain", "Cape Verde", "Saudi Arabia", "Uruguay"],
  },
  D: { name: "group D", teams: ["France", "Senegal", "Iraq", "Norway"] },
  E: { name: "group E", teams: ["Argentina", "Algeria", "Austria", "Jordan"] },
  F: { name: "group F", teams: ["England", "Croatia", "Ghana", "Panama"] },
  G: {
    name: "group G",
    teams: ["Germany", "Curacao", "Ivory Coast", "Ecuador"],
  },
  H: { name: "group H", teams: ["Holland", "Japan", "Sweden", "Tunisia"] },
};

const groupsMatchDate = {
  A: ["11 June", "19 June", "26 June", "26 June", "19 June", "11 June"],
  B: ["12 June", "20 June", "26 June", "26 June", "20 June", "12 June"],
  C: ["13 June", "21 June", "27 June", "27 June", "21 June", "13 June"],
  D: ["14 June", "22 June", "27 June", "27 June", "22 June", "14 June"],
  E: ["15 June", "23 June", "28 June", "28 June", "23 June", "15 June"],
  F: ["16 June", "24 June", "28 June", "28 June", "24 June", "16 June"],
  G: ["17 June", "25 June", "29 June", "29 June", "25 June", "17 June"],
  H: ["18 June", "25 June", "30 June", "30 June", "25 June", "18 June"],
};

const roundDateLabel = {
  1: "Round 1 • 11–17 June 2026",
  2: "Round 2 • 24–18 June 2026",
  3: "Round 3 • 30–25 June 2026",
};

const matchToRound = [1, 2, 3, 3, 2, 1];

const knockoutDates = {
  round16: [
    "1 July",
    "2 July",
    "3 July",
    "4 July",
    "1 July",
    "2 July",
    "3 July",
    "4 July",
  ],
  quarters: ["5 July", "5 July", "6 July", "6 July"],
  semifinal: ["9 July", "10 July"],
  final: ["19 July"],
};

const roundNames = ["round16", "quarters", "semifinal", "final"];

const roundLabels = {
  round16: "Round of 16",
  quarters: "Quarter-Finals",
  semifinal: "Semi-final",
  final: "Final",
};

const roundDateRange = {
  round16: "1–4 July 2026",
  quarters: "5–6 July 2026",
  semifinal: "9–10 July 2026",
  final: "19 July 2026 • Final Match",
};

let state = {};

const getTeamsState = () => {
  const groups = {};
  for (const [key, g] of Object.entries(listOfTeams)) {
    const matches = [];
    let idx = 0;
    for (let i = 0; i < g.teams.length; i++) {
      for (let j = i + 1; j < g.teams.length; j++) {
        matches.push({
          home: g.teams[i],
          guest: g.teams[j],
          score1: "",
          score2: "",
          date: groupsMatchDate[key][idx],
          round: matchToRound[idx],
        });
        idx++;
      }
    }
    groups[key] = { name: g.name, teams: g.teams, matches };
  }
  return {
    groups,
    groupLocked: false,
    currentPhase: "groups",
    knockout: { round16: [], quarters: [], semifinal: [], final: [] },
    knockoutLocked: {
      round16: false,
      quarters: false,
      semifinal: false,
      final: false,
    },
    champion: null,
  };
};

const saveLocal = () => {
  localStorage.setItem("world cap 2026", JSON.stringify(state));
};

const load = () => {
  const raw = localStorage.getItem("world cap 2026");
  state = raw ? JSON.parse(raw) : getTeamsState();
};

const calcStandings = (groupkey) => {
  const g = state.groups[groupkey];
  const teams = {};
  g.teams.forEach(
    (t) =>
      (teams[t] = { name: t, mp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }),
  );
  g.matches.forEach((m) => {
    if (m.score1 === "" || m.score2 === "") return;
    const s1 = parseInt(m.score1),
      s2 = parseInt(m.score2);
    teams[m.home].mp++;
    teams[m.guest].mp++;
    teams[m.home].gf += s1;
    teams[m.home].ga += s2;
    teams[m.guest].gf += s2;
    teams[m.guest].ga += s1;
    if (s1 > s2) {
      teams[m.home].w++;
      teams[m.home].pts += 3;
      teams[m.guest].l++;
    } else if (s2 > s1) {
      teams[m.guest].w++;
      teams[m.guest].pts += 3;
      teams[m.home].l++;
    } else {
      teams[m.home].d++;
      teams[m.home].pts++;
      teams[m.guest].d++;
      teams[m.guest].pts++;
    }
  });
  return Object.values(teams).sort(
    (a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf,
  );
};

const renderStandings = () => {
  const c = document.getElementById("standings-container");
  c.innerHTML = "";
  for (const key of Object.keys(listOfTeams)) {
    const standings = calcStandings(key);
    const card = document.createElement("div");
    card.className = "group-card";
    card.innerHTML = `
    <div class="group-header">⚽ ${listOfTeams[key].name}</div>
      <table class="standings-table">
        <thead><tr><th>#</th><th>team</th><th>game</th><th>W</th><th>d</th><th>l</th><th>GD</th><th>Pts</th></tr></thead>
        <tbody>${standings
          .map(
            (t, i) => `
          <tr>
            <td><span class="rank-badge ${i === 0 ? "rank-1" : i === 1 ? "rank-2" : "rank-other"}">${i + 1}</span></td>
            <td>${t.name}</td><td>${t.mp}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td>
            <td>${t.gf - t.ga > 0 ? "+" : ""}${t.gf - t.ga}</td>
            <td class="pts-cell">${t.pts}</td>
          </tr>`,
          )
          .join("")}
        </tbody>
      </table>`;
    c.appendChild(card);
  }
};

const renderMatches = () => {
  const c = document.getElementById("group-matches-container");
  c.innerHTML = "";
  const byRound = { 1: [], 2: [], 3: [] };
  for (const [key, g] of Object.entries(state.groups)) {
    g.matches.forEach((m, mi) => {
      byRound[m.round].push({ ...m, groupKey: key, matchIdx: mi });
    });
  }
  for (const roundNum of [1, 2, 3]) {
    const header = document.createElement("div");
    header.style.cssText =
      "margin: 24px 0 12px; display:flex; align-items:center; gap:12px;";
    header.innerHTML = `
      <div style="font-family:'Bebas Neue',sans-serif;font-size:1.4rem;letter-spacing:3px;color:var(--gold2);">
        Round ${roundNum}
      </div>
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:0.78rem;letter-spacing:2px;text-transform:uppercase;
        color:var(--muted);background:rgba(255,255,255,0.04);border-radius:4px;padding:3px 10px;border:1px solid var(--border);">
        ${roundDateLabel[roundNum]}
      </div>`;
    c.appendChild(header);

    byRound[roundNum].forEach((m) => {
      const card = document.createElement("div");
      card.className = "match-card" + (state.groupLocked ? "locked" : "");
      const dateTag = `<span class="match-date-tag">📅 ${m.date}</span>`;
      if (state.groupLocked) {
        card.innerHTML = `
          <span class="match-group-tag">${listOfTeams[m.groupKey].name}</span>
          ${dateTag}
          <span class="team-name">${m.home}</span>
          <span class="score-display">${m.score1} – ${m.score2}</span>
          <span class="team-name right">${m.guest}</span>`;
      } else {
        card.innerHTML = `
          <span class="match-group-tag">${listOfTeams[m.groupKey].name}</span>
          ${dateTag}
          <span class="team-name">${m.home}</span>
          <div class="score-inputs">
            <input class="score-input" type="number" min="0" max="99" value="${m.score1}"
              data-group="${m.groupKey}" data-match="${m.matchIdx}" data-side="1" placeholder="0">
            <span class="score-sep">–</span>
            <input class="score-input" type="number" min="0" max="99" value="${m.score2}"
              data-group="${m.groupKey}" data-match="${m.matchIdx}" data-side="2" placeholder="0">
          </div>
          <span class="team-name right">${m.guest}</span>`;
      }
      c.appendChild(card);
    });
  }
  if (!state.groupLocked) {
    c.querySelectorAll(".score-input").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const { group, match, side } = e.target.dataset;
        const val =
          e.target.value === ""
            ? ""
            : Math.max(0, parseInt(e.target.value) || 0).toString();
        e.target.value = val;
        state.groups[group].matches[match]["score" + side] = val;
        saveLocal();
        renderStandings();
      });
    });
  }
};

const finishGroupStage = () => {
  for (const g of Object.values(state.groups)) {
    for (const m of g.matches) {
      if (m.score1 === "" || m.score2 === "") {
        showToast("please enter the results of all matches first", "error");
        return;
      }
    }
  }
  const ranked = {};
  for (const key of Object.keys(listOfTeams)) {
    ranked[key] = calcStandings(key);
  }
  const r16 = [
    {
      home: ranked.A[0].name,
      guest: ranked.E[1].name,
      score1: "",
      score2: "",
      date: knockoutDates.round16[0],
    },
    {
      home: ranked.C[0].name,
      guest: ranked.G[1].name,
      score1: "",
      score2: "",
      date: knockoutDates.round16[1],
    },
    {
      home: ranked.B[0].name,
      guest: ranked.F[1].name,
      score1: "",
      score2: "",
      date: knockoutDates.round16[2],
    },
    {
      home: ranked.H[0].name,
      guest: ranked.D[1].name,
      score1: "",
      score2: "",
      date: knockoutDates.round16[3],
    },
    {
      home: ranked.D[0].name,
      guest: ranked.A[1].name,
      score1: "",
      score2: "",
      date: knockoutDates.round16[4],
    },
    {
      home: ranked.G[0].name,
      guest: ranked.B[1].name,
      score1: "",
      score2: "",
      date: knockoutDates.round16[5],
    },
    {
      home: ranked.E[0].name,
      guest: ranked.C[1].name,
      score1: "",
      score2: "",
      date: knockoutDates.round16[6],
    },
    {
      home: ranked.F[0].name,
      guest: ranked.H[1].name,
      score1: "",
      score2: "",
      date: knockoutDates.round16[7],
    },
  ];
  state.groupLocked = true;
  state.currentPhase = "round16";
  state.knockout.round16 = r16;
  saveLocal();
  renderAll();
  showView("knockout");
  showToast(
    "The group stage has been closed! The round of 16 schedule has been generated.",
    "success✅",
  );
  return;
};

const renderKnockout = () => {
  const c = document.getElementById("knockout-container");
  c.innerHTML = "";
  for (const round of roundNames) {
    const matches = state.knockout[round];
    if (!matches || matches.length === 0) continue;

    const section = document.createElement("div");
    section.className = "bracket-round";

    const locked = state.knockoutLocked[round];
    section.innerHTML = `
      <div class="round-title">
        ${roundLabels[round]}
        ${locked ? '<span class="round-locked-badge">✓ Locked</span>' : ""}
        <span style="font-family:'Barlow Condensed',sans-serif;font-size:0.78rem;letter-spacing:2px;
          color:var(--muted);background:rgba(255,255,255,0.04);border-radius:4px;padding:3px 10px;
          border:1px solid var(--border);font-weight:400;">
          📅 ${roundDateRange[round]}
        </span>
      </div>
      <div class="bracket-matches" id="bracket-${round}"></div>`;
    c.appendChild(section);

    const grid = section.querySelector(`#bracket-${round}`);
    matches.forEach((m, mi) => {
      const card = document.createElement("div");
      card.className = "match-card" + (locked ? "locked" : "");
      if (locked || (m.score1 !== "" && m.score2 !== "")) {
        const s1 = parseInt(m.score1),
          s2 = parseInt(m.score2);
        const winner = s1 > s2 ? m.home : m.guest;
        card.innerHTML = `
          <span class="match-group-tag">${roundLabels[round]}</span>
          ${m.date ? `<span class="match-date-tag">📅 ${m.date}</span>` : ""}
          <span class="team-name" style="${winner === m.home ? "color:var(--gold)" : ""}">${m.home || "?"}</span>
          <span class="score-display">${m.score1} – ${m.score2}</span>
          <span class="team-name right" style="${winner === m.guest ? "color:var(--gold)" : ""}">${m.guest || "?"}</span>`;
      } else {
        card.innerHTML = `
          <span class="match-group-tag">${roundLabels[round]}</span>
          ${m.date ? `<span class="match-date-tag">📅 ${m.date}</span>` : ""}
          <span class="team-name">${m.home || "?"}</span>
          <div class="score-inputs">
            <input class="score-input" type="number" min="0" max="99" value="${m.score1}"
              data-round="${round}" data-match="${mi}" data-side="1" placeholder="0">
            <span class="score-sep">–</span>
            <input class="score-input" type="number" min="0" max="99" value="${m.score2}"
              data-round="${round}" data-match="${mi}" data-side="2" placeholder="0">
          </div>
          <span class="team-name right">${m.guest || "?"}</span>`;
      }
      grid.appendChild(card);
    });
  }
  c.querySelectorAll(".score-input").forEach((inp) => {
    inp.addEventListener("change", (e) => {
      const { round, match, side } = e.target.dataset;
      let val =
        e.target.value === ""
          ? ""
          : Math.max(0, parseInt(e.target.value) || 0).toString();
      const m = state.knockout[round][match];
      e.target.value = val;
      m["score" + side] = val;
      saveLocal();

      const otherside = side === "1" ? "score2" : "score1";
      if (m.score1 !== "" && m.score2 !== "") {
        if (parseInt(m.score1) === parseInt(m.score2)) {
          showToast(
            "No draws in the knockout stages! please enter a correct result.",
            "error",
          );
          m["score" + side] = "";
          e.target.value = "";
          saveLocal();
          return;
        }
        checkAndAdvanceRound(round);
      }
      renderKnockout();
    });
  });
};

const getWinner = (m) => {
  if (m.score1 === "" || m.score2 === "") return null;
  return parseInt(m.score1) > parseInt(m.score2) ? m.home : m.guest;
};

const checkAndAdvanceRound = (round) => {
  const matches = state.knockout[round];
  if (matches.some((m) => m.score1 === "" || m.score2 === "")) return;

  state.knockoutLocked[round] = true;
  const winners = matches.map((m) => getWinner(m));
  if (round === "round16") {
    state.knockout.quarters = [];
    for (let i = 0; i < winners.length; i += 2) {
      state.knockout.quarters.push({
        home: winners[i],
        guest: winners[i + 1],
        score1: "",
        score2: "",
        date: knockoutDates.quarters[i / 2],
      });
    }
    state.currentPhase = "quarters";
  } else if (round === "quarters") {
    state.knockout.semifinal = [];
    for (let i = 0; i < winners.length; i += 2) {
      state.knockout.semifinal.push({
        home: winners[i],
        guest: winners[i + 1] || winners[i],
        score1: "",
        score2: "",
        date: knockoutDates.semifinal[i / 2],
      });
    }
    state.currentPhase = "semifinal";
  } else if (round === "semifinal") {
    state.knockout.final = [
      {
        home: winners[0],
        guest: winners[1],
        score1: "",
        score2: "",
        date: knockoutDates.final[0],
      },
    ];
    state.currentPhase = "final";
  } else if (round === "final") {
    state.champion = winners[0];
    state.currentPhase = "champion";
    saveLocal();
    renderAll();
    setTimeout(() => {
      showView("champion");
    }, 500);
    return;
  }
  saveLocal();
  renderKnockout();
  updateTabs();
};

const renderChampion = () => {
  if (state.champion) {
    document.getElementById("champion-name").textContent = state.champion;
  }
};

const showView = (id) => {
  document
    .querySelectorAll(".view")
    .forEach((v) => v.classList.remove("active"));
  document.getElementById("view-" + id).classList.add("active");
  document
    .querySelectorAll(".tab-btn")
    .forEach((b) => b.classList.remove("active"));
  const tab = document.getElementById("tab-" + id);
  if (tab) tab.classList.add("active");
};

const updateTabs = () => {
  const ko = document.getElementById("tab-knockout");
  const ch = document.getElementById("tab-champion");
  ko.disabled = !state.groupLocked;
  ch.disabled = !state.champion;

  const labels = {
    groups: "Group stage",
    round16: "Round of 16",
    quarters: "Quarter-finals",
    semis: "Semi-final",
    final: "Final",
    champion: "Champion!",
  };
  document.getElementById("phase-label").textContent =
    labels[state.currentPhase] || state.currentPhase;
};

const renderAll = () => {
  renderStandings();
  renderMatches();
  renderKnockout();
  renderChampion();
  updateTabs();
};
const resetTournament = () => {
  if (!confirm("Reinitialize the entire championship? All data will be lost."))
    return;
  localStorage.removeItem("world cap 2026");
  location.reload();
};

let toastTimer;
const showToast = (msg, type = "") => {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = type ? `show ${type}` : "show";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.className = "";
  }, 3000);
};

load();
renderAll();
if (state.currentPhase === "champion") {
  showView("champion");
} else if (state.groupLocked) {
  showView("knockout");
}
