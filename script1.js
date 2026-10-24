/* ============================================================
   EduVoice - script1.js   (basic JavaScript, student project)
   NOTE: This is a DEMO. Data is saved in the browser's
   localStorage / sessionStorage, which is NOT secure.
============================================================ */

/* Short helper so we don't type document.getElementById everywhere */
function $(id) {
    return document.getElementById(id);
}

/* ============================================================
   1. DATA: Course -> Subjects -> Teachers  (object inside object)
   Teacher names are sample names. Change them to your college's.
============================================================ */
var courseData = {
    "B.E CSE": {
        "Object Oriented Programming": ["Dr. Anita Sharma", "Prof. Rahul Verma"],
        "Programming in Java": ["Dr. Kiran Singh", "Prof. Neha Gupta"],
        "Database Management System": ["Prof. Amit Kumar", "Dr. Pooja Mehta"],
        "Computer Networks": ["Prof. Sandeep Arora", "Dr. Ritu Bansal"],
        "Discrete Structures": ["Prof. Anand Arora", "Dr. Simran Bansal"],
        "Front End Engineering": ["Dr. Abhishek Singh", "Dr. Veronica"]
    },
    "B.E ECE": {
        "Digital Electronics": ["Dr. Manoj Rana", "Prof. Seema Jain"],
        "Signals and Systems": ["Prof. Vikas Malhotra", "Dr. Alka Bedi"]
    },
    "B.E Mechanical": {
        "Thermodynamics": ["Dr. Harpreet Gill", "Prof. Sunil Dhillon"],
        "Fluid Mechanics": ["Prof. Gurpreet Sandhu", "Dr. Ajay Sood"]
    },
    "B.E Civil": {
        "Structural Analysis": ["Dr. Ramesh Bajwa", "Prof. Komal Chopra"],
        "Surveying": ["Prof. Jatinder Brar", "Dr. Meena Kapoor"]
    },
    "BBA": {
        "Business Analytics": ["Dr. Nisha Walia", "Prof. Tarun Khanna"],
        "Marketing Management": ["Prof. Simran Kaur", "Dr. Rohit Anand"]
    },
    "MBA": {
        "Business Analytics": ["Dr. Nisha Walia", "Prof. Tarun Khanna"],
        "Marketing Management": ["Prof. Simran Kaur", "Dr. Rohit Anand"]
    },
    "BCA": {
        "Business Analytics": ["Dr. Nisha Walia", "Prof. Tarun Khanna"],
        "Marketing Management": ["Prof. Simran Kaur", "Dr. Rohit Anand"]
    },
    "MCA": {
        "Advanced Java": ["Dr. Deepak Thakur", "Prof. Isha Sethi"],
        "Software Engineering": ["Prof. Lalit Bhatia", "Dr. Priya Oberoi"]
    }
};

/* Remembers what the student has chosen so far */
var selected = { course: "", subject: "", teacher: "" };

/* ============================================================
   2. LOADING SCREEN - hides after 3 seconds
============================================================ */
setTimeout(function () {
    $("loadingPage").style.display = "none";
    /* If the student was already logged in (page refresh), reopen the portal */
    var user = getCurrentUser();
    if (user) { showFeedbackPage(user); }
}, 3000);

/* ============================================================
   3. NAVIGATION BAR (hamburger menu)
============================================================ */
var menuBtn = $("menuBtn");
var navMenu = $("navMenu");

menuBtn.addEventListener("click", function () {
    navMenu.classList.toggle("open");
});

/* Close the mobile menu when any nav link is clicked */
document.querySelectorAll("nav a").forEach(function (link) {
    link.addEventListener("click", function () {
        navMenu.classList.remove("open");
    });
});

/* ============================================================
   4. MODALS (open / close)
============================================================ */
function openModal(id) {
    var modal = $(id);
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}
function closeModal(id) {
    var modal = $(id);
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
    /* Keep scrolling locked if the feedback page is open behind */
    if (!$("feedbackPage").classList.contains("fb-visible")) {
        document.body.style.overflow = "";
    }
}

