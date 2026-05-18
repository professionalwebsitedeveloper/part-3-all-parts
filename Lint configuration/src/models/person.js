const dns = require('dns')

// Override DNS before loading mongoose — local DNS may fail to resolve MongoDB SRV hostnames
dns.setServers(['8.8.8.8', '8.8.4.4'])
const originalLookup = dns.lookup.bind(dns)
dns.lookup = function (hostname, options, callback) {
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

mongoose.set('strictQuery', false)

const url = process.env.MONGODB_URI

console.log('connecting to', url)

mongoose.connect(url)
  .then(() => {
    console.log('connected to MongoDB')
  })
  .catch(error => {
    console.log('error connecting to MongoDB:', error.message)
  })

const personSchema = new mongoose.Schema({
  name: {
    type: String,
    minLength: 3,
    required: true,
  },
  number: {
    type: String,
    required: true,
    minLength: 8,
    validate: {
      validator: function (v) {
        return /^\d{2,3}-\d+$/.test(v)
      },
      message: props => `${props.value} is not a valid phone number! Must be formatted as XX-XXXXXX or XXX-XXXXXX (digits, separated by '-').`
    },
  },
})

personSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  }
})

module.exports = mongoose.model('Person', personSchema)
