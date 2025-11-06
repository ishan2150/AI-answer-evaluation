// Switch views
const studentBtn = document.getElementById("studentBtn");
const teacherBtn = document.getElementById("teacherBtn");
const studentSection = document.getElementById("studentSection");
const teacherSection = document.getElementById("teacherSection");

studentBtn.onclick = () => switchView("student");
teacherBtn.onclick = () => switchView("teacher");

function switchView(view) {
  if (view === "student") {
    studentSection.classList.remove("hidden");
    teacherSection.classList.add("hidden");
    studentBtn.classList.add("active");
    teacherBtn.classList.remove("active");
  } else {
    teacherSection.classList.remove("hidden");
    studentSection.classList.add("hidden");
    teacherBtn.classList.add("active");
    studentBtn.classList.remove("active");
  }
}

// Student logic
const studentLogin = document.getElementById("studentLogin");
const studentPanel = document.getElementById("studentPanel");
const questionList = document.getElementById("questionList");
const answerFields = document.getElementById("answerFields");
const answerForm = document.getElementById("answerForm");
const submittedMsg = document.getElementById("submittedMsg");
const stuLogout = document.getElementById("stuLogout");

let currentStudent = null;

studentLogin.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("studentName").value.trim();
  const enroll = document.getElementById("enrollment").value.trim();
  if (!name || !enroll) return alert("Please fill all fields");
  currentStudent = { name, enroll };
  studentLogin.classList.add("hidden");
  studentPanel.classList.remove("hidden");
  loadQuestions();
});

stuLogout.addEventListener("click", () => {
  currentStudent = null;
  studentPanel.classList.add("hidden");
  studentLogin.classList.remove("hidden");
});

function loadQuestions() {
  const questions = JSON.parse(localStorage.getItem("questions") || "[]");
  questionList.innerHTML = "";
  answerFields.innerHTML = "";
  if (questions.length === 0) {
    questionList.innerHTML = "<p>No questions uploaded yet.</p>";
    return;
  }
  questions.forEach((q, i) => {
    const div = document.createElement("div");
    div.textContent = `${i + 1}. ${q}`;
    questionList.appendChild(div);

    const textarea = document.createElement("textarea");
    textarea.placeholder = `Answer for Q${i + 1}`;
    textarea.required = true;
    answerFields.appendChild(textarea);
  });
}

answerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const questions = JSON.parse(localStorage.getItem("questions") || "[]");
  const answers = Array.from(answerFields.querySelectorAll("textarea")).map(
    (t, i) => ({ question: questions[i], answer: t.value.trim() })
  );
  const subs = JSON.parse(localStorage.getItem("submissions") || "[]");
  subs.push({
    student: currentStudent,
    answers,
    marks: null,
  });
  localStorage.setItem("submissions", JSON.stringify(subs));
  submittedMsg.classList.remove("hidden");
  answerForm.reset();
});

// Teacher logic
const teacherLogin = document.getElementById("teacherLogin");
const teacherPanel = document.getElementById("teacherPanel");
const questionInput = document.getElementById("questionInput");
const uploadQuestions = document.getElementById("uploadQuestions");
const submissionsDiv = document.getElementById("submissions");
const logoutTeacher = document.getElementById("logoutTeacher");

teacherLogin.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("teacherUser").value;
  const pass = document.getElementById("teacherPass").value;
  if (user === "admin" && pass === "1234") {
    teacherLogin.classList.add("hidden");
    teacherPanel.classList.remove("hidden");
    renderSubmissions();
  } else {
    alert("Invalid credentials!");
  }
});

uploadQuestions.addEventListener("click", () => {
  const text = questionInput.value.trim();
  if (!text) return alert("Enter questions!");
  const questions = text.split("\n").filter((q) => q.trim() !== "");
  localStorage.setItem("questions", JSON.stringify(questions));
  alert("Questions uploaded!");
  questionInput.value = "";
});

logoutTeacher.onclick = () => {
  teacherPanel.classList.add("hidden");
  teacherLogin.classList.remove("hidden");
};

function renderSubmissions() {
  const subs = JSON.parse(localStorage.getItem("submissions") || "[]");
  submissionsDiv.innerHTML = "";
  if (subs.length === 0) {
    submissionsDiv.innerHTML = "<p>No submissions yet.</p>";
    return;
  }
  subs.forEach((s, index) => {
    const div = document.createElement("div");
    div.className = "submission";
    div.innerHTML = `
      <strong>${s.student.name}</strong> (${s.student.enroll})
      ${s.answers
        .map(
          (a, i) =>
            `<p><b>Q${i + 1}:</b> ${a.question}<br><b>Ans:</b> ${a.answer}</p>`
        )
        .join("")}
      <div class="flex">
        <button class="evaluate" data-index="${index}"> Evaluate</button>
      </div>
    `;
    submissionsDiv.appendChild(div);
  });

  document.querySelectorAll(".evaluate").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const idx = e.target.dataset.index;
      openInChatGPT(idx);
    });
  });

  document.querySelectorAll(".saveMark").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const idx = e.target.dataset.index;
      const markInput = e.target.parentNode.querySelector(".mark-field");
      saveMarks(idx, markInput.value);
    });
  });
}

function saveMarks(index, marks) {
  const subs = JSON.parse(localStorage.getItem("submissions") || "[]");
  if (!subs[index]) return;
  const mark = Number(marks);
  if (isNaN(mark) || mark < 0 || mark > 5)
    return alert("Enter a valid mark (0–5)");
  subs[index].marks = mark;
  localStorage.setItem("submissions", JSON.stringify(subs));
  alert("Marks saved!");
}

function openInChatGPT(index) {
  const subs = JSON.parse(localStorage.getItem("submissions") || "[]");
  const sub = subs[index];
  if (!sub) return;
  const prompt = buildPrompt(sub);
  const url = `https://chat.openai.com/?q=${encodeURIComponent(prompt)}`;
  window.open(url, "_blank");
}

function buildPrompt(sub) {
  let text = `Evaluate this student's answers and give a mark out of 5 for overall performance:\n\n`;
  text += `Student: ${sub.student.name} (${sub.student.enroll})\n\n`;
  sub.answers.forEach((a, i) => {
    text += `Q${i + 1}: ${a.question}\nAnswer: ${a.answer}\n\n`;
  });
  text += `Give an overall score out of 5`;
  return text;
}

