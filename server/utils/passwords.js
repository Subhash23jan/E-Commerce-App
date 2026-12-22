const bcrypt = require('bcrypt');

const ROUNDS = 10;
const isHashed = (value) => /^\$2[aby]\$\d{2}\$.{53}$/.test(value || '');
const hashPassword = (plain) => bcrypt.hash(plain, ROUNDS);

// Checks a password. Accounts created before hashing was added still hold plain
// text, so a correct login on one of those replaces it with a hash.
const verifyPassword = async (user, plain) => {
    if (!user || typeof plain !== 'string') return false;
    if (isHashed(user.password)) return bcrypt.compare(plain, user.password);
    if (user.password !== plain) return false;
    const hashed = await hashPassword(plain);
    await user.constructor.updateOne({ _id: user._id }, { password: hashed });
    user.password = hashed;
    return true;
};

module.exports = { isHashed, hashPassword, verifyPassword };