function openLoginModal() {
    closeModal("registerModal");
    openModal("loginModal");
    /* Reset the button and message every time, so it never stays stuck */
    $("loginSubmitBtn").textContent = "Login";
    $("loginSubmitBtn").disabled = false;
    $("loginError").textContent = "";
    $("loginEmail").focus();
}
function closeLoginModal() {
    closeModal("loginModal");
    $("loginPassword").value = "";
    $("loginPassword").type = "password";
    $("showLoginPass").checked = false;
}
function openRegisterModal() {
    closeLoginModal();
    openModal("registerModal");
    $("regError").textContent = "";
    $("regName").focus();
}
function closeRegisterModal() {
    closeModal("registerModal");
}

/* If already logged in, go to the portal. Otherwise ask to login. */
function openPortalOrLogin() {
    var user = getCurrentUser();
    if (user) { showFeedbackPage(user); }
    else { openLoginModal(); }
}

/* Nav "Login" link and hero "Give Feedback" link */
document.querySelectorAll('a[href="#loginModal"]').forEach(function (el) {
    el.addEventListener("click", function (e) {
        e.preventDefault();
        openPortalOrLogin();
    });
});
$("feedbackBtn").addEventListener("click", openPortalOrLogin);

/* Close buttons */
$("loginCloseBtn").addEventListener("click", closeLoginModal);
$("regCloseBtn").addEventListener("click", closeRegisterModal);

/* Click on the dark background to close */
$("loginModal").addEventListener("click", function (e) {
    if (e.target === this) { closeLoginModal(); }
});
$("registerModal").addEventListener("click", function (e) {
    if (e.target === this) { closeRegisterModal(); }
});

/* Switch between Login and Sign up */
$("openRegisterLink").addEventListener("click", function (e) {
    e.preventDefault();
    openRegisterModal();
});
$("openLoginFromReg").addEventListener("click", function (e) {
    e.preventDefault();
    openLoginModal();
});

/* Escape key closes any open modal */
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        closeLoginModal();
        closeRegisterModal();
    }
});

/* Show / hide password checkboxes */
$("showLoginPass").addEventListener("change", function () {
    $("loginPassword").type = this.checked ? "text" : "password";
});
$("showRegPass").addEventListener("change", function () {
    var t = this.checked ? "text" : "password";
    $("regPassword").type = t;
    $("regConfirm").type = t;
});

/* ============================================================
   5. USER ACCOUNTS (localStorage = all users, sessionStorage = who is logged in)
   DEMO ONLY: passwords here are saved as plain text, which is NOT secure.
============================================================ */
var UNI_DOMAIN = "@university.edu";

function getUsers() {
    return JSON.parse(localStorage.getItem("eduVoiceUsers") || "[]");
}
function saveUsers(arr) {
    localStorage.setItem("eduVoiceUsers", JSON.stringify(arr));
}
function isUniEmail(email) {
    return email.toLowerCase().endsWith(UNI_DOMAIN);
}
function getCurrentUser() {
    return JSON.parse(sessionStorage.getItem("evCurrentUser") || "null");
}
function setCurrentUser(user) {
    /* Session keeps only name + email, never the password */
    sessionStorage.setItem("evCurrentUser", JSON.stringify({ name: user.name, email: user.email }));
}
function clearCurrentUser() {
    sessionStorage.removeItem("evCurrentUser");
}

/* Change the nav button text depending on login status */
function updateNavForLogin() {
    $("navLoginLink").textContent = getCurrentUser() ? "My Portal" : "Login";
}

/* ---- REGISTRATION ---- */
$("registerForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("regName").value.trim();
    var email = $("regEmail").value.trim().toLowerCase();
    var password = $("regPassword").value;
    var confirmPass = $("regConfirm").value;
    var errBox = $("regError");
    var succBox = $("regSuccess");
    var btn = $("regSubmitBtn");

    errBox.textContent = "";
    succBox.textContent = "";

    /* Validation: stop at the first problem and show a message */
    if (name.length < 2) {
        errBox.textContent = "Please enter your full name (at least 2 characters)."; return;
    }
    if (!isUniEmail(email)) {
        errBox.textContent = "Email must end with " + UNI_DOMAIN; return;
    }
    if (password.length < 6) {
        errBox.textContent = "Password must be at least 6 characters."; return;
    }
    if (password !== confirmPass) {
        errBox.textContent = "Passwords do not match."; return;
    }

    var users = getUsers();
    var exists = users.some(function (u) { return u.email === email; });
    if (exists) {
        errBox.textContent = "This email is already registered. Please login."; return;
    }

    btn.disabled = true;
    btn.textContent = "Creating account...";

    setTimeout(function () {
        users.push({ name: name, email: email, password: password });
        saveUsers(users);
        succBox.textContent = "Account created! You can now login.";
        btn.textContent = "Create Account";
        btn.disabled = false;
        $("registerForm").reset();
        updateAllStats();
        /* After 1.5 seconds move to the login form */
        setTimeout(function () {
            succBox.textContent = "";
            openLoginModal();
            $("loginEmail").value = email;
        }, 1500);
    }, 600);
});

