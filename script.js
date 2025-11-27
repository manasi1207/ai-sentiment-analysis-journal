// ELEMENT SELECTORS
const loginPage = document.getElementById("login-page");
const journalPage = document.getElementById("journal-page");
const profilePage = document.getElementById("profile-page");

const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginSignupButton = document.getElementById("login-signup-button");

const addEntryButton = document.getElementById("add-entry");
const entryBox = document.getElementById("entry-box");
const entryInput = document.getElementById("entry-input");
const saveEntryButton = document.getElementById("save-entry");
const voiceButton = document.getElementById("voice-entry");
const entriesContainer = document.getElementById("entries");
const mentalTip = document.getElementById("mental-health-tip");

const profileButton = document.getElementById("profile");
const profileInfo = document.getElementById("profile-info");
const backToJournalButton = document.getElementById("back-to-journal");
const logoutButton = document.getElementById("logout");

let username = "";
let isAuthenticated = false;

// ---------------- LOGIN / SIGNUP ----------------
loginSignupButton.addEventListener("click", () => {
    username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (!username || !password) {
        alert("Please enter both username & password");
        return;
    }

    isAuthenticated = true;
    loginPage.style.display = "none";
    journalPage.style.display = "block";

    alert(`Welcome, ${username}!`);
});

// ---------------- SHOW NEW ENTRY BOX ----------------
addEntryButton.addEventListener("click", () => {
    entryBox.style.display = "block";
    entryInput.value = "";
    mentalTip.innerHTML = "";
    entryInput.focus();
});

// ---------------- SAVE ENTRY ----------------
saveEntryButton.addEventListener("click", () => {
    const content = entryInput.value.trim();
    if (!content) {
        alert("Write something first!");
        return;
    }

    const entry = document.createElement("div");
    entry.className = "entry";
    entry.innerHTML = `<h3>Entry</h3><p>${content}</p>`;
    entriesContainer.prepend(entry);

    entryInput.value = "";
    entryBox.style.display = "none";
    mentalTip.innerHTML = "";

    // Check sentiment after saving as well
    sentimentCheck(content);
});

// ---------------- SENTIMENT ANALYSIS ----------------
const negativeWords = ["sad","depressed","suicidal","hopeless","worthless","anxious","crying","alone","hurt"];

function sentimentCheck(text) {
    const lcText = text.toLowerCase();
    const found = negativeWords.some(word => lcText.includes(word));

    if (found) {
        mentalTip.innerHTML = `
        <div class="tip-card">
            <h3>You're not alone ❤️</h3>
            <p>Here are some helpful resources:</p>
            <ul>
                <li><a href="https://www.healtheminds.com/" target="_blank">HealthEminds</a></li>
                <li><a href="https://www.7cups.com/" target="_blank">7Cups Emotional Support</a></li>
                <li><a href="https://www.nimh.nih.gov/" target="_blank">NIMH</a></li>
            </ul>
        </div>`;
    } else {
        mentalTip.innerHTML = "";
    }
}

// Run sentimentCheck **as the user types**
entryInput.addEventListener("input", () => {
    sentimentCheck(entryInput.value);
});

// ---------------- VOICE TO TEXT ----------------
if ('webkitSpeechRecognition' in window) {
    const recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        entryInput.value += transcript + " ";
        sentimentCheck(entryInput.value); // immediately check after speech
    };

    recognition.onerror = (e) => {
        console.log("Voice Recognition Error:", e.error);
    };

    voiceButton.addEventListener("click", () => {
        recognition.start();
    });

} else {
    voiceButton.disabled = true;
    voiceButton.innerText = "Voice Not Supported";
}

// ---------------- PROFILE ----------------
profileButton.addEventListener("click", () => {
    profileInfo.innerHTML = `<h3>Username: ${username}</h3>`;
    journalPage.style.display = "none";
    profilePage.style.display = "block";
});

backToJournalButton.addEventListener("click", () => {
    profilePage.style.display = "none";
    journalPage.style.display = "block";
});

// ---------------- LOGOUT ----------------
logoutButton.addEventListener("click", () => {
    isAuthenticated = false;
    username = "";
    journalPage.style.display = "none";
    loginPage.style.display = "block";
});
