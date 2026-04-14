const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// --- In-Memory Data Store ---
let users = [
  {id:"emp1",name:"Arjun Mehta",email:"arjun@college.edu",pw:"arjun123",role:"employee",av:"AM"},
  {id:"emp2",name:"Priya Sharma",email:"priya@college.edu",pw:"priya123",role:"employee",av:"PS"},
  {id:"admin1",name:"Dr. Rakesh Gupta",email:"admin@college.edu",pw:"admin123",role:"admin",av:"RG"}
];

let expenses = [
  {id:"e1",title:"Flight to Mumbai",cat:"Travel",amt:8500,date:"2026-04-10",status:"approved",desc:"Business trip",uid:"emp1",comment:"Approved.",receipt:"boarding_pass.pdf"},
  {id:"e2",title:"Team Lunch",cat:"Food & Dining",amt:2400,date:"2026-04-09",status:"approved",desc:"Sprint demo lunch",uid:"emp1",receipt:"lunch_bill.jpg"},
  {id:"e3",title:"A4 Printer Paper",cat:"Office Supplies",amt:650,date:"2026-04-08",status:"rejected",desc:"Department printer",uid:"emp1",comment:"Use existing stock.",receipt:"invoice.pdf"},
  {id:"e4",title:"Figma License",cat:"Software",amt:1200,date:"2026-04-07",status:"pending",desc:"Monthly Figma sub",uid:"emp2",receipt:"figma.pdf"},
];

let budget = { total: '', cats: {} };
let spendLogs = [];
let flatData = { members: [], poolExpenses: [] };

// --- Routes ---
// Users
app.get('/api/users', (req, res) => {
  const usersObj = {};
  users.forEach(u => usersObj[u.id] = { id: u.id, name: u.name, email: u.email, pw: u.pw, role: u.role, av: u.av });
  res.json(usersObj);
});

// Signup
app.post('/api/signup', (req, res) => {
  const { name, email, pw, role } = req.body;
  if(!name || !email || !pw) return res.json({success:false, message:"Missing fields"});
  const existing = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  if (existing) {
    return res.json({ success: false, message: 'Email already exists' });
  }
  const id = 'u' + Date.now().toString(36);
  const initials = name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();
  const newUser = { id, name, email, pw, role: role || 'employee', av: initials };
  users.push(newUser);
  res.json({ success: true, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, av: newUser.av } });
});

// Login
app.post('/api/login', (req, res) => {
  const { email, pw } = req.body;
  const user = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase() && u.pw === pw);
  if (user) {
    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role, av: user.av } });
  } else {
    res.json({ success: false });
  }
});

// Expenses
app.get('/api/expenses', (req, res) => {
  res.json([...expenses].reverse());
});

app.post('/api/expenses', (req, res) => {
  const newExpense = req.body;
  expenses.push(newExpense);
  res.json(newExpense);
});

app.put('/api/expenses/:id', (req, res) => {
  const idx = expenses.findIndex(e => e.id === req.params.id);
  if(idx > -1) {
    expenses[idx] = { ...expenses[idx], ...req.body };
    res.json(expenses[idx]);
  } else res.json({});
});

app.delete('/api/expenses/:id', (req, res) => {
  expenses = expenses.filter(e => e.id !== req.params.id);
  res.json({ success: true });
});

app.put('/api/expenses/:id/status', (req, res) => {
  const { status, comment } = req.body;
  const idx = expenses.findIndex(e => e.id === req.params.id);
  if(idx > -1) {
    expenses[idx].status = status;
    expenses[idx].comment = comment;
    res.json(expenses[idx]);
  } else res.json({});
});

// Budget
app.get('/api/budget', (req, res) => {
  res.json(budget || { total: '', cats: {} });
});

app.post('/api/budget', (req, res) => {
  budget = { total: req.body.total, cats: req.body.cats };
  res.json(budget);
});

// SpendLog
app.get('/api/spendlogs', (req, res) => {
  res.json([...spendLogs].reverse());
});

app.post('/api/spendlogs', (req, res) => {
  spendLogs.push(req.body);
  res.json(req.body);
});

// FlatData
app.get('/api/flatdata', (req, res) => {
  res.json(flatData || { members: [], poolExpenses: [] });
});

app.post('/api/flatdata', (req, res) => {
  flatData = { members: req.body.members, poolExpenses: req.body.poolExpenses };
  res.json(flatData);
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('Server running on port ' + PORT + ' with In-Memory DB');
});
