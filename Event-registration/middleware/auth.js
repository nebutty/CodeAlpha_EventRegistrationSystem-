const jwt = require("jsonwebtoken");
const dotenv = require('dotenv')
const { statuscodes } = require('http-status-codes');

dotenv.config();


async function authRequired(req,res,next) {
    const header = req.headers.authorization;

    if (!header || !header.startWith('Bearer')){
        return res.status(statuscodes.UNAUTHORIZED).json({
            msg: "missing auth token"
        })
    }

    const token = headers.split(' ')[1];
    try {
        const payload = jwt.verify(token,process.env.JWT_SECRET);
        req.user = payload
        next()

    }
    catch (err) {
    return res.status(statuscodes.UNAUTHORIZED).json({ message: 'Invalid/expired token' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(statuscodes.UNAUTHORIZED).json({ message: 'No user' });
    if (req.user.role !== role && req.user.role !== 'admin') {
      return res.status(statuscodes.FORBIDDEN).json({ message: 'Forbidden: insufficient role' });
    }
    next();
  };
}

module.exports = { authRequired, requireRole };
