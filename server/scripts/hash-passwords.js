// Hashes every password still stored as plain text. Safe to run more than once:
// node server/scripts/hash-passwords.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/user');
const { isHashed, hashPassword } = require('../utils/passwords');

(async () => {
    if (!process.env.DB_URL) throw new Error('Set DB_URL first');
    await mongoose.connect(process.env.DB_URL);
    let count = 0;
    for await (const user of User.find()) {
        if (!user.password || isHashed(user.password)) continue;
        // Matching on the old value skips anyone who changes it meanwhile.
        const result = await User.updateOne({ _id: user._id, password: user.password }, { password: await hashPassword(user.password) });
        count += result.modifiedCount;
    }
    console.log(`Hashed ${count} password(s)`);
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
