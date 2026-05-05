const API = "http://localhost:5000/polls";

// Add option field
function addOption() {
  const input = document.createElement("input");
  input.placeholder = "Option";
  document.getElementById("options").appendChild(input);
}

// Create poll
async function createPoll() {
  const question = document.getElementById("question").value;
  const inputs = document.querySelectorAll("#options input");

  const options = Array.from(inputs).map(i => i.value);

  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, options })
  });

  loadPolls();
}

// Load polls
async function loadPolls() {
  const res = await fetch(API);
  const polls = await res.json();

  const container = document.getElementById("polls");
  container.innerHTML = "";
   if (polls.length === 0) {
    container.innerHTML = "<p style='color:white;text-align:center;'>No polls yet. Create one!</p>";
    return;
  }
  polls.forEach(poll => {
    const div = document.createElement("div");
    div.className = "poll";

    let html = `<h3>${poll.question}</h3>`;

    poll.options.forEach((opt, i) => {
      html += `<button onclick="vote('${poll.id}', ${i})">${opt.text}</button>`;
    });

    html += `<button onclick="deletePoll('${poll.id}')">Delete</button>`;
    html += `<div id="res-${poll.id}"></div>`;

    div.innerHTML = html;
    container.appendChild(div);
  });
}

// Vote
async function vote(id, index) {
  if (localStorage.getItem(id)) {
    alert("Already voted!");
    return;
  }

  await fetch(`${API}/${id}/vote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ optionIndex: index })
  });

  localStorage.setItem(id, true);
  showResults(id);
}

// Show results
async function showResults(id) {
  const res = await fetch(`${API}/${id}/results`);
  const data = await res.json();

  let html = `<p>Total Votes: ${data.totalVotes}</p>`;

  data.results.forEach(r => {
    html += `
      <div>
        ${r.text} (${r.votes})
        <div class="bar" style="width:${r.percentage}%">
          ${r.percentage}%
        </div>
      </div>
    `;
  });

  document.getElementById(`res-${id}`).innerHTML = html;
}
``
// Delete
async function deletePoll(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  loadPolls();
}

// Initial load
loadPolls();