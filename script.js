const analyseButton = document.getElementById("analyse-btn");
const requestInput = document.getElementById("project-request");

analyseButton.addEventListener("click", analyseRequest);

const categories = [
    {
        title: "Project type",
        question: "What type of project is required?",
        words: ["e-commerce website", "portfolio website", "web application",
            "mobile application", "mobile app", "landing page", "dashboard",
            "website", "portfolio", "application", "e-commerce"]
    },
    {
        title: "Number of pages or screens",
        question: "How many pages or screens are required?",
        words: ["pages", "screens", "sections"]
    },
    {
        title: "Required features",
        question: "Which features should the project include?",
        words: ["features", "functionality", "functions"]
    },
    {
        title: "Project content",
        question: "Who will provide the text, images and other project content?",
        words: ["content", "text", "images", "photos"]
    },
    {
        title: "Project deadline",
        question: "What is the expected project completion date?",
        words: ["deadline", "date", "days", "weeks", "months"]
    },
    {
        title: "Budget",
        question: "What is the estimated project budget?",
        words: ["budget", "rupees", "cost", "price"]
    },
    {
        title: "Target audience",
        question: "Who is the intended audience for this project?",
        words: ["audience", "customers", "users", "visitors"]
    }
];

let currentProject = null;

function findEvidence(request, words) {
    for (const word of words) {
        const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const match = request.match(
            new RegExp(`(^|\\W)(${escaped})(?=\\W|$)`, "i")
        );

        if (match) return match[2];
    }
    return "";
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function analyseRequest() {
    const request = requestInput.value.trim();

    if (request.length < 15) {
        alert("Please enter a project request with more detail.");
        requestInput.focus();
        return;
    }

    const text = request.toLowerCase();
    const confirmed = [];
    const unclear = [];

    const vagueWords = [
        "modern", "professional", "attractive", "beautiful",
        "user-friendly", "user friendly", "quickly", "soon",
        "fast", "best", "easy", "creative", "simple", "high quality"
    ];

    categories.forEach(category => {
        const evidence = findEvidence(request, category.words);

        if (evidence) {
            confirmed.push({
                title: category.title,
                detail: "Information identified in the request.",
                evidence
            });
        }
    });

    vagueWords.forEach(word => {
        const evidence = findEvidence(request, [word]);

        if (evidence) {
            unclear.push({
                title: `"${word}"`,
                detail: "This expression needs a more specific explanation.",
                evidence
            });
        }
    });

    const checklist = categories.map(category => ({
        title: category.title,
        question: category.question,
        provided: Boolean(findEvidence(request, category.words))
    }));

    currentProject = {
        request,
        confirmed,
        unclear,
        checklist,
        answers: {}
    };

    renderProject();
}

function getMissing() {
    return currentProject.checklist
        .filter(item => !item.provided)
        .map(item => item.title);
}

function getQuestions() {
    const questions = [];

    currentProject.checklist.forEach(item => {
        if (!item.provided) {
            questions.push(item.question);
        }
    });

    if (currentProject.unclear.length > 0) {
        questions.push(
            "Could you explain your design and quality expectations?"
        );
    }

    return questions;
}

function generateBrief(completeness) {
    const project = currentProject;
    const missing = getMissing();
    const questions = getQuestions();

    const formatItems = items => items.length
        ? items.map(item =>
            `- ${item.title}\n  Evidence: "${item.evidence}"`
        ).join("\n\n")
        : "- None identified.";

    const answersText = Object.entries(project.answers)
        .map(([title, answer]) => `- ${title}: ${answer}`)
        .join("\n");

    return `BRIEFREADY
PROJECT BRIEF
==============================

PROJECT COMPLETENESS
${completeness}%

ORIGINAL CLIENT REQUEST
${project.request}

CONFIRMED REQUIREMENTS
${formatItems(project.confirmed)}

UNCLEAR REQUIREMENTS
${formatItems(project.unclear)}

CLIENT QUESTIONNAIRE ANSWERS
${answersText || "No additional answers provided yet."}

MISSING INFORMATION
${missing.length
    ? missing.map(item => "- " + item + ": To be confirmed").join("\n")
    : "- All seven information categories have information."}

QUESTIONS STILL TO BE CONFIRMED
${questions.length
    ? questions.map((q, i) => `${i + 1}. ${q}`).join("\n")
    : "No unanswered checklist questions."}

PROJECT STATUS
Review all details with the client before development.

NOTE
This is preliminary rule-based analysis. Review all findings with the client.`;
}

function renderProject() {
    const project = currentProject;
    const missing = getMissing();
    const questions = getQuestions();

    const providedCount = project.checklist.filter(
        item => item.provided
    ).length;

    const completeness = Math.round(
        (providedCount / project.checklist.length) * 100
    );

    let resultBox = document.getElementById("analysis-results");

    if (!resultBox) {
        resultBox = document.createElement("div");
        resultBox.id = "analysis-results";

        const workspace = document.querySelector(".workspace-box");

        if (!workspace) {
            alert("The workspace section could not be found.");
            return;
        }

        workspace.appendChild(resultBox);
    }

    function createItems(items) {
        if (!items.length) {
            return "<p>No items identified.</p>";
        }

        return items.map(item => `
            <div class="result-item">
                <span class="result-check">✦</span>
                <div>
                    <strong>${escapeHTML(item.title)}</strong>
                    <small>${escapeHTML(item.detail)}</small>
                    <div class="evidence-box">
                        <span>ORIGINAL EVIDENCE</span>
                        <p>"${escapeHTML(item.evidence)}"</p>
                    </div>
                </div>
            </div>
        `).join("");
    }

    const brief = generateBrief(completeness);

    resultBox.innerHTML = `
        <style>
            .completeness-card,
            .questionnaire-card {
                margin: 26px 0;
                padding: 22px;
                border: 1px solid #e0e3f4;
                border-radius: 16px;
                background: linear-gradient(135deg, #f5f6ff, #fff);
            }

            .completeness-number {
                font-size: 34px;
                font-weight: 800;
                color: #5269d9;
                margin: 12px 0;
            }

            .completeness-track {
                height: 11px;
                border-radius: 20px;
                background: #e4e7f3;
                overflow: hidden;
            }

            .completeness-fill {
                height: 100%;
                width: ${completeness}%;
                background: linear-gradient(90deg, #5269d9, #9274e9);
                border-radius: 20px;
            }

            .checklist-grid {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 10px;
                margin-top: 18px;
            }

            .checklist-item {
                padding: 12px;
                background: white;
                border: 1px solid #e8e9f2;
                border-radius: 10px;
                display: flex;
                justify-content: space-between;
                gap: 8px;
                font-size: 12px;
            }

            .provided { color: #16865b; font-weight: 700; }
            .needed { color: #b87922; font-weight: 700; }

            .question-field {
                margin: 18px 0;
            }

            .question-field label {
                display: block;
                font-weight: 600;
                margin-bottom: 8px;
                color: #263252;
            }

            .question-field textarea {
                width: 100%;
                min-height: 65px;
                padding: 12px;
                border: 1px solid #d9dced;
                border-radius: 9px;
                font: inherit;
                resize: vertical;
                box-sizing: border-box;
                background: white;
            }

            .question-field textarea:focus {
                outline: 2px solid #8c96e8;
                border-color: #5269d9;
            }

            .questionnaire-submit {
                border: 0;
                cursor: pointer;
                padding: 13px 20px;
                border-radius: 9px;
                background: #5269d9;
                color: white;
                font-weight: 700;
                font-size: 14px;
            }

            @media(max-width: 600px) {
                .checklist-grid { grid-template-columns: 1fr; }
            }
        </style>

        <div class="results-heading">
            <div>
                <span class="tiny-label">ANALYSIS COMPLETE</span>
                <h2>Your project insights</h2>
                <p>See what is clear and what needs attention.</p>
            </div>
            <span class="results-sparkle">✧</span>
        </div>

        <div class="result-summary">
            <div><strong>${project.confirmed.length}</strong><span>Confirmed</span></div>
            <div><strong>${project.unclear.length}</strong><span>Unclear</span></div>
            <div><strong>${missing.length}</strong><span>Missing</span></div>
        </div>

        <div class="completeness-card">
            <span class="tiny-label">PROJECT HEALTH CHECK</span>
            <h3>Project completeness</h3>
            <div class="completeness-number">${completeness}%</div>

            <div class="completeness-track">
                <div class="completeness-fill"></div>
            </div>

            <p>${providedCount} of 7 information categories identified.</p>

            <div class="checklist-grid">
                ${project.checklist.map(item => `
                    <div class="checklist-item">
                        <span>${escapeHTML(item.title)}</span>
                        <span class="${item.provided ? "provided" : "needed"}">
                            ${item.provided ? "✓ Provided" : "○ Missing"}
                        </span>
                    </div>
                `).join("")}
            </div>
        </div>

        <div class="result-columns">
            <div class="result-panel">
                <h3>✓ Confirmed details</h3>
                ${createItems(project.confirmed)}
            </div>

            <div class="result-panel">
                <h3>? Unclear details</h3>
                ${createItems(project.unclear)}
            </div>

            <div class="result-panel">
                <h3>＋ Missing information</h3>
                ${missing.length
                    ? missing.map(item => `
                        <div class="result-item">
                            <span class="result-check">✦</span>
                            <div><strong>${escapeHTML(item)}</strong>
                            <small>Not identified in the original request.</small></div>
                        </div>
                    `).join("")
                    : "<p>No missing checklist categories.</p>"
                }
            </div>
        </div>

        <div class="questionnaire-card">
            <span class="tiny-label">CLIENT RESPONSE CENTRE</span>
            <h2>Complete your project details</h2>
            <p>Answer the questions below to add more information to the brief.</p>

            <div id="questionnaire-fields">
                ${project.checklist.filter(item => !item.provided).map(item => `
                    <div class="question-field">
                        <label for="answer-${categories.indexOf(
                            categories.find(c => c.title === item.title)
                        )}">${escapeHTML(item.question)}</label>
                        <textarea
                            id="answer-${categories.indexOf(
                                categories.find(c => c.title === item.title)
                            )}"
                            data-category="${escapeHTML(item.title)}"
                            placeholder="Type the client's answer here..."
                        >${escapeHTML(project.answers[item.title] || "")}</textarea>
                    </div>
                `).join("")}

                ${project.unclear.length ? `
                    <div class="question-field">
                        <label for="design-answer">
                            Please explain the design and quality expectations.
                        </label>
                        <textarea id="design-answer"
                            placeholder="Describe the client's expectations...">${escapeHTML(project.answers["Design expectations"] || "")}</textarea>
                    </div>
                ` : ""}
            </div>

            <button class="questionnaire-submit" id="update-brief">
                Update Project Brief →
            </button>

            <p id="questionnaire-message" aria-live="polite"></p>
        </div>

        <div class="questions-panel">
            <span class="tiny-label">NEXT STEP</span>
            <h3>Questions still to be confirmed</h3>
            ${questions.length
                ? questions.map((question, index) => `
                    <div class="question-item">
                        <span>${String(index + 1).padStart(2, "0")}</span>
                        <p>${escapeHTML(question)}</p>
                    </div>
                `).join("")
                : "<p>All checklist questions have answers.</p>"
            }
        </div>

        <div class="generated-brief">
            <div class="brief-heading">
                <div>
                    <span class="tiny-label">YOUR DOCUMENT</span>
                    <h2>Generated project brief</h2>
                    <p>Your findings in one editable document.</p>
                </div>
                <span class="brief-icon">▤</span>
            </div>

            <textarea id="editable-brief">${escapeHTML(brief)}</textarea>

            <div class="brief-actions">
                <span>✧ Edit before downloading.</span>
                <div class="download-actions">
                    <button id="download-brief" class="primary-button">
                        ↓ Download TXT
                    </button>
                    <button id="download-pdf" class="primary-button">
                        ↓ Download PDF
                    </button>
                </div>
            </div>
        </div>

        <p class="prototype-note">
            ✧ Preliminary rule-based analysis. Confirm findings with your client.
        </p>
    `;

    document.getElementById("update-brief").addEventListener("click", () => {
        const fields = resultBox.querySelectorAll("[data-category]");
        let added = 0;

        fields.forEach(field => {
            const answer = field.value.trim();
            const title = field.dataset.category;

            if (answer) {
                project.answers[title] = answer;

                const category = project.checklist.find(
                    item => item.title === title
                );

                if (category && !category.provided) {
                    category.provided = true;
                    added++;
                }
            }
        });

        const designAnswer = document.getElementById("design-answer");

        if (designAnswer && designAnswer.value.trim()) {
            project.answers["Design expectations"] =
                designAnswer.value.trim();
        }

        if (added === 0 && !project.answers["Design expectations"]) {
            document.getElementById("questionnaire-message").textContent =
                "Please enter at least one answer before updating.";
            return;
        }

        renderProject();
        document.getElementById("analysis-results").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });

    document.getElementById("download-brief").addEventListener("click", () => {
        const content = document.getElementById("editable-brief").value;
        const file = new Blob([content], {
            type: "text/plain;charset=utf-8"
        });

        const url = URL.createObjectURL(file);
        const link = document.createElement("a");

        link.href = url;
        link.download = "BriefReady_Project_Brief.txt";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    });

    document.getElementById("download-pdf").addEventListener("click", () => {
        const content = document.getElementById("editable-brief").value;
        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            alert("Please allow pop-ups and try again.");
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>BriefReady Project Brief</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        color: #202747;
                        padding: 40px;
                        line-height: 1.8;
                    }
                    h1 { color: #5269d9; }
                    .document {
                        white-space: pre-wrap;
                        overflow-wrap: anywhere;
                        font-size: 13px;
                    }
                    @media print { body { padding: 15px; } }
                </style>
            </head>
            <body>
                <h1>BriefReady</h1>
                <p>PROJECT BRIEF DOCUMENT</p>
                <hr>
                <div class="document">${escapeHTML(content)}</div>
            </body>
            </html>
        `);

        printWindow.document.close();
        printWindow.focus();
        printWindow.onload = () => printWindow.print();
    });

    resultBox.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}