const bcrypt = require('bcrypt')


async function hashed(origin) {
    return bcrypt.hash(origin,10)
}

async function compare(origin,hashedpass) {
    return bcrypt.compare(origin,hashedpass)   
}

module.exports = {hashed,compare}