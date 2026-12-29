const form = document.getElementById("course-form");
const formHeading = document.getElementById("form-heading");
const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const editingIdInput = document.getElementById("editing-id");
const toastEl = document.getElementById("toast");
const gridEl = document.getElementById("courses-grid");
const searchInput = document.getElementById("search-input");
const categoryPills = document.getElementById("category-pills");
const healthPill = document.getElementById("health-pill");

const statCourses = document.getElementById("stat-courses");
const statEnrolled = document.getElementById("stat-enrolled");
const statAvgPrice = document.getElementById("stat-avg-price");

let activeCategory = "";

function setToast(msg) {
  toastEl.textContent = msg;
}

async function checkHealth() {
  try {
    const res = await fetch("/api/health");
    const data = await res.json();
    if (res.ok && data.database === "connected") {
      healthPill.textContent = "API Online · MongoDB Connected";
      healthPill.className = "pill pill-ok";
    } else {
      healthPill.textContent = `API Online · DB ${data.database || "disconnected"}`;
      healthPill.className = "pill pill-warn";
    }
  } catch {
    healthPill.textContent = "API Offline";
    healthPill.className = "pill pill-warn";
  }
}

async function loadCourses() {
  try {
    const params = new URLSearchParams();
    if (activeCategory) params.set("category", activeCategory);
    if (searchInput.value.trim()) params.set("search", searchInput.value.trim());

    const qs = params.toString() ? `?${params.toString()}` : "";
    const res = await fetch(`/api/courses${qs}`);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Could not fetch courses");
    }

    const courses = await res.json();
    updateStats(courses);
    renderGrid(courses);
  } catch (err) {
    gridEl.innerHTML = `<div class="empty">${err.message}</div>`;
  }
}

function updateStats(courses) {
  statCourses.textContent = courses.length;
  const totalEnrolled = courses.reduce((sum, c) => sum + (Number(c.enrolledStudents) || 0), 0);
  statEnrolled.textContent = totalEnrolled;
  const avg =
    courses.length > 0
      ? courses.reduce((sum, c) => sum + (Number(c.price) || 0), 0) / courses.length
      : 0;
  statAvgPrice.textContent = `$${avg.toFixed(2)}`;
}

function renderGrid(courses) {
  gridEl.innerHTML = "";
  if (!courses.length) {
    gridEl.innerHTML = '<div class="empty">No courses match your filter yet. Publish one from the sidebar.</div>';
    return;
  }

  courses.forEach((course) => {
    const card = document.createElement("article");
    card.className = "course-card";

    const top = document.createElement("div");
    top.className = "card-top";

    const cat = document.createElement("span");
    cat.className = "cat-tag";
    cat.textContent = course.category;

    const price = document.createElement("span");
    price.className = "price-tag";
    price.textContent = `$${Number(course.price).toFixed(2)}`;

    top.appendChild(cat);
    top.appendChild(price);

    const title = document.createElement("h3");
    title.textContent = course.title;

    const desc = document.createElement("p");
    desc.textContent = course.description;

    const meta = document.createElement("div");
    meta.className = "meta-line";
    meta.innerHTML = `<span>By ${escapeHtml(course.instructorName)}</span><span>${course.enrolledStudents} enrolled</span>`;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const enrollBtn = document.createElement("button");
    enrollBtn.className = "btn btn-enroll";
    enrollBtn.textContent = "+ Enroll";
    enrollBtn.onclick = () => enrollStudent(course._id);

    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-ghost";
    editBtn.textContent = "Edit";
    editBtn.onclick = () => startEdit(course);

    const delBtn = document.createElement("button");
    delBtn.className = "btn btn-danger";
    delBtn.textContent = "Delete";
    delBtn.onclick = () => removeCourse(course._id);

    actions.appendChild(enrollBtn);
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    card.appendChild(top);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(meta);
    card.appendChild(actions);
    gridEl.appendChild(card);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function startEdit(course) {
  editingIdInput.value = course._id;
  document.getElementById("title").value = course.title;
  document.getElementById("description").value = course.description;
  document.getElementById("instructorName").value = course.instructorName;
  document.getElementById("price").value = course.price;
  document.getElementById("enrolledStudents").value = course.enrolledStudents;
  document.getElementById("category").value = course.category;

  formHeading.textContent = "Edit Course";
  submitBtn.textContent = "Save Changes";
  cancelEditBtn.classList.remove("hidden");
  setToast(`Editing "${course.title}"`);
}

function resetForm() {
  form.reset();
  editingIdInput.value = "";
  formHeading.textContent = "Publish Course";
  submitBtn.textContent = "Create Course";
  cancelEditBtn.classList.add("hidden");
}

cancelEditBtn.addEventListener("click", () => {
  resetForm();
  setToast("");
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    title: document.getElementById("title").value.trim(),
    description: document.getElementById("description").value.trim(),
    instructorName: document.getElementById("instructorName").value.trim(),
    price: Number(document.getElementById("price").value),
    category: document.getElementById("category").value,
  };

  const enrolledInput = document.getElementById("enrolledStudents").value;
  if (enrolledInput !== "") {
    payload.enrolledStudents = Number(enrolledInput);
  }

  const editId = editingIdInput.value;
  const endpoint = editId ? `/api/courses/${editId}` : "/api/courses";
  const method = editId ? "PUT" : "POST";

  const res = await fetch(endpoint, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    resetForm();
    setToast(editId ? "Course updated!" : "Course published!");
    loadCourses();
  } else {
    const err = await res.json();
    setToast(err.error || "Action failed");
  }
});

async function enrollStudent(id) {
  const res = await fetch(`/api/courses/${id}/enroll`, { method: "PATCH" });
  if (res.ok) {
    setToast("Enrolled +1 student");
    loadCourses();
  }
}

async function removeCourse(id) {
  const res = await fetch(`/api/courses/${id}`, { method: "DELETE" });
  if (res.ok) {
    setToast("Course deleted");
    loadCourses();
  }
}

categoryPills.addEventListener("click", (e) => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  categoryPills.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  btn.classList.add("active");
  activeCategory = btn.dataset.cat;
  loadCourses();
});

searchInput.addEventListener("input", loadCourses);

checkHealth();
loadCourses();
