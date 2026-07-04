// ---------------- Global ----------------
let userId = localStorage.getItem('userId');

// ---------------- Redirect logged-in users from login/register ----------------
if (userId && (window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html'))) {
    window.location.href = 'home.html';
}

// ---------------- Register ----------------
document.getElementById('registerForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target).entries());
    if(localStorage.getItem('user_' + formData.email)) {
        document.getElementById('msg').innerText = 'User already exists';
        return;
    }
    localStorage.setItem('user_' + formData.email, JSON.stringify(formData));
    document.getElementById('msg').innerText = 'User registered';
    setTimeout(() => window.location.href = 'login.html', 1000);
});

// ---------------- Login ----------------
document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target).entries());
    const stored = localStorage.getItem('user_' + formData.email);
    if (stored) {
        const user = JSON.parse(stored);
        if (user.password === formData.password) {
            userId = formData.email;
            localStorage.setItem('userId', userId);
            if (!localStorage.getItem('weight_' + userId)) {
                localStorage.setItem('weight_' + userId, ''); // new user
            }
            window.location.href = 'home.html';
        } else document.getElementById('msg').innerText = 'Wrong password';
    } else document.getElementById('msg').innerText = 'User not found';
});

// ---------------- Home Page ----------------
window.onload = () => {
    if (!userId && window.location.pathname.includes('home.html')) {
        return window.location.href = 'login.html';
    }

    if (window.location.pathname.includes('home.html')) {
        const storedWeight = parseInt(localStorage.getItem('weight_' + userId));
        const weightInput = document.getElementById('weight');
        const setWeightBtn = document.getElementById('setWeightBtn');
        const updateWeightBtn = document.getElementById('updateWeightBtn');

        if (storedWeight) {
            weightInput.value = storedWeight;
            weightInput.readOnly = true;
            setWeightBtn.style.display = 'none';
            calculateWater(storedWeight);
        } else {
            weightInput.value = '';
            weightInput.readOnly = false;
            updateWeightBtn.style.display = 'none';
            document.getElementById('recommendation').innerText = 'Enter your weight to see water recommendation';
        }

        loadEntries();
    }
};

// ---------------- Set Weight (New User) ----------------
document.getElementById('setWeightBtn')?.addEventListener('click', () => {
    const weightInput = document.getElementById('weight');
    const newWeight = parseInt(weightInput.value);
    if (!newWeight || newWeight <= 0) return alert('Enter a valid weight');
    localStorage.setItem('weight_' + userId, newWeight);
    weightInput.readOnly = true;
    document.getElementById('setWeightBtn').style.display = 'none';
    document.getElementById('updateWeightBtn').style.display = 'inline-block';
    calculateWater(newWeight);
});

// ---------------- Update Weight (Old User) ----------------
document.getElementById('updateWeightBtn')?.addEventListener('click', () => {
    const newWeight = parseInt(prompt('Enter your weight (kg)'));
    if (!newWeight || newWeight <= 0) return alert('Invalid weight');
    localStorage.setItem('weight_' + userId, newWeight);
    document.getElementById('weight').value = newWeight;
    document.getElementById('weight').readOnly = true;
    calculateWater(newWeight);
    alert('Weight updated!');
});

// ---------------- Calculate Water ----------------
function calculateWater(weight) {
    const waterML = weight * 35;
    const glass = Math.round(waterML / 200);
    const bottle = Math.round(waterML / 500);
    document.getElementById('recommendation').innerText =
        `You should drink ${waterML} ml today (~${glass} glasses / ~${bottle} bottles)`;
}

// ---------------- Add Intake ----------------
function addIntake() {
    let intakeML = parseInt(document.getElementById('manualML').value);
    if (!intakeML || intakeML <= 0) return alert('Enter valid ml');

    let todayEntries = JSON.parse(localStorage.getItem('entries_' + userId) || '[]');
    todayEntries.push({ date: new Date(), intakeML });
    localStorage.setItem('entries_' + userId, JSON.stringify(todayEntries));

    document.getElementById('manualML').value = '';
    loadEntries();
}

// ---------------- Load Entries ----------------
function loadEntries() {
    let todayEntries = JSON.parse(localStorage.getItem('entries_' + userId) || '[]');
    const ul = document.getElementById('entries');
    ul.innerHTML = '';
    let total = 0;
    todayEntries.forEach(e => {
        const li = document.createElement('li');
        li.innerText = `${new Date(e.date).toLocaleTimeString()}: ${e.intakeML} ml`;
        ul.appendChild(li);
        total += e.intakeML;
    });

    const rec = document.getElementById('recommendation');
    const match = rec?.innerText.match(/(\d+) ml/);
    const goal = match ? parseInt(match[1]) : 2000;
    const percent = Math.min(Math.round((total / goal) * 100), 100);

    const progressFill = document.getElementById('progressFill');
    progressFill.style.width = percent + '%';
    progressFill.innerText = percent + '%';
}

// ---------------- Logout ----------------
function logout() {
    localStorage.removeItem('userId');
    window.location.href = 'index.html'; // redirect to main index page
}
