let habits = JSON.parse(localStorage.getItem("habits")) || [];
let user = JSON.parse(localStorage.getItem("user")) || { 
  xp: 0, 
  level: 1, 
  streak: 0, 
  name: "User", 
  email: "", 
  location: "",
  avatar: "👤"
};
let currentScreen = 'home';

const quotes = [
  "Artificial intelligence is the new electricity. – Andrew Ng",
  "The best way to predict the future is to create it. – Peter Drucker",
  "AI will be the most important technology of the 21st century. – Sundar Pichai",
  "The future belongs to those who believe in the beauty of their dreams. – Eleanor Roosevelt",
  "Believe you can and you're halfway there. – Theodore Roosevelt",
  "You miss 100% of the shots you don't take. – Wayne Gretzky",
  "The only way to do great work is to love what you do. – Steve Jobs",
  "Artificial intelligence will reach human levels by around 2029. Follow that out further to, say, 2045, we will have multiplied the intelligence, the human biological machine intelligence of our civilization a billion-fold. – Ray Kurzweil"
];

function save() {
  localStorage.setItem("habits", JSON.stringify(habits));
  localStorage.setItem("user", JSON.stringify(user));
}

function getToday() {
  return new Date().toISOString().split('T')[0];
}

function displayQuote() {
  const quoteElement = document.getElementById("quote");
  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
  quoteElement.textContent = randomQuote;
}

function updateUserInfo() {
  document.getElementById("level").textContent = `Level ${user.level}`;
  const xpForNextLevel = user.level * 100;
  const xpFill = (user.xp % 100) / 100 * 100;
  document.getElementById("xp-fill").style.width = `${xpFill}%`;
  document.getElementById("xp-text").textContent = `${user.xp % 100}/${100} XP`;
  
  // Update header with user name
  const header = document.querySelector('header h1');
  header.textContent = `${user.name}'s Habits`;
}

function updateStreak() {
  // Simple streak calculation - consecutive days with at least one habit completed
  document.getElementById("streak-count").textContent = `${user.streak} days`;
}

function renderHabits() {
  const container = document.getElementById("habits-container");
  container.innerHTML = "";

  const today = getToday();
  habits.forEach((habit, index) => {
    const habitDiv = document.createElement("div");
    habitDiv.className = `habit-item ${habit.completed[today] ? 'completed' : ''}`;

    habitDiv.innerHTML = `
      <span class="habit-icon">${habit.icon}</span>
      <span class="habit-name">${habit.name}</span>
      <div class="checkbox-wrapper">
        <input type="checkbox" class="checkbox" ${habit.completed[today] ? 'checked' : ''} onchange="toggleHabit(${index})">
      </div>
    `;

    container.appendChild(habitDiv);
  });
}

function toggleHabit(index) {
  const today = getToday();
  const habit = habits[index];
  const wasCompleted = habit.completed[today];

  if (!wasCompleted) {
    habit.completed[today] = true;
    user.xp += habit.xp || 10;
    checkLevelUp();
  } else {
    habit.completed[today] = false;
    user.xp -= habit.xp || 10;
    if (user.xp < 0) user.xp = 0;
  }

  updateStreak();
  updateUserInfo();
  save();
  renderHabits();
}

function checkLevelUp() {
  const newLevel = Math.floor(user.xp / 100) + 1;
  if (newLevel > user.level) {
    user.level = newLevel;
    alert(`Congratulations! You reached Level ${user.level}!`);
  }
}

function addHabit(event) {
  event.preventDefault();
  const name = document.getElementById("habit-name").value.trim();
  const icon = document.querySelector(".icon.selected")?.dataset.icon || "📝";
  const frequency = document.querySelector('input[name="frequency"]:checked').value;

  if (name) {
    habits.push({
      id: Date.now(),
      name,
      icon,
      frequency,
      completed: {},
      xp: 10
    });
    document.getElementById("add-habit-form").reset();
    document.querySelectorAll(".icon").forEach(el => el.classList.remove("selected"));
    save();
    renderHabits();
    switchScreen('home');
  }
}

