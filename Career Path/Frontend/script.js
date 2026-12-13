
import {
    auth,
    registerStudent,
    loginStudent,
    logoutStudent,
    saveStudentData,
    loadStudentData,
    watchAuthentication
} from "./firebase.js";

const $ = id => document.getElementById(id);

let currentUser = null;

let studentData = {
    profile: {},
    careerResult: null,
    skills: [],
    roadmap: {
        careerId: "web",
        completed: []
    },
    savedCareers: []
};

const careers = {
    web: {
        name: "Web Developer",
        category: "technology",
        icon: "💻",
        description: "Build websites and web applications.",
        skills: ["HTML", "CSS", "JavaScript", "Git"],
        roadmap: [
            ["HTML", "Learn web page structure."],
            ["CSS", "Learn styling and responsive design."],
            ["JavaScript", "Learn programming and DOM."],
            ["Git", "Learn version control."],
            ["Projects", "Build portfolio projects."]
        ]
    },

    software: {
        name: "Software Developer",
        category: "technology",
        icon: "⚙️",
        description: "Develop software applications.",
        skills: ["Java", "Python", "SQL", "Git"],
        roadmap: [
            ["Programming", "Learn programming fundamentals."],
            ["OOP", "Learn object-oriented programming."],
            ["DSA", "Learn data structures."],
            ["Database", "Learn SQL."],
            ["Projects", "Build software projects."]
        ]
    },

    data: {
        name: "Data Analyst",
        category: "technology",
        icon: "📊",
        description: "Analyze information and data.",
        skills: ["Python", "SQL", "Excel"],
        roadmap: [
            ["Excel", "Learn spreadsheet fundamentals."],
            ["Statistics", "Learn statistics."],
            ["SQL", "Learn database queries."],
            ["Python", "Practice data analysis."],
            ["Projects", "Create data projects."]
        ]
    },

    ui: {
        name: "UI/UX Designer",
        category: "design",
        icon: "🎨",
        description: "Design user-friendly interfaces.",
        skills: ["Figma", "HTML", "CSS"],
        roadmap: [
            ["Design", "Learn design principles."],
            ["Colors", "Study color combinations."],
            ["Figma", "Practice interface design."],
            ["Prototypes", "Build prototypes."],
            ["Portfolio", "Create a design portfolio."]
        ]
    },

    business: {
        name: "Business Analyst",
        category: "business",
        icon: "💼",
        description: "Analyze business requirements.",
        skills: ["Excel", "SQL", "Communication"],
        roadmap: [
            ["Business", "Understand business models."],
            ["Excel", "Learn data management."],
            ["SQL", "Learn SQL queries."],
            ["Analysis", "Study requirements."],
            ["Projects", "Practice case studies."]
        ]
    },

    research: {
        name: "Research Scientist",
        category: "science",
        icon: "🔬",
        description: "Conduct scientific research.",
        skills: ["Python", "Excel", "Communication"],
        roadmap: [
            ["Fundamentals", "Build subject knowledge."],
            ["Research", "Learn research methods."],
            ["Data", "Understand data collection."],
            ["Analysis", "Study data interpretation."],
            ["Projects", "Complete a research project."]
        ]
    }
};


// AUTHENTICATION

$("registerBtn").onclick = async () => {
    try {
        await registerStudent(
            $("authEmail").value.trim(),
            $("authPassword").value
        );

        $("authMessage").textContent = "Registration successful!";
    } catch (error) {
        $("authMessage").textContent = error.message;
    }
};

$("loginBtn").onclick = async () => {
    try {
        await loginStudent(
            $("authEmail").value.trim(),
            $("authPassword").value
        );

        $("authMessage").textContent = "Login successful!";
    } catch (error) {
        $("authMessage").textContent = error.message;
    }
};

$("logoutBtn").onclick = logoutStudent;


// BACKEND SYNCHRONIZATION

async function syncData() {
    if (!currentUser) return;

    await saveStudentData(studentData);
}

