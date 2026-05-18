const express = require('express')
const fs = require('fs')
const morgan = require('morgan')
const app = express()

app.use(express.json())

morgan.token('body', (req) => {
  if (req.method !== 'POST') {
    return ''
  }

  return JSON.stringify(req.body)
})

app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'))

let persons = JSON.parse(fs.readFileSync('./db.json', 'utf8'))

const saveToDb = () => {
  fs.writeFileSync('./db.json', JSON.stringify(persons, null, 4))
}

// Route: GET / (optional)
app.get('/', (req, res) => {
  res
    .status(200)
    .type('application/json')
    .send(JSON.stringify(persons, null, 2)) // pretty print
})

// Route: GET /api/persons
app.get('/api/persons', (req, res) => {
  res
    .status(200)
    .type('application/json')
    .send(JSON.stringify(persons, null, 2)) // pretty print
})

// Route: GET /persons
app.get('/persons', (req, res) => {
  res
    .status(200)
    .type('application/json')
    .send(JSON.stringify(persons, null, 2)) // pretty print
})

// Route: GET /info
app.get('/info', (req, res) => {
  const count = persons.length;
  const time = new Date().toString();
  res.send(`Phonebook has info for ${count} people\n\n${time}`);
})

// Route: GET /api/persons/:id
app.get('/api/persons/:id', (req, res) => {
  const id = req.params.id;
  const person = persons.find(p => p.id === id);
  
  if (person) {
    res.json(person);
  } else {
    res.status(404).json({ error: 'Person not found' });
  }
})

// Route: DELETE /api/persons/:id
app.delete('/api/persons/:id', (req, res) => {
  const id = req.params.id;
  const index = persons.findIndex(p => p.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Person not found' });
  }
  
  const deletedPerson = persons.splice(index, 1)[0];
  saveToDb();
  
  res.json({ 
    message: 'Person deleted successfully',
    deletedPerson: deletedPerson
  });
})

// Route: POST /api/persons
app.post('/api/persons', (req, res) => {
  const { name, number } = req.body;

  if (!name || !number) {
    return res.status(400).json({ error: 'name or number missing' });
  }

  const existingPerson = persons.find(p => p.name === name);
  if (existingPerson) {
    return res.status(400).json({ error: 'name must be unique' });
  }

  const id = Math.floor(Math.random() * 1000000000).toString();
  const newPerson = { id, name, number };
  persons.push(newPerson);
  saveToDb();

  res.status(201).json(newPerson);
})

const PORT = 3005
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})