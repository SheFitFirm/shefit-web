// ===== AUTH HELPERS =====
function getUsers() {
    return JSON.parse(localStorage.getItem("shefit_users") || "{}");
}

function saveUsers(users) {
    localStorage.setItem("shefit_users", JSON.stringify(users));
}

function getCurrentUser() {
    const email = sessionStorage.getItem("shefit_session");
    if (!email) return null;
    const users = getUsers();
    return users[email] || null;
}

function setSession(email) {
    sessionStorage.setItem("shefit_session", email);
}

function clearSession() {
    sessionStorage.removeItem("shefit_session");
}

// ===== AUTH LINKS (header) =====
function renderAuthLinks() {
    const el = document.getElementById("authLinks");
    if (!el) return;
    const user = getCurrentUser();
    if (user) {
        el.innerHTML = `
            <span style="color:#ff77b0; margin-right:8px;">👋 ${escapeHtml(user.name)}</span> |
            <a href="account.html" style="margin-left:8px;">Můj účet</a> |
            <a href="#" onclick="logout()" style="margin-left:8px;">Odhlásit</a>
        `;
    } else {
        el.innerHTML = `
            <a href="login.html">Přihlásit</a> |
            <a href="register.html" style="margin-left:8px;">Zaregistrovat</a>
        `;
    }
}

function logout() {
    clearSession();
    window.location.href = "index.html";
}

function escapeHtml(str) {
    const d = document.createElement("div");
    d.appendChild(document.createTextNode(str));
    return d.innerHTML;
}

// ===== REGISTER =====
function register(e) {
    e.preventDefault();

    const name = document.getElementById("name")?.value.trim();
    const email = document.getElementById("email")?.value.trim().toLowerCase();
    const pass = document.getElementById("password")?.value;
    const pass2 = document.getElementById("password2")?.value;
    const gdpr = document.getElementById("gdpr")?.checked;

    if (!name || !email || !pass || !pass2) {
        showFormError("Vyplňte prosím všechna pole.");
        return;
    }

    if (pass !== pass2) {
        showFormError("Hesla se neshodují.");
        return;
    }

    if (pass.length < 6) {
        showFormError("Heslo musí mít alespoň 6 znaků.");
        return;
    }

    if (!gdpr) {
        showFormError("Musíte souhlasit se zpracováním osobních údajů.");
        return;
    }

    const users = getUsers();
    if (users[email]) {
        showFormError("Účet s tímto e-mailem již existuje.");
        return;
    }

    users[email] = {
        name,
        email,
        password: btoa(pass), // basic obfuscation (not real security — this is demo)
        reservations: [],
        createdAt: new Date().toISOString()
    };
    saveUsers(users);
    setSession(email);
    window.location.href = "account.html";
}

// ===== LOGIN =====
function login(e) {
    e.preventDefault();

    const email = document.getElementById("email")?.value.trim().toLowerCase();
    const pass = document.getElementById("password")?.value;

    if (!email || !pass) {
        showFormError("Vyplňte e-mail a heslo.");
        return;
    }

    const users = getUsers();
    const user = users[email];

    if (!user || atob(user.password) !== pass) {
        showFormError("Nesprávný e-mail nebo heslo.");
        return;
    }

    setSession(email);
    window.location.href = "account.html";
}

function showFormError(msg) {
    let err = document.getElementById("formError");
    if (!err) {
        err = document.createElement("p");
        err.id = "formError";
        err.style.cssText = "color:#ff4f9a; background:rgba(255,79,154,0.1); border:1px solid rgba(255,79,154,0.4); border-radius:10px; padding:10px 14px; margin-top:12px; font-size:0.9rem; text-align:center;";
        const box = document.querySelector(".box");
        if (box) box.appendChild(err);
    }
    err.textContent = msg;
    err.style.display = "block";
}

// ===== RESERVATIONS =====
function getUserReservations() {
    const user = getCurrentUser();
    return user ? user.reservations || [] : [];
}

