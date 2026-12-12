const STORAGE_KEY = "classmates-list";

const studentsGrid = document.querySelector("#studentsGrid");
const template = document.querySelector("#studentTemplate");
const dialog = document.querySelector("#studentDialog");
const form = document.querySelector("#studentForm");
const searchInput = document.querySelector("#searchInput");

let students = loadStudents();

function loadStudents() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join("");
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = students.filter(student =>
    [student.name, student.contact, student.interest]
      .join(" ")
      .toLowerCase()
      .includes(query)
  );

  studentsGrid.replaceChildren();

  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = students.length
      ? "Hech narsa topilmadi"
      : "Ro'yxat bo'sh. Birinchi odamerni qo'shing.";
    studentsGrid.append(empty);
    return;
  }

  filtered.forEach(student => {
    const fragment = template.content.cloneNode(true);
    fragment.querySelector(".avatar").textContent = initials(student.name);
    fragment.querySelector(".name").textContent = student.name;
    fragment.querySelector(".interest").textContent = student.interest || "Qiziqish ko'rsatilmagan";
    fragment.querySelector(".contact").textContent = student.contact || "Aloqa ko'rsatilmagan";

    const deleteButton = fragment.querySelector(".delete");
    deleteButton.addEventListener("click", () => {
      students = students.filter(item => item.id !== student.id);
      saveStudents();
      render();
    });

    studentsGrid.append(fragment);
  });
}

document.querySelector("#openForm").addEventListener("click", () => dialog.showModal());
document.querySelector("#closeForm").addEventListener("click", () => dialog.close());
searchInput.addEventListener("input", render);

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  students.unshift({
    id: crypto.randomUUID(),
    name: data.get("name").trim(),
    contact: data.get("contact").trim(),
    interest: data.get("interest").trim()
  });
  saveStudents();
  form.reset();
  dialog.close();
  render();
});

dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

render();
