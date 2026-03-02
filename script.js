document.addEventListener("DOMContentLoaded", function () {

let members = []
let editingId = null

const form = document.getElementById("memberForm")
const treeDiv = document.getElementById("tree")
const detailsDiv = document.getElementById("details")
const fatherSelect = document.getElementById("father")
const motherSelect = document.getElementById("mother")

// Load from localStorage
const saved = localStorage.getItem("family")
if (saved) {
  members = JSON.parse(saved)
}
render()

form.addEventListener("submit", function (e) {
  e.preventDefault()

  const memberData = {
    id: editingId ? editingId : Date.now().toString(),
    name: document.getElementById("name").value,
    gender: document.getElementById("gender").value,
    dob: document.getElementById("dob").value,
    fatherId: fatherSelect.value || null,
    motherId: motherSelect.value || null
  }

  if (editingId) {
    members = members.map(m => m.id === editingId ? memberData : m)
    editingId = null
  } else {
    members.push(memberData)
  }

  save()
  form.reset()
  render()
})

function save() {
  localStorage.setItem("family", JSON.stringify(members))
}

function render() {
  updateParentOptions()
  renderTree()
}

function updateParentOptions() {
  fatherSelect.innerHTML = '<option value="">Select Father</option>'
  motherSelect.innerHTML = '<option value="">Select Mother</option>'

  members.forEach(m => {
    fatherSelect.innerHTML += `<option value="${m.id}">${m.name}</option>`
    motherSelect.innerHTML += `<option value="${m.id}">${m.name}</option>`
  })
}

function renderTree() {
  treeDiv.innerHTML = ""

  const roots = members.filter(m => !m.fatherId && !m.motherId)

  roots.forEach(root => {
    displayMember(root, 0)
  })
}

function displayMember(member, level) {
  const div = document.createElement("div")
  div.className = "member"
  div.style.marginLeft = level * 20 + "px"
  div.innerText = member.name

  div.onclick = function () {
    showDetails(member)
  }

  treeDiv.appendChild(div)

  const children = members.filter(
    m => m.fatherId === member.id || m.motherId === member.id
  )

  children.forEach(child => displayMember(child, level + 1))
}

function showDetails(member) {
  const father = members.find(m => m.id === member.fatherId)
  const mother = members.find(m => m.id === member.motherId)

  const children = members.filter(
    m => m.fatherId === member.id || m.motherId === member.id
  )

  detailsDiv.innerHTML = `
    <p><strong>Name:</strong> ${member.name}</p>
    <p><strong>Gender:</strong> ${member.gender}</p>
    <p><strong>DOB:</strong> ${member.dob || "N/A"}</p>
    <p><strong>Father:</strong> ${father ? father.name : "N/A"}</p>
    <p><strong>Mother:</strong> ${mother ? mother.name : "N/A"}</p>
    <p><strong>Children:</strong> ${
      children.length ? children.map(c => c.name).join(", ") : "None"
    }</p>

    <button onclick="editMember('${member.id}')">Edit</button>
    <button onclick="deleteMember('${member.id}')">Delete</button>
  `
}

window.editMember = function(id) {
  const member = members.find(m => m.id === id)

  document.getElementById("name").value = member.name
  document.getElementById("gender").value = member.gender
  document.getElementById("dob").value = member.dob
  fatherSelect.value = member.fatherId || ""
  motherSelect.value = member.motherId || ""

  editingId = id
}

window.deleteMember = function(id) {
  members = members.filter(m => m.id !== id)

  // Remove parent references from children
  members = members.map(m => ({
    ...m,
    fatherId: m.fatherId === id ? null : m.fatherId,
    motherId: m.motherId === id ? null : m.motherId
  }))

  save()
  render()
  detailsDiv.innerHTML = ""
}

})