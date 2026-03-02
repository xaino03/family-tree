let members = JSON.parse(localStorage.getItem("familyTree")) || [];
let editingId = null;

const form = document.getElementById("memberForm");
const tree = document.getElementById("tree");
const details = document.getElementById("details");
const fatherSelect = document.getElementById("father");
const motherSelect = document.getElementById("mother");

function save() {
  localStorage.setItem("familyTree", JSON.stringify(members));
}

function updateParentDropdowns() {
  fatherSelect.innerHTML = '<option value="">Select Father</option>';
  motherSelect.innerHTML = '<option value="">Select Mother</option>';

  members.forEach(member => {
    if (member.gender === "Male") {
      fatherSelect.innerHTML += `<option value="${member.id}">${member.name}</option>`;
    }
    if (member.gender === "Female") {
      motherSelect.innerHTML += `<option value="${member.id}">${member.name}</option>`;
    }
  });
}

form.addEventListener("submit", function(e) {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const gender = document.getElementById("gender").value;
  const dob = document.getElementById("dob").value;
  const fatherId = fatherSelect.value || null;
  const motherId = motherSelect.value || null;

  if (editingId) {
    const member = members.find(m => m.id === editingId);
    member.name = name;
    member.gender = gender;
    member.dob = dob;
    member.fatherId = fatherId;
    member.motherId = motherId;
    editingId = null;
  } else {
    members.push({
      id: Date.now().toString(),
      name,
      gender,
      dob,
      fatherId,
      motherId
    });
  }

  save();
  form.reset();
  render();
});

function render() {
  tree.innerHTML = "";

  const roots = members.filter(m => !m.fatherId && !m.motherId);

  roots.forEach(root => {
    tree.appendChild(createNode(root));
  });

  updateParentDropdowns();
}

function createNode(member) {
  const li = document.createElement("li");

  const nameSpan = document.createElement("span");
  nameSpan.textContent = member.name;
  nameSpan.className = "member-name";
  nameSpan.onclick = () => showDetails(member.id);
  li.appendChild(nameSpan);

  const editBtn = document.createElement("button");
  editBtn.textContent = "Edit";
  editBtn.onclick = () => editMember(member.id);
  li.appendChild(editBtn);

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete";
  deleteBtn.onclick = () => deleteMember(member.id);
  li.appendChild(deleteBtn);

  const children = members.filter(m =>
    m.fatherId === member.id || m.motherId === member.id
  );

  if (children.length > 0) {
    const ul = document.createElement("ul");
    children.forEach(child => {
      ul.appendChild(createNode(child));
    });
    li.appendChild(ul);
  }

  return li;
}

function showDetails(id) {
  const member = members.find(m => m.id === id);
  if (!member) return;

  const father = members.find(m => m.id === member.fatherId);
  const mother = members.find(m => m.id === member.motherId);

  const children = members.filter(m =>
    m.fatherId === id || m.motherId === id
  );

  const siblings = members.filter(m =>
    m.id !== id &&
    (
      (member.fatherId && m.fatherId === member.fatherId) ||
      (member.motherId && m.motherId === member.motherId)
    )
  );

  details.innerHTML = `
    <p><strong>Name:</strong> ${member.name}</p>
    <p><strong>Gender:</strong> ${member.gender}</p>
    <p><strong>DOB:</strong> ${member.dob || "N/A"}</p>
    <p><strong>Father:</strong> ${father ? father.name : "N/A"}</p>
    <p><strong>Mother:</strong> ${mother ? mother.name : "N/A"}</p>
    <p><strong>Children:</strong> ${children.length ? children.map(c => c.name).join(", ") : "None"}</p>
    <p><strong>Siblings:</strong> ${siblings.length ? siblings.map(s => s.name).join(", ") : "None"}</p>
  `;
}

function editMember(id) {
  const member = members.find(m => m.id === id);
  if (!member) return;

  document.getElementById("name").value = member.name;
  document.getElementById("gender").value = member.gender;
  document.getElementById("dob").value = member.dob;
  fatherSelect.value = member.fatherId || "";
  motherSelect.value = member.motherId || "";

  editingId = id;
}

function deleteMember(id) {
  members = members.filter(m => m.id !== id);

  members.forEach(m => {
    if (m.fatherId === id) m.fatherId = null;
    if (m.motherId === id) m.motherId = null;
  });

  save();
  render();
  details.innerHTML = "Click a member to view details";
}

render();