watchAuthentication(async user => {
    currentUser = user;

    $("logoutBtn").hidden = !user;

    $("authStatus").textContent = user
        ? "Logged in: " + user.email
        : "Not logged in";

    if (user) {
        try {
            const data = await loadStudentData();

            if (data) {
                studentData = {
                    ...studentData,
                    ...data
                };
            }

            loadProfile();
            renderAll();
        } catch (error) {
            $("authMessage").textContent = error.message;
        }
    }
});


// PROFILE

$("profileForm").onsubmit = async event => {
    event.preventDefault();

    if (!currentUser) {
        $("profileMessage").textContent = "Please login first.";
        return;
    }

    studentData.profile = {
        name: $("studentName").value.trim(),
        department: $("department").value.trim(),
        education: $("education").value,
        year: $("studyYear").value,
        interest: $("interest").value
    };

    try {
        await syncData();
        $("profileMessage").textContent = "Profile saved successfully!";
        updateDashboard();
    } catch (error) {
        $("profileMessage").textContent = error.message;
    }
};

function loadProfile() {
    const p = studentData.profile || {};

    $("studentName").value = p.name || "";
    $("department").value = p.department || "";
    $("education").value = p.education || "";
    $("studyYear").value = p.year || "";
    $("interest").value = p.interest || "";
}


// DASHBOARD

function updateDashboard() {
    const p = studentData.profile || {};

    $("welcomeName").textContent =
        p.name || "Student";

    $("dashCareer").textContent =
        studentData.careerResult?.category || "Not completed";

    $("dashProgress").textContent =
        Math.round(
            (studentData.roadmap.completed || []).length / 5 * 100
        ) + "%";

    $("dashSaved").textContent =
        studentData.savedCareers.length;

    $("dashSkills").textContent =
        studentData.skills.length;
}

// CAREER EXPLORER

function renderCareers() {
    const grid = $("careerGrid");
    grid.replaceChildren();

    Object.entries(careers).forEach(([id, career]) => {
        const card = document.createElement("div");
        card.className = "career-card";
        card.dataset.category = career.category;

        const title = document.createElement("h3");
        title.textContent = career.icon + " " + career.name;

        const description = document.createElement("p");
        description.textContent = career.description;

        const save = document.createElement("button");
        save.textContent =
            studentData.savedCareers.includes(id) ? "★ Saved" : "☆ Save";

        save.onclick = () => toggleSaved(id);

        const explore = document.createElement("button");
        explore.textContent = "Explore";

        explore.onclick = () => showCareer(id);

        card.append(title, description, save, explore);
        grid.appendChild(card);
    });

    filterCareers();
}

function showCareer(id) {
    const career = careers[id];
    const box = $("careerDetails");

    box.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = career.name;

    const details = document.createElement("p");
    details.textContent =
        career.description + " Required skills: " +
        career.skills.join(", ");

    const button = document.createElement("button");
    button.textContent = "Create Roadmap";
    button.onclick = () => buildRoadmap(id);

    box.append(heading, details, button);
    box.hidden = false;
}

function filterCareers() {
    const search = $("careerSearch").value.toLowerCase();
    const category = $("careerFilter").value;

    document.querySelectorAll(".career-card").forEach(card => {
        card.hidden =
            !card.textContent.toLowerCase().includes(search) ||
            (category !== "all" && card.dataset.category !== category);
    });
}

$("careerSearch").oninput = filterCareers;
$("careerFilter").onchange = filterCareers;


// SAVE CAREERS

async function toggleSaved(id) {
    if (!currentUser) {
        alert("Please login first.");
        return;
    }

    if (studentData.savedCareers.includes(id)) {
        studentData.savedCareers =
            studentData.savedCareers.filter(x => x !== id);
    } else {
        studentData.savedCareers.push(id);
    }

    try {
        await syncData();
        renderCareers();
        renderSaved();
        updateDashboard();
    } catch (error) {
        alert(error.message);
    }
}

function renderSaved() {
    const list = $("savedList");
    list.replaceChildren();

    if (!studentData.savedCareers.length) {
        list.textContent = "No saved careers.";
        return;
    }

    studentData.savedCareers.forEach(id => {
        const career = careers[id];
        if (!career) return;

        const item = document.createElement("div");
        item.className = "career-card";

        const name = document.createElement("h3");
        name.textContent = career.name;

        const remove = document.createElement("button");
        remove.textContent = "Remove";

        remove.onclick = async () => {
            studentData.savedCareers =
                studentData.savedCareers.filter(x => x !== id);

            await syncData();
            renderSaved();
            renderCareers();
            updateDashboard();
        };

        item.append(name, remove);
        list.appendChild(item);
    });
}


