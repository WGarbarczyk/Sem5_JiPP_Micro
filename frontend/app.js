
const SUPABASE_URL = "https://jlddrcpkxvbajqltbigj.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_iIHwm82onS8a9pREtS3xQg_yoXszlv1";

const API_URL =
  SUPABASE_URL.replace(/\/+$/, "") +
  "/rest/v1/wyniki?select=id,wynik,created_at&order=wynik.desc,created_at.asc&limit=10";

const leaderboardEl = document.getElementById("leaderboard");
const statusEl = document.getElementById("status");
const refreshBtn = document.getElementById("refreshBtn");

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function showMessage(text, isError = false) {
  statusEl.textContent = text;
  statusEl.className = isError ? "status error" : "status";
}

function renderEmpty(text) {
  leaderboardEl.innerHTML = "";
  const tr = document.createElement("tr");
  const td = document.createElement("td");
  td.colSpan = 4;
  td.className = "empty";
  td.textContent = text;
  tr.appendChild(td);
  leaderboardEl.appendChild(tr);
}

function renderRows(rows) {
  leaderboardEl.innerHTML = "";

  if (!Array.isArray(rows) || rows.length === 0) {
    renderEmpty("Brak zapisanych wyników.");
    return;
  }

  rows.forEach((row, index) => {
    const tr = document.createElement("tr");
    if (index < 3) {
      tr.className = "top-" + (index + 1);
    }

    const rankTd = document.createElement("td");
    rankTd.textContent = String(index + 1);

    const idTd = document.createElement("td");
    idTd.textContent = row.id;

    const scoreTd = document.createElement("td");
    scoreTd.className = "score";
    scoreTd.textContent = String(row.wynik);

    const dateTd = document.createElement("td");
    dateTd.className = "date";
    dateTd.textContent = formatDate(row.created_at);

    tr.appendChild(rankTd);
    tr.appendChild(idTd);
    tr.appendChild(scoreTd);
    tr.appendChild(dateTd);
    leaderboardEl.appendChild(tr);
  });
}

async function loadLeaderboard() {
  refreshBtn.disabled = true;
  showMessage("Ładowanie wyników...");

  try {
    const res = await fetch(API_URL, {
      method: "GET",
      headers: {
        apikey: SUPABASE_KEY,
      },
    });

    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }

    const data = await res.json();
    renderRows(data);

    const now = new Date().toLocaleTimeString("pl-PL", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    showMessage("Zaktualizowano: " + now);
  } catch (err) {
    renderEmpty("Nie udało się pobrać rankingu.");
    showMessage("Błąd pobierania danych (" + err.message + ")", true);
  } finally {
    refreshBtn.disabled = false;
  }
}

refreshBtn.addEventListener("click", loadLeaderboard);
loadLeaderboard();