/* ---- LOGIN ---- */
$("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var email = $("loginEmail").value.trim().toLowerCase();
    var password = $("loginPassword").value;
    var errBox = $("loginError");
    var btn = $("loginSubmitBtn");

    errBox.textContent = "";

    if (email === "" || password === "") {
        errBox.textContent = "Please enter both email and password."; return;
    }
    if (!isUniEmail(email)) {
        errBox.textContent = "Only " + UNI_DOMAIN + " emails are allowed."; return;
    }

    btn.textContent = "Logging in...";
    btn.disabled = true;

    setTimeout(function () {
        /* Look for a user whose email AND password both match */
        var users = getUsers();
        var user = null;
        for (var i = 0; i < users.length; i++) {
            if (users[i].email === email && users[i].password === password) {
                user = users[i];
                break;
            }
        }
        if (user) {
            setCurrentUser(user);
            closeLoginModal();
            showFeedbackPage(user);
        } else {
            errBox.textContent = "Invalid email or password. Not registered? Click Sign up.";
            btn.textContent = "Login";
            btn.disabled = false;
        }
    }, 700);
});

/* ---- LOGOUT ---- */
$("fbLogoutBtn").addEventListener("click", function () {
    clearCurrentUser();
    var page = $("feedbackPage");
    page.classList.remove("fb-visible");
    page.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    resetFeedbackForm();
    switchTab("submit");
    document.querySelectorAll(".fb-box").forEach(function (box) {
        box.classList.remove("fb-box-animate");
    });
    updateNavForLogin();
});

/* ============================================================
   6. FEEDBACK PAGE
============================================================ */
function showFeedbackPage(user) {
    if (!user) { user = getCurrentUser(); }
    if (!user) { return; }

    var firstName = user.name.split(" ")[0];
    $("fbUserName").textContent = "Hi, " + firstName + "!";
    $("fbUserAvatar").textContent = firstName.charAt(0).toUpperCase();
    document.querySelector(".fb-subheading").textContent =
        "Welcome, " + user.name + "! Your feedback is stored anonymously, your identity is never attached.";

    var page = $("feedbackPage");
    page.classList.add("fb-visible");
    page.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    document.querySelectorAll(".fb-box").forEach(function (box, i) {
        box.style.animationDelay = (i * 0.12) + "s";
        box.classList.add("fb-box-animate");
    });
    showStep();
    updateNavForLogin();
    updateAllStats();
}

/* Fill the Group dropdown with Group 1 ... Group 16 using a loop */
function fillGroups() {
    var select = $("fbGroup");
    for (var i = 1; i <= 16; i++) {
        var option = document.createElement("option");
        option.value = "Group " + i;
        option.textContent = "Group " + i;
        select.appendChild(option);
    }
}

/* ---- Course > Subject > Teacher steps ---- */

