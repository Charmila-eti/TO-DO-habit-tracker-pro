let habits = JSON.parse(localStorage.getItem("habits")) || [];
let coins = Number(localStorage.getItem("coins")) || 0;
let water = Number(localStorage.getItem("water")) || 0;
let theme = localStorage.getItem("theme") || "dark";
let editMode = false;

document.body.className = theme === "light"? "light-mode" : "";
document.getElementById("coins").innerText = coins;
document.getElementById("waterCount").innerText = water;

const quotes = [
  "Small progress is still progress 🌸",
  "Stay consistent ✨",
  "You are doing amazing 💖",
  "Every day matters 🌈"
];
document.getElementById("quote").innerText = quotes[Math.floor(Math.random() * quotes.length)];

displayHabits();
updateLevel();
showJournalHistory();

function toggleTheme() {
  document.body.classList.toggle("light-mode");
  const newTheme = document.body.classList.contains("light-mode")? "light" : "dark";
  localStorage.setItem("theme", newTheme);
}

function addHabit() {
  const habitInput = document.getElementById("habitInput");
  const text = habitInput.value.trim();

  if (!text) {
    alert("Enter Habit");
    return;
  }

  habits.push({
    id: Date.now(),
    text,
    category: document.getElementById("category").value,
    date: document.getElementById("habitDate").value,
    completed: false,
    streak: 0,
    lastCompleted: null
  });

  saveData();
  displayHabits();
  habitInput.value = "";
  document.getElementById("habitDate").value = "";
}

function displayHabits() {
  const list = document.getElementById("habitList");
  const searchVal = document.getElementById("searchHabit").value.toLowerCase();
  list.innerHTML = "";

  habits
.filter(h => h.text.toLowerCase().includes(searchVal))
.forEach((h) => {
      const div = document.createElement("div");
      div.className = "habit-card";

      div.innerHTML = `
        <h3 class="${h.completed? 'completed' : ''}">${h.text}</h3>
        <p>📁 ${h.category}</p>
        <p>📅 ${h.date || 'Daily'}</p>
        <p>🔥 Streak: ${h.streak}</p>
        <button onclick="toggleComplete(${h.id})">${h.completed? 'Undo' : 'Complete'}</button>
        <button onclick="deleteHabit(${h.id})">Delete</button>
      `;
      list.appendChild(div);
    });

  document.getElementById("totalHabits").innerText = habits.length;
  updateProgress();
}

function toggleComplete(id) {
  const habit = habits.find(h => h.id === id);
  if (!habit) return;

  const today = new Date().toDateString();

  if (!habit.completed) {
    if (habit.lastCompleted!== today) {
      habit.streak++;
      habit.lastCompleted = today;
      coins++;
      document.getElementById("coins").innerText = coins;
    }
    habit.completed = true;
  } else {
    if (habit.lastCompleted === today) {
      habit.streak = Math.max(0, habit.streak - 1);
      coins = Math.max(0, coins - 1);
      document.getElementById("coins").innerText = coins;
    }
    habit.completed = false;
    habit.lastCompleted = null;
  }

  saveData();
  displayHabits();
  updateLevel();
}

function deleteHabit(id) {
  if (!confirm('Delete this habit?')) return;
  habits = habits.filter(h => h.id!== id);
  saveData();
  displayHabits();
}

function drinkWater() {
  water++;
  document.getElementById("waterCount").innerText = water;
  saveData();
}

function removeWater() {
  if (water > 0) {
    water--;
    document.getElementById("waterCount").innerText = water;
    saveData();
  } else {
    alert("Water count 0 undi bro!");
  }
}

function updateProgress() {
  const total = habits.length;
  const done = habits.filter(h => h.completed).length;
  const percent = total? (done / total) * 100 : 0;
  document.getElementById("progressBar").value = percent;
  document.getElementById("progressText").innerText = Math.round(percent) + "%";
}

function updateLevel() {
  document.getElementById("level").innerText = Math.floor(coins / 10) + 1;
}

function saveData() {
  localStorage.setItem("habits", JSON.stringify(habits));
  localStorage.setItem("coins", coins);
  localStorage.setItem("water", water);
}

function searchHabit() {
  displayHabits();
}

