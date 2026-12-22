const User = require('../models/user');

const isText = (value) => typeof value === 'string' && value.trim() !== '';

// Exact, case-insensitive email match. The email is escaped so that input such
// as ".*" can't match somebody else's account.
const findByEmail = (email) => {
    if (!isText(email)) return Promise.resolve(null);
    const escaped = email.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return User.findOne({ email: { $regex: `^${escaped}$`, $options: 'i' } });
};

// The mobile app needs `password` to be a string, so it is blanked, not removed.
const publicUser = (user) => ({ ...user.toObject(), password: '' });

module.exports = { isText, findByEmail, publicUser };