function saveReservations(reservations) {
    const email = sessionStorage.getItem("shefit_session");
    if (!email) return;
    const users = getUsers();
    if (users[email]) {
        users[email].reservations = reservations;
        saveUsers(users);
    }
}

// Open booking popup
function openBookingForm(lesson) {
    if (!getCurrentUser()) {
        if (confirm("Pro rezervaci lekce se musíte přihlásit. Přihlásit se nyní?")) {
            window.location.href = "login.html";
        }
        return;
    }
    const form = document.getElementById("bookingForm");
    if (!form) return;
    form.style.display = "block";
    document.getElementById("selectedLesson").textContent = "Rezervace lekce: " + lesson;
    form.dataset.lesson = lesson;
}

function closeBookingForm() {
    const form = document.getElementById("bookingForm");
    if (!form) return;
    form.style.display = "none";
    const d = document.getElementById("date");
    const t = document.getElementById("time");
    if (d) d.value = "";
    if (t) t.value = "";
}

function submitBooking() {
    const lesson = document.getElementById("bookingForm").dataset.lesson;
    const date = document.getElementById("date").value;
    const time = document.getElementById("time").value;

    if (!date || !time) {
        alert("Prosím vyplňte datum a čas.");
        return;
    }

    const selectedDateTime = new Date(`${date}T${time}`);
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 1);
    const maxDate = new Date();
    maxDate.setFullYear(maxDate.getFullYear() + 1);

    if (selectedDateTime < minDate) {
        alert("Rezervace musí být minimálně 1 den dopředu.");
        return;
    }

    if (selectedDateTime > maxDate) {
        alert("Rezervace může být maximálně 1 rok dopředu.");
        return;
    }

    const reservations = getUserReservations();
    reservations.push(`${lesson} – ${date} ${time}`);
    saveReservations(reservations);
    alert("Lekce byla rezervována!");
    closeBookingForm();
    render();
}

function render() {
    const list = document.getElementById("myClasses");
    if (!list) return;

    const user = getCurrentUser();
    if (!user) {
        list.innerHTML = `<li class="empty-reservation">Pro zobrazení rezervací se prosím <a href="login.html">přihlaste</a>.</li>`;
        return;
    }

    const reservations = user.reservations || [];
    list.innerHTML = "";

    if (reservations.length === 0) {
        let li = document.createElement("li");
        li.className = "empty-reservation";
        li.innerHTML = `Zatím žádné rezervace<br><a href="schedule.html">Rezervujte zde</a>`;
        list.appendChild(li);
        return;
    }

    reservations.forEach((c, index) => {
        let li = document.createElement("li");

        let text = document.createElement("div");
        text.className = "reservation-text";
        text.textContent = c;

        let removeBtn = document.createElement("button");
        removeBtn.className = "remove-class-btn";
        removeBtn.textContent = "Zrušit";
        removeBtn.onclick = () => removeSingle(index);

        li.appendChild(text);
        li.appendChild(removeBtn);
        list.appendChild(li);
    });
}

function removeSingle(index) {
    if (!confirm("Opravdu chcete zrušit tuto lekci?")) return;
    const reservations = getUserReservations();
    reservations.splice(index, 1);
    saveReservations(reservations);
    render();
}

function clearReservations() {
    if (!confirm("Opravdu chcete vymazat všechny rezervace?")) return;
    saveReservations([]);
    render();
}

// ===== ACCOUNT PAGE INFO =====
function renderAccountInfo() {
    const el = document.getElementById("accountInfo");
    if (!el) return;
    const user = getCurrentUser();
    if (!user) {
        el.innerHTML = `<p>Nejste přihlášeni. <a href="login.html">Přihlaste se</a> nebo <a href="register.html">zaregistrujte</a>.</p>`;
        return;
    }
    el.innerHTML = `
        <p><strong>Jméno:</strong> ${escapeHtml(user.name)}</p>
        <p><strong>E-mail:</strong> ${escapeHtml(user.email)}</p>
        <p><strong>Člen od:</strong> ${new Date(user.createdAt).toLocaleDateString("cs-CZ")}</p>
    `;
}

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
    renderAuthLinks();
    renderAccountInfo();
    render();
});