/* Draws the correct buttons for the current step */
function showStep() {
    var grid = $("choiceGrid");
    var title = $("stepTitle");
    var options = [];
    grid.innerHTML = "";

    if (selected.course === "") {
        title.textContent = "Step 1: Select your course";
        options = Object.keys(courseData);
    } else if (selected.subject === "") {
        title.textContent = "Step 2: Select the subject";
        options = Object.keys(courseData[selected.course]);
    } else if (selected.teacher === "") {
        title.textContent = "Step 3: Select the teacher";
        options = courseData[selected.course][selected.subject];
    } else {
        title.textContent = "✓ Done! Now choose semester and group, rate and write your feedback.";
    }

    /* Make one button for every option */
    options.forEach(function (name) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn";
        btn.textContent = name;
        btn.addEventListener("click", function () { chooseOption(name); });
        grid.appendChild(btn);
    });

    /* Update the pills (Course > Subject > Teacher) */
    updatePill("pillCourse", selected.course, "Course");
    updatePill("pillSubject", selected.subject, "Subject");
    updatePill("pillTeacher", selected.teacher, "Teacher");

    /* Back button only when something is chosen */
    $("stepBackBtn").style.display = selected.course ? "inline-block" : "none";

    /* Rating, comment and submit boxes appear only after a teacher is chosen */
    var show = selected.teacher !== "";
    ["fb-box-2", "fb-box-3", "fb-box-4"].forEach(function (id) {
        $(id).style.display = show ? "block" : "none";
    });
}

function updatePill(id, value, defaultText) {
    var pill = $(id);
    pill.textContent = value || defaultText;
    pill.classList.toggle("fb-pill-active", value !== "");
}

/* Save the click into "selected" depending on the current step */
function chooseOption(name) {
    if (selected.course === "") { selected.course = name; }
    else if (selected.subject === "") { selected.subject = name; }
    else { selected.teacher = name; }
    showStep();
}

/* Go one step back */
function goBack() {
    if (selected.teacher !== "") { selected.teacher = ""; }
    else if (selected.subject !== "") { selected.subject = ""; }
    else { selected.course = ""; }
    showStep();
}
$("stepBackBtn").addEventListener("click", goBack);

/* ---- Character counter ---- */
$("fbText").addEventListener("input", function () {
    var len = this.value.length;
    var counter = $("fbCharCount");
    counter.textContent = len;
    counter.style.color = len > 900 ? "#C96A4A" : len > 700 ? "#b07d3a" : "#68736D";
});

/* ---- Star rating ---- */
var ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

document.querySelectorAll(".fb-star").forEach(function (star) {
    star.addEventListener("mouseenter", function () {
        var hovered = parseInt(this.getAttribute("data-value"));
        document.querySelectorAll(".fb-star").forEach(function (s) {
            s.classList.toggle("fb-star-hover", parseInt(s.getAttribute("data-value")) <= hovered);
        });
    });
    star.addEventListener("mouseleave", function () {
        document.querySelectorAll(".fb-star").forEach(function (s) {
            s.classList.remove("fb-star-hover");
        });
    });
    star.addEventListener("click", function () {
        var val = parseInt(this.getAttribute("data-value"));
        $("fbRating").value = val;
        $("fbRatingLabel").textContent = val + " / 5 - " + ratingLabels[val];
        document.querySelectorAll(".fb-star").forEach(function (s) {
            s.classList.toggle("fb-star-active", parseInt(s.getAttribute("data-value")) <= val);
        });
    });
});

/* Clears the form, stars and the course/subject/teacher choice */
function resetFeedbackForm() {
    $("feedbackForm").reset();
    $("fbCharCount").textContent = "0";
    $("fbRating").value = "0";
    $("fbRatingLabel").textContent = "Tap a star to rate";
    document.querySelectorAll(".fb-star").forEach(function (s) {
        s.classList.remove("fb-star-active");
    });
    selected = { course: "", subject: "", teacher: "" };
    $("fbFormError").textContent = "";
    showStep();
}

/* ============================================================
   7. SAVING FEEDBACK (array of objects <-> JSON in localStorage)
============================================================ */
function getFeedbacks() {
    var data = [];
    try {
        data = JSON.parse(localStorage.getItem("studentFeedbacks") || "[]");
    } catch (err) {
        data = [];
    }
    return Array.isArray(data) ? data : [];
}
function saveFeedbacks(arr) {
    localStorage.setItem("studentFeedbacks", JSON.stringify(arr));
}

