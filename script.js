// ---------- Setup ----------
const MAX_NUMBER = 10;
const STORAGE_KEY = "lotteryWinners";

const nameInput = document.getElementById("name");
const numInput  = document.getElementById("num");
const message   = document.getElementById("msg");
const board     = document.getElementById("board");
const banner    = document.getElementById("banner");
const addBtn    = document.getElementById("addBtn");
const genBtn    = document.getElementById("genBtn");
const resetBtn  = document.getElementById("resetBtn");
const winnerBody = document.getElementById("winnerBody");
const clearBtn   = document.getElementById("clearBtn");

let players = {};      // number -> name, for example { 3: "Abel", 7: "Sara" }
let spinning = false;  // true while the winner animation runs
let winners = loadWinners();  // [{ name, number, date }]

// ---------- Storage ----------
function loadWinners() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveWinners() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(winners));
  } catch {
    showMessage("Could not save the winner list in this browser.");
  }
}

// ---------- Winner table ----------
function renderWinners() {
  winnerBody.innerHTML = "";
  clearBtn.disabled = winners.length === 0;

  if (winners.length === 0) {
    const cell = winnerBody.insertRow().insertCell();
    cell.colSpan = 4;
    cell.textContent = "No winners yet.";
    return;
  }

  winners.forEach((w, i) => {
    const row = winnerBody.insertRow();
    [i + 1, w.name, w.number, w.date].forEach((value) => {
      row.insertCell().textContent = value;    // textContent keeps names safe
    });
  });
}

function addWinner(name, number) {
  winners.push({ name, number, date: new Date().toLocaleString() });
  saveWinners();
  renderWinners();
}

function clearWinners() {
  if (spinning || !confirm("Clear the whole winner list?")) return;
  winners = [];
  saveWinners();
  renderWinners();
}

// ---------- Helpers ----------
function showMessage(text = "") {
  message.textContent = text;
}

function hideBanner() {
  banner.classList.remove("show");
}

// Draw the 10 tiles. winnerNum and spinNum highlight one tile each.
function render(winnerNum = 0, spinNum = 0) {
  board.innerHTML = "";

  for (let n = 1; n <= MAX_NUMBER; n++) {
    const tile = document.createElement("div");
    tile.className = "tile";
    if (players[n]) tile.classList.add("taken");
    if (n === winnerNum) tile.classList.add("winner");
    else if (n === spinNum) tile.classList.add("spin");

    const number = document.createElement("div");
    number.className = "n";
    number.textContent = n;
    tile.append(number);

    if (players[n]) {
      const who = document.createElement("div");
      who.className = "who";
      who.textContent = players[n];            // textContent keeps names safe
      tile.append(who);

      const remove = document.createElement("button");
      remove.className = "x";
      remove.textContent = "×";
      remove.title = "Remove player";
      remove.disabled = spinning;
      remove.addEventListener("click", () => removePlayer(n));
      tile.append(remove);
    }

    board.append(tile);
  }
}

function update() {
  render();
  genBtn.disabled = spinning || Object.keys(players).length === 0;
}

// ---------- Actions ----------
function addPlayer() {
  if (spinning) return;

  const name = nameInput.value.trim();
  const number = Number(numInput.value);

  if (!name) return showMessage("Please enter a name.");
  if (!Number.isInteger(number) || number < 1 || number > MAX_NUMBER) {
    return showMessage("Please choose a number from 1 to 10.");
  }
  if (players[number]) {
    return showMessage(`Number ${number} is already taken by ${players[number]}.`);
  }

  // One number per person
  for (const taken in players) {
    if (players[taken].toLowerCase() === name.toLowerCase()) {
      return showMessage(`${name} already has number ${taken}.`);
    }
  }

  players[number] = name;
  nameInput.value = "";
  numInput.value = "";
  showMessage();
  hideBanner();
  update();
  nameInput.focus();
}

function removePlayer(number) {
  delete players[number];
  hideBanner();
  update();
}

function generate() {
  const takenNumbers = Object.keys(players).map(Number);
  if (spinning || takenNumbers.length === 0) return;

  spinning = true;
  hideBanner();
  genBtn.disabled = addBtn.disabled = resetBtn.disabled = true;

  const winner = takenNumbers[Math.floor(Math.random() * takenNumbers.length)];
  const totalSteps = 24 + Math.floor(Math.random() * 8);
  let step = 0;
  let delay = 70;

  function tick() {
    step++;

    if (step >= totalSteps) {                  // stop on the winner
      spinning = false;
      render(winner);
      banner.textContent = `Winner: ${players[winner]} with number ${winner}`;
      banner.classList.add("show");
      genBtn.disabled = addBtn.disabled = resetBtn.disabled = false;
      addWinner(players[winner], winner);
      return;
    }

    const flash = takenNumbers[Math.floor(Math.random() * takenNumbers.length)];
    render(0, flash);                          // flash a random tile
    delay += 9;                                // slow down each step
    setTimeout(tick, delay);
  }

  tick();
}

function reset() {
  if (spinning) return;
  players = {};
  nameInput.value = "";
  numInput.value = "";
  showMessage();
  hideBanner();
  update();
}

// ---------- Events ----------
addBtn.addEventListener("click", addPlayer);
genBtn.addEventListener("click", generate);
resetBtn.addEventListener("click", reset);
clearBtn.addEventListener("click", clearWinners);

[nameInput, numInput].forEach((input) => {
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addPlayer();
  });
});

update();
renderWinners();