// CAREER ASSESSMENT

const questions = [
    ["What do you enjoy?", ["Coding", "Designing", "Business", "Research"]],
    ["Favourite subject?", ["Computer Science", "Arts", "Commerce", "Science"]],
    ["Your strength?", ["Logic", "Creativity", "Leadership", "Analysis"]],
    ["Preferred project?", ["Website", "Design", "Business", "Research"]],
    ["How do you solve problems?", ["Technical thinking", "Creative thinking", "Planning", "Evidence"]],
    ["Favourite tools?", ["Programming", "Design tools", "Business tools", "Research tools"]],
    ["Preferred work?", ["Developing", "Creating", "Managing", "Exploring"]],
    ["Your motivation?", ["Technology", "Creativity", "Business", "Discovery"]],
    ["Preferred role?", ["Developer", "Designer", "Manager", "Researcher"]],
    ["Dream career?", ["Software", "UI/UX", "Business", "Science"]]
];

const categories = [
    "technology", "design", "business", "science"
];

let questionIndex = 0;
let answers = Array(10).fill(null);

function displayQuestion() {
    const question = questions[questionIndex];

    $("questionNumber").textContent =
        `Question ${questionIndex + 1} of 10`;

    $("questionText").textContent = question[0];

    $("quizBar").style.width =
        ((questionIndex + 1) * 10) + "%";

    const list = $("answerList");
    list.replaceChildren();

    question[1].forEach((answer, index) => {
        const option = document.createElement("div");

        option.className = "answer-option";
        option.textContent = answer;

        if (answers[questionIndex] === index) {
            option.classList.add("selected");
        }

        option.onclick = () => {
            answers[questionIndex] = index;
            displayQuestion();
        };

        list.appendChild(option);
    });

    $("prevQuestion").disabled = questionIndex === 0;

    $("nextQuestion").textContent =
        questionIndex === 9 ? "Submit" : "Next";
}

$("prevQuestion").onclick = () => {
    if (questionIndex > 0) {
        questionIndex--;
        displayQuestion();
    }
};

$("nextQuestion").onclick = async () => {
    if (answers[questionIndex] === null) {
        alert("Select an answer.");
        return;
    }

    if (questionIndex < 9) {
        questionIndex++;
        displayQuestion();
    } else {
        await calculateAssessment();
    }
};

async function calculateAssessment() {
    const scores = [0, 0, 0, 0];

    answers.forEach(answer => scores[answer]++);

    const max = Math.max(...scores);

    const winners = categories.filter(
        (_, index) => scores[index] === max
    );

    studentData.careerResult = {
        category: winners.join(" / "),
        score: max * 10
    };

    const result = $("quizResult");
    result.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "Your Career Assessment Result";

    const detail = document.createElement("p");
    detail.textContent =
        "Your strongest interest: " + winners.join(" / ");

    const score = document.createElement("p");
    score.textContent = "Match score: " + max * 10 + "%";

    result.append(heading, detail, score);
    result.hidden = false;

    try {
        await syncData();
        updateDashboard();
    } catch (error) {
        alert(error.message);
    }
}


// SKILL ANALYZER

const skillNames = [
    "HTML", "CSS", "JavaScript", "Python",
    "Java", "SQL", "Git", "Figma",
    "Excel", "Communication"
];

function loadSkills() {
    const list = $("skillList");
    list.replaceChildren();

    skillNames.forEach(skill => {
        const label = document.createElement("label");
        label.className = "skill-choice";

        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = skill;
        input.checked = studentData.skills.includes(skill);

        const text = document.createTextNode(skill);

        input.onchange = async () => {
            studentData.skills = [
                ...document.querySelectorAll("#skillList input:checked")
            ].map(x => x.value);

            try {
                await syncData();
                updateDashboard();
            } catch (error) {
                alert(error.message);
            }
        };

        label.append(input, text);
        list.appendChild(label);
    });
}