/* Feedback form submit */
$("feedbackForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var semester = $("fbSemester").value;
    var group = $("fbGroup").value;
    var comment = $("fbText").value.trim();
    var rating = parseInt($("fbRating").value || "0");
    var errBox = $("fbFormError");
    var btn = $("fbSubmitBtn");

    errBox.textContent = "";

    /* Validation */
    if (selected.course === "" || selected.subject === "" || selected.teacher === "") {
        errBox.textContent = "Please choose course, subject and teacher first."; return;
    }
    if (semester === "") { errBox.textContent = "Please select a Semester."; return; }
    if (group === "") { errBox.textContent = "Please select a Group."; return; }
    if (rating < 1) { errBox.textContent = "Please give a star rating (1 to 5)."; return; }
    if (comment.length < 10) {
        errBox.textContent = "Please write at least 10 characters of feedback.";
        $("fbText").focus();
        return;
    }

    btn.disabled = true;

    /* One feedback = one object. NO name or email is saved (anonymous) */
    var entry = {
        course: selected.course,
        subject: selected.subject,
        teacher: selected.teacher,
        semester: semester,
        group: group,
        rating: rating,
        feedback: comment,
        timestamp: new Date().toISOString()
    };

    try {
        var all = getFeedbacks();
        all.push(entry);
        saveFeedbacks(all);
    } catch (err) {
        errBox.textContent = "Could not save feedback (browser storage is blocked).";
        btn.disabled = false;
        return;
    }

    resetFeedbackForm();
    showToast("Feedback submitted anonymously! Thank you.");
    updateAllStats();

    setTimeout(function () { btn.disabled = false; }, 800);
});

/* Small message at the bottom of the screen */
function showToast(msg) {
    var toast = $("feedbackToast");
    $("feedbackToastMsg").textContent = msg;
    toast.classList.remove("fb-toast-show");
    void toast.offsetWidth; /* lets the animation restart if shown twice */
    toast.classList.add("fb-toast-show");
    setTimeout(function () { toast.classList.remove("fb-toast-show"); }, 4000);
}

/* ============================================================
   8. STATISTICS (real numbers, calculated from localStorage)
============================================================ */
function updateAllStats() {
    var data = getFeedbacks();
    var total = data.length;

    /* Average rating = sum of all ratings / number of feedbacks */
    var sum = 0;
    data.forEach(function (f) { sum += f.rating || 0; });
    var avg = total > 0 ? (sum / total).toFixed(1) : "–";

    /* Homepage stats */
    $("statStudents").textContent = getUsers().length;
    $("statCourses").textContent = Object.keys(courseData).length;
    $("statFeedbacks").textContent = total;
    $("statAvg").textContent = total > 0 ? avg + " / 5" : "–";

    /* Tab badge */
    var badge = $("fbCountBadge");
    badge.textContent = total;
    badge.style.display = total > 0 ? "inline-flex" : "none";

    /* View Feedbacks panel stats */
    $("vpTotal").textContent = total;
    $("vpAvg").textContent = total > 0 ? avg + " / 5" : "–";

    /* Count feedbacks for every course using an object as a counter */
    var counts = {};
    data.forEach(function (f) {
        counts[f.course] = (counts[f.course] || 0) + 1;
    });
    var box = $("vpCourseCounts");
    box.innerHTML = "";
    Object.keys(counts).forEach(function (course) {
        var chip = document.createElement("span");
        chip.className = "vp-course-chip";
        chip.textContent = course + ": " + counts[course];
        box.appendChild(chip);
    });
}

