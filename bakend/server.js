const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let polls = [];

// Get all polls
app.get("/polls", (req, res) => {
  res.json(polls);
});

// Create poll
app.post("/polls", (req, res) => {
  const { question, options } = req.body;

  const poll = {
    id: Date.now().toString(),
    question,
    options: options.map(opt => ({ text: opt, votes: 0 }))
  };

  polls.push(poll);
  res.json(poll);
});

// Vote
app.post("/polls/:id/vote", (req, res) => {
  const { optionIndex } = req.body;
  const poll = polls.find(p => p.id === req.params.id);

  poll.options[optionIndex].votes++;
  res.json(poll);
});

// Delete poll
app.delete("/polls/:id", (req, res) => {
  polls = polls.filter(p => p.id !== req.params.id);
  res.json({ message: "Deleted" });
});

// Get results
app.get("/polls/:id/results", (req, res) => {
  const poll = polls.find(p => p.id === req.params.id);

  const totalVotes = poll.options.reduce((a, b) => a + b.votes, 0);

  const results = poll.options.map(opt => ({
    text: opt.text,
    votes: opt.votes,
    percentage: totalVotes === 0 ? 0 : ((opt.votes / totalVotes) * 100).toFixed(1)
  }));

  res.json({ question: poll.question, results, totalVotes });
});

app.listen(5000, () => console.log("Server running on 5000"));