function saveJournal() {
  const task = document.getElementById("journalTask").value.trim();
  const purpose = document.getElementById("journalPurpose").value.trim();
  const goal = document.getElementById("journalGoal").value.trim();
  const text = document.getElementById("journalText").value.trim();
  const mood = document.getElementById("mood").value;
  const journalId = document.getElementById("journalId").value;

  if (!text) {
    alert("Journal text type chey bro! 🌸");
    return;
  }

  let journals = JSON.parse(localStorage.getItem("journals")) || [];

  if (editMode && journalId) {
    const index = journals.findIndex(j => j.id == journalId);
    if (index!== -1) {
      journals[index] = {
       ...journals[index],
        task: task || "Not specified",
        purpose: purpose || "Not specified",
        goal: goal || "Not specified",
        text: text,
        mood: mood || "No mood",
        water: water
      };
      alert("Journal Updated 💖");
    }
    cancelEdit();
  } else {
    journals.push({
      id: Date.now(),
      date: new Date().toLocaleDateString('en-IN'),
      time: new Date().toLocaleTimeString('en-IN', {hour: '2-digit', minute:'2-digit'}),
      task: task || "Not specified",
      purpose: purpose || "Not specified",
      goal: goal || "Not specified",
      text: text,
      mood: mood || "No mood",
      water: water
    });
    alert("Journal Saved 💖");
  }

  localStorage.setItem("journals", JSON.stringify(journals));
  clearJournalForm();
  showJournalHistory();
}

function editJournal(id) {
  let journals = JSON.parse(localStorage.getItem("journals")) || [];
  const journal = journals.find(j => j.id == id);

  if (!journal) return;

  document.getElementById("journalId").value = journal.id;
  document.getElementById("journalTask").value = journal.task === "Not specified"? "" : journal.task;
  document.getElementById("journalPurpose").value = journal.purpose === "Not specified"? "" : journal.purpose;
  document.getElementById("journalGoal").value = journal.goal === "Not specified"? "" : journal.goal;
  document.getElementById("journalText").value = journal.text;
  document.getElementById("mood").value = journal.mood === "No mood"? "" : journal.mood;

  editMode = true;
  document.getElementById("saveJournalBtn").innerText = "Update Journal";
  document.getElementById("cancelBtn").style.display = "inline-block";
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelEdit() {
  editMode = false;
  document.getElementById("journalId").value = "";
  document.getElementById("saveJournalBtn").innerText = "Save Journal";
  document.getElementById("cancelBtn").style.display = "none";
  clearJournalForm();
}

function clearJournalForm() {
  document.getElementById("journalTask").value = "";
  document.getElementById("journalPurpose").value = "";
  document.getElementById("journalGoal").value = "";
  document.getElementById("journalText").value = "";
  document.getElementById("mood").value = "";
}

function deleteJournal(id) {
  if (!confirm('Delete this journal entry?')) return;
  let journals = JSON.parse(localStorage.getItem("journals")) || [];
  journals = journals.filter(j => j.id!= id);
  localStorage.setItem("journals", JSON.stringify(journals));
  showJournalHistory();
  alert('Journal deleted! ✨');
}

function showJournalHistory() {
  let journals = JSON.parse(localStorage.getItem("journals")) || [];
  const historyDiv = document.getElementById("journalHistory");

  if (journals.length === 0) {
    historyDiv.innerHTML = "<p style='opacity: 0.7;'>No journal entries yet 🌸 Start writing!</p>";
    return;
  }

  historyDiv.innerHTML = journals.reverse().map(j => `
    <div class="journal-entry">
      <p><strong>📅 ${j.date} - ${j.time}</strong></p>
      <p><strong>✅ Task:</strong> ${j.task}</p>
      <p><strong>🎯 Purpose:</strong> ${j.purpose}</p>
      <p><strong>🚀 Goal:</strong> ${j.goal}</p>
      <p><strong>📝 Journal:</strong> ${j.text}</p>
      <p><strong>💧 Water:</strong> ${j.water} glasses</p>
      <p><strong>😊 Mood:</strong> ${j.mood}</p>
      <button onclick="editJournal(${j.id})">Edit</button>
      <button onclick="deleteJournal(${j.id})">Delete</button>
    </div>
  `).join('');
}

function clearJournalHistory() {
  if (confirm('Journal history motham delete cheyala? 🤔')) {
    localStorage.removeItem("journals");
    showJournalHistory();
    alert('History cleared! ✨');
  }
}

function startVoice() {
  if (!('webkitSpeechRecognition' in window) &&!('SpeechRecognition' in window)) {
    alert('Voice not supported. Use Chrome browser.');
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.lang = 'en-US';
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    document.getElementById("voiceBtn").innerText = "🎤 Listening...";
  };

  recognition.onresult = (e) => {
    document.getElementById("habitInput").value = e.results[0][0].transcript;
    document.getElementById("voiceBtn").innerText = "🎤 Voice";
  };

  recognition.onerror = (e) => {
    alert('Voice error: ' + e.error + '. Try again.');
    document.getElementById("voiceBtn").innerText = "🎤 Voice";
  };

  recognition.onend = () => {
    document.getElementById("voiceBtn").innerText = "🎤 Voice";
  };

  recognition.start();
}