/* ============================================================
   9. FEEDBACK HISTORY + SEARCH + FILTER + DELETE
============================================================ */
function escHtml(str) {
    /* Stops user text from being treated as HTML */
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function renderFeedbacks() {
    var data = getFeedbacks();
    var list = $("vpList");
    var empty = $("vpEmpty");
    var subtitle = $("vpSubtitle");
    var searchText = $("searchInput").value.trim().toLowerCase();
    var ratingValue = $("ratingFilter").value;

    list.innerHTML = "";
    updateAllStats();

    /* Case 1: nothing saved at all */
    if (data.length === 0) {
        empty.style.display = "flex";
        list.style.display = "none";
        subtitle.textContent = "No feedbacks stored yet";
        return;
    }
    empty.style.display = "none";
    list.style.display = "flex";

    /* Keep each entry's ORIGINAL index so delete removes the right one */
    var matches = [];
    data.forEach(function (entry, index) {
        var text = (entry.course + " " + (entry.subject || "") + " " + (entry.teacher || "")).toLowerCase();
        var okSearch = text.indexOf(searchText) !== -1;
        var okRating = ratingValue === "" || String(entry.rating) === ratingValue;
        if (okSearch && okRating) { matches.push({ entry: entry, index: index }); }
    });

    subtitle.textContent = "Showing " + matches.length + " of " + data.length + " feedbacks";

    /* Case 2: saved feedbacks exist but filters match nothing */
    if (matches.length === 0) {
        list.innerHTML = '<div class="vp-no-match">No feedback matches your search or filter.</div>';
        return;
    }

    matches.reverse(); /* newest first */
    matches.forEach(function (m) {
        var entry = m.entry;
        var d = new Date(entry.timestamp);
        var dateStr = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
        var timeStr = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

        var card = document.createElement("div");
        card.className = "vp-card";
        card.innerHTML =
            '<div class="vp-card-header">' +
            '<div class="vp-card-meta">' +
            '<span class="vp-meta-pill vp-pill-course">' + escHtml(entry.course) + '</span>' +
            (entry.subject ? '<span class="vp-meta-pill vp-pill-sem">' + escHtml(entry.subject) + '</span>' : '') +
            (entry.teacher ? '<span class="vp-meta-pill vp-pill-group">' + escHtml(entry.teacher) + '</span>' : '') +
            '</div>' +
            '<div class="vp-card-right">' +
            '<span class="vp-timestamp">' + dateStr + ' &bull; ' + timeStr + '</span>' +
            '<button class="vp-delete-btn" data-index="' + m.index + '" title="Delete this entry">&#x1F5D1;</button>' +
            '</div>' +
            '</div>' +
            '<div class="vp-card-body">' +
            '<div class="vp-rating"><span class="vp-stars">' + '★'.repeat(entry.rating) +
            '<span class="vp-stars-empty">' + '★'.repeat(5 - entry.rating) + '</span></span>' +
            '<span class="vp-rating-text">' + entry.rating + ' / 5</span></div>' +
            '<p class="vp-feedback-text">' + escHtml(entry.feedback) + '</p>' +
            '</div>' +
            '<div class="vp-card-footer">' +
            '<span class="vp-anon-tag">&#x1F512; Anonymous</span>' +
            '<span class="vp-entry-num">' + escHtml(entry.semester) + ' &bull; ' + escHtml(entry.group) + '</span>' +
            '</div>';
        list.appendChild(card);
    });

    /* Delete buttons: ask for confirmation first */
    list.querySelectorAll(".vp-delete-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            var idx = parseInt(this.getAttribute("data-index"));
            if (confirm("Delete this feedback? This cannot be undone.")) {
                deleteFeedback(idx);
            }
        });
    });
}

function deleteFeedback(index) {
    var data = getFeedbacks();
    if (index >= 0 && index < data.length) {
        data.splice(index, 1); /* remove 1 item at this position */
        saveFeedbacks(data);
        renderFeedbacks();      /* screen + statistics update immediately */
        showToast("Feedback deleted.");
    }
}

/* Search box and rating filter update the list while typing / choosing */
$("searchInput").addEventListener("input", renderFeedbacks);
$("ratingFilter").addEventListener("change", renderFeedbacks);
$("clearFilters").addEventListener("click", function () {
    $("searchInput").value = "";
    $("ratingFilter").value = "";
    renderFeedbacks();
});

$("vpGoSubmit").addEventListener("click", function () { switchTab("submit"); });

/* ---- Tabs: Submit Feedback / View Feedbacks ---- */
function switchTab(tab) {
    var isSubmit = (tab === "submit");
    $("feedbackForm").style.display = isSubmit ? "flex" : "none";
    document.querySelector(".fb-hero-label").style.display = isSubmit ? "block" : "none";
    $("viewPanel").style.display = isSubmit ? "none" : "block";
    $("tabSubmit").classList.toggle("fb-tab-active", isSubmit);
    $("tabView").classList.toggle("fb-tab-active", !isSubmit);
    if (!isSubmit) { renderFeedbacks(); }
}
$("tabSubmit").addEventListener("click", function () { switchTab("submit"); });
$("tabView").addEventListener("click", function () { switchTab("view"); });

/* ============================================================
   10. RUN WHEN THE PAGE LOADS
============================================================ */
fillGroups();
showStep();
updateNavForLogin();
updateAllStats();