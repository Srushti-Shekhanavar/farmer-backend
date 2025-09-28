const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;
const SECRET = "secret123"; // In production, use env vars

const users = [];

app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;
  if (users.find((u) => u.email === email)) {
    return res.status(400).json({ msg: "Email already exists" });
  }
  users.push({ name, email, password });
  res.json({ msg: "User registered" });
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ msg: "Invalid credentials" });

  const token = jwt.sign({ email: user.email }, SECRET, { expiresIn: "1h" });
  res.json({ token });
});

function auth(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ msg: "No token" });

  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ msg: "Invalid token" });
  }
}

app.post("/api/sensor", auth, (req, res) => {
  const { moisture, ph, temp } = req.body;
  const advice = [];

  if (moisture < 30) advice.push("Irrigate your crops");
  if (ph < 6) advice.push("Soil too acidic, consider lime treatment");
  if (temp > 35) advice.push("High temp detected. Use shade nets");

  if (advice.length === 0) advice.push("Conditions look good!");

  res.json({ advice });
});

app.post("/api/query", auth, (req, res) => {
  const { question } = req.body;
  res.json({ answer: `This is a placeholder answer for: "${question}"` });
});

app.post("/api/weather", auth, (req, res) => {
  const { rain, wind } = req.body;
  const alerts = [];

  if (rain > 100) alerts.push("Heavy rainfall expected. Prepare drainage.");
  if (wind > 60) alerts.push("Strong winds alert. Secure your greenhouse.");
  if (alerts.length === 0) alerts.push("Weather looks fine!");

  res.json({ alerts });
});

app.listen(PORT, () => console.log(`🚀 Backend running at http://localhost:${PORT}`));
