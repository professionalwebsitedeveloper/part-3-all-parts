const express = require('express')
const app = express()

const persons = [
    { 
      "id": "1",
      "name": "Arto Hellas", 
      "number": "040-123456"
    },
    { 
      "id": "2",
      "name": "Ada Lovelace", 
      "number": "39-44-5323523"
    },
    { 
      "id": "3",
      "name": "Dan Abramov", 
      "number": "12-43-234345"
    },
    { 
      "id": "4",
      "name": "Mary Poppendieck", 
      "number": "39-23-6423122"
    },

    { 
      "id": "5",
      "name": "chuol damai", 
      "number": "0797802208"
    }
]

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

const PORT = 3003
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})