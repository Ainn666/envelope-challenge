let envelopes = [];

// DOM Elements
const grid = document.getElementById("grid");
const totalEl = document.getElementById("total");
const doneEl = document.getElementById("done");
const totalEnvelopesEl = document.getElementById("totalEnvelopes");
const remainingEl = document.getElementById("remaining");
const progressBar = document.getElementById("progressBar");
const countInput = document.getElementById("count");
const maxAmountInput = document.getElementById("maxAmount");
const randomBtn = document.getElementById("randomBtn");

function start(isNewChallenge = false) {
  const count = parseInt(countInput.value) || 50;
  const maxAmount = parseInt(maxAmountInput.value) || 50;

  // Pull existing saved state
  let savedEnvelopes = JSON.parse(localStorage.getItem("envelopes"));
  let savedCount = parseInt(localStorage.getItem("envelopeCount"));
  let savedMax = parseInt(localStorage.getItem("envelopeMax"));

  // Create new configuration if forced, or configuration matching local storage doesn't exist
  if (isNewChallenge || !savedEnvelopes || savedCount !== count || savedMax !== maxAmount) {
    envelopes = generateEnvelopes(count, maxAmount);
    localStorage.setItem("envelopeCount", count);
    localStorage.setItem("envelopeMax", maxAmount);
    save();
  } else {
    envelopes = savedEnvelopes;
    countInput.value = savedCount;
    maxAmountInput.value = savedMax;
  }

  render();
}

// Logic algorithm to distribute total amounts cleanly matching max cap bounds
function generateEnvelopes(count, maxAmount) {
  // Option 1: Linear distribution scaled to max value
  // Option 2: Pure random amounts per envelope capped at max value
  // We'll use a neat incremental step model so no two match unless mathematically necessary
  return Array.from({ length: count }, (_, i) => {
    let val;
    if (count === 1) {
      val = maxAmount;
    } else {
      // Linearly scale envelope values down from maxAmount to minimum 1
      val = Math.round(1 + ((maxAmount - 1) * i) / (count - 1));
    }
    return {
      id: i + 1,
      value: val,
      done: false
    };
  });
}

function render() {
  grid.innerHTML = "";
  
  let totalSaved = 0;
  let doneCount = 0;
  let remainingBalance = 0;

  envelopes.forEach(env => {
    const box = document.createElement("div");
    box.classList.add("envelope");
    box.id = `env-${env.id}`;
    box.innerText = `RM${env.value}`;

    if (env.done) {
      box.classList.add("done");
      totalSaved += env.value;
      doneCount++;
    } else {
      remainingBalance += env.value;
      
      // Only attach click event if it's not checked yet
      box.addEventListener("click", () => {
        toggleEnvelope(env.id);
      });
    }

    grid.appendChild(box);
  });

  // Calculate global stats
  doneEl.innerText = doneCount;
  totalEnvelopesEl.innerText = envelopes.length;
  totalEl.innerText = totalSaved.toLocaleString();
  remainingEl.innerText = remainingBalance.toLocaleString();

  // Progress Bar rendering calculation
  const progressPct = envelopes.length ? (doneCount / envelopes.length) * 100 : 0;
  progressBar.style.width = `${progressPct}%`;

  // Disable random button if all envelopes are claimed
  randomBtn.disabled = doneCount === envelopes.length;
}

function toggleEnvelope(id) {
  const target = envelopes.find(e => e.id === id);
  if (target && !target.done) {
    target.done = true;
    save();
    render();
  }
}

// 🎲 Feature: Random picker machine logic
function pickRandom() {
  const activeEnvelopes = envelopes.filter(e => !e.done);
  if (activeEnvelopes.length === 0) return;

  randomBtn.disabled = true; // Block spam clicks

  let index = 0;
  const cycles = 15; // Animation roll count
  
  // Fancy shuffling interface loop animation trigger
  const interval = setInterval(() => {
    // Remove previous visual highlight
    document.querySelectorAll('.envelope.highlight').forEach(el => el.classList.remove('highlight'));
    
    // Pick temporary target highlight
    const pseudoTarget = activeEnvelopes[Math.floor(Math.random() * activeEnvelopes.length)];
    const element = document.getElementById(`env-${pseudoTarget.id}`);
    if (element) element.classList.add('highlight');

    index++;
    if (index >= cycles) {
      clearInterval(interval);
      
      // Select ultimate final randomized envelope choice
      const finalPick = activeEnvelopes[Math.floor(Math.random() * activeEnvelopes.length)];
      
      // Highlight final option explicitly then clear
      document.querySelectorAll('.envelope.highlight').forEach(el => el.classList.remove('highlight'));
      
      setTimeout(() => {
        toggleEnvelope(finalPick.id);
        randomBtn.disabled = false;
      }, 200);
    }
  }, 80);
}

function save() {
  localStorage.setItem("envelopes", JSON.stringify(envelopes));
}

function resetAll() {
  if (confirm("Are you sure you want to completely clear out your dashboard progress?")) {
    localStorage.removeItem("envelopes");
    localStorage.removeItem("envelopeCount");
    localStorage.removeItem("envelopeMax");
    start(true);
  }
}

// System initiation execution launch
start();