function renderStats() {
  // Weekly chart
  const chart = document.querySelector(".chart");
  chart.innerHTML = "";
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    last7Days.push(date.toISOString().split('T')[0]);
  }

  last7Days.forEach(date => {
    const completed = habits.filter(h => h.completed[date]).length;
    const bar = document.createElement("div");
    bar.className = "chart-bar";
    bar.style.height = `${(completed / habits.length) * 100}%`;
    if (completed > 0) bar.classList.add("filled");

    const label = document.createElement("div");
    label.className = "bar-label";
    label.textContent = new Date(date).toLocaleDateString('en', { weekday: 'short' });

    bar.appendChild(label);
    chart.appendChild(bar);
  });

  // Summary stats
  const summary = document.querySelector(".summary-stats");
  const totalHabits = habits.length;
  const totalCompletions = habits.reduce((sum, h) => sum + Object.keys(h.completed).filter(d => h.completed[d]).length, 0);
  const avgCompletion = totalHabits > 0 ? (totalCompletions / (totalHabits * 7)) * 100 : 0;

  summary.innerHTML = `
    <div class="stat-item">
      <div class="stat-value">${totalHabits}</div>
      <div class="stat-label">Total Habits</div>
    </div>
    <div class="stat-item">
      <div class="stat-value">${user.level}</div>
      <div class="stat-label">Current Level</div>
    </div>
    <div class="stat-item">
      <div class="stat-value">${user.streak}</div>
      <div class="stat-label">Day Streak</div>
    </div>
    <div class="stat-item">
      <div class="stat-value">${avgCompletion.toFixed(1)}%</div>
      <div class="stat-label">Avg Completion</div>
    </div>
  `;
}

function loadProfile() {
  document.getElementById('profile-name').value = user.name || '';
  document.getElementById('profile-email').value = user.email || '';
  document.getElementById('profile-location').value = user.location || '';
  document.getElementById('profile-avatar').textContent = user.avatar || '👤';
}

function saveProfile() {
  user.name = document.getElementById('profile-name').value.trim() || 'User';
  user.email = document.getElementById('profile-email').value.trim();
  user.location = document.getElementById('profile-location').value.trim();
  save();
  updateUserInfo();
  alert('Profile saved successfully!');
}

function resetProfile() {
  if (confirm('Are you sure you want to reset your profile?')) {
    user.name = 'User';
    user.email = '';
    user.location = '';
    user.avatar = '👤';
    save();
    loadProfile();
    updateUserInfo();
  }
}

function switchScreen(screen) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(screen).classList.add('active');
  document.querySelector(`[data-screen="${screen}"]`)?.classList.add('active');
  currentScreen = screen;

  // Move nav indicator
  const screens = ['home', 'add', 'stats', 'profile'];
  const index = screens.indexOf(screen);
  const indicator = document.getElementById('nav-indicator');
  indicator.style.transform = `translateX(${index * 100}%)`;

  if (screen === 'stats') {
    renderStats();
  } else if (screen === 'profile') {
    loadProfile();
  }
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
  displayQuote();
  updateUserInfo();
  updateStreak();
  renderHabits();

  document.getElementById("add-habit-form").addEventListener("submit", addHabit);

  document.querySelectorAll(".icon").forEach(icon => {
    icon.addEventListener("click", () => {
      document.querySelectorAll(".icon").forEach(i => i.classList.remove("selected"));
      icon.classList.add("selected");
    });
  });

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => switchScreen(btn.dataset.screen));
  });

  // Add touch gesture support
  let startX, startY;
  document.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  });

  document.addEventListener('touchend', (e) => {
    if (!startX || !startY) return;

    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const diffX = startX - endX;
    const diffY = startY - endY;

    // Only consider horizontal swipes
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
      const screens = ['home', 'add', 'stats', 'profile'];
      const currentIndex = screens.indexOf(currentScreen);
      let newIndex;

      if (diffX > 0) {
        // Swipe left - next screen
        newIndex = (currentIndex + 1) % screens.length;
      } else {
        // Swipe right - previous screen
        newIndex = (currentIndex - 1 + screens.length) % screens.length;
      }

      switchScreen(screens[newIndex]);
    }

    startX = startY = null;
  });
});