function loadCareerSelect() {
    const select = $("dreamCareer");

    Object.entries(careers).forEach(([id, career]) => {
        const option = document.createElement("option");
        option.value = id;
        option.textContent = career.name;
        select.appendChild(option);
    });
}

$("analyzeBtn").onclick = () => {
    const career = careers[$("dreamCareer").value];

    if (!career) {
        alert("Select a career.");
        return;
    }

    const matched = career.skills.filter(
        x => studentData.skills.includes(x)
    );

    const missing = career.skills.filter(
        x => !studentData.skills.includes(x)
    );

    const score = Math.round(
        matched.length / career.skills.length * 100
    );

    const result = $("skillResult");
    result.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = career.name + " Skill Analysis";

    const percentage = document.createElement("h2");
    percentage.textContent = score + "% Match";

    const present = document.createElement("p");
    present.textContent = "Existing skills: " +
        (matched.join(", ") || "None");

    const absent = document.createElement("p");
    absent.textContent = "Skills to learn: " +
        (missing.join(", ") || "None");

    result.append(heading, percentage, present, absent);
    result.hidden = false;
};


// LEARNING ROADMAP

async function buildRoadmap(id) {
    studentData.roadmap = {
        careerId: id,
        completed: []
    };

    await syncData();
    renderRoadmap();
    updateDashboard();
}

function renderRoadmap() {
    const id = studentData.roadmap.careerId || "web";
    const career = careers[id];

    if (!career) return;

    const completed = studentData.roadmap.completed || [];

    $("roadmapTitle").textContent =
        career.name + " Roadmap";

    const percent = completed.length * 20;

    $("roadmapPercent").textContent = percent + "%";
    $("roadmapBar").style.width = percent + "%";

    const list = $("roadmapList");
    list.replaceChildren();

    career.roadmap.forEach(([title, description], index) => {
        const step = document.createElement("div");
        step.className = "roadmap-step";

        const heading = document.createElement("h3");
        heading.textContent = title;

        const detail = document.createElement("p");
        detail.textContent = description;

        const label = document.createElement("label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = completed.includes(index);

        checkbox.onchange = async () => {
            if (checkbox.checked) {
                studentData.roadmap.completed.push(index);
            } else {
                studentData.roadmap.completed =
                    studentData.roadmap.completed.filter(x => x !== index);
            }

            await syncData();
            renderRoadmap();
            updateDashboard();
        };

        label.append(checkbox, document.createTextNode(" Completed"));

        step.append(heading, detail, label);
        list.appendChild(step);
    });
}

$("resetRoadmap").onclick = async () => {
    if (!confirm("Reset roadmap progress?")) return;

    studentData.roadmap.completed = [];

    await syncData();
    renderRoadmap();
    updateDashboard();
};


// RESUME BUILDER

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

$("generateResume").onclick = () => {
    const name = $("resumeName").value.trim();
    const email = $("resumeEmail").value.trim();
    const education = $("resumeEducation").value.trim();

    if (!name || !email || !education) {
        alert("Enter name, email and education.");
        return;
    }

    $("resumeOutput").innerHTML = `
        <h2>${escapeHTML(name)}</h2>
        <p>${escapeHTML(email)}</p>
        <p>${escapeHTML($("resumePhone").value)}</p>

        <h3>Career Objective</h3>
        <p>${escapeHTML($("resumeObjective").value)}</p>

        <h3>Education</h3>
        <p>${escapeHTML(education)}</p>

        <h3>Skills</h3>
        <p>${escapeHTML($("resumeSkills").value)}</p>

        <h3>Projects</h3>
        <p>${escapeHTML($("resumeProjects").value)}</p>

        <button onclick="window.print()">Print / Save PDF</button>
    `;

    $("resumeOutput").hidden = false;
};


// INITIALIZATION

function renderAll() {
    renderCareers();
    renderSaved();
    loadSkills();
    renderRoadmap();
    updateDashboard();
}

renderCareers();
renderSaved();
loadSkills();
loadCareerSelect();
renderRoadmap();
displayQuestion();
updateDashboard();
