const dns = require('dns')
require('dotenv').config()

// Override DNS before loading mongoose — local DNS cannot resolve MongoDB hostnames
dns.setServers(['8.8.8.8', '8.8.4.4'])
const originalLookup = dns.lookup.bind(dns)
dns.lookup = function(hostname, options, callback) {
  if (typeof options === 'function') {
    callback = options
    options = {}
  }
  if (typeof options === 'number') {
    options = { family: options }
  }
  dns.resolve4(hostname, (err, addresses) => {
    if (err) return originalLookup(hostname, options, callback)
    if (options.all) {
      callback(null, addresses.map(addr => ({ address: addr, family: 4 })))
    } else {
      callback(null, addresses[0], 4)
    }
  })
}

const mongoose = require('mongoose')

if (process.argv.length < 3) {
  console.log('give password as argument')
  process.exit(1)
}

const password = process.argv[2]
const url = `mongodb+srv://${process.env.MONGODB_USER}:${password}@${process.env.MONGODB_CLUSTER}/phonebookApp?retryWrites=true&w=majority&appName=Cluster0`

mongoose.set('strictQuery', false)

mongoose.connect(url)
  .then(() => console.log('connected to MongoDB'))
  .catch(err => {
    console.error('error connecting to MongoDB:', err.message)
    process.exit(1)
  })

const personSchema = new mongoose.Schema({
  name: String,
  number: String,
})

const Person = mongoose.model('Person', personSchema)

if (process.argv.length === 3) {
  Person.find({}).then(persons => {
    console.log('phonebook:')
    persons.forEach(person => {
      console.log(`${person.name} ${person.number}`)
    })
    mongoose.connection.close()
  })
} else {
  const name = process.argv[3]
  const number = process.argv[4]

  const person = new Person({ name, number })

  person.save().then(() => {
    console.log(`added ${name} number ${number} to phonebook`)
    mongoose.connection.close()
  })
}
