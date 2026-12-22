// Turns an existing account into an admin: node server/scripts/make-admin.js you@example.com
require('dotenv').config();
const mongoose = require('mongoose');
const { findByEmail } = require('../utils/users');

(async () => {
    if (!process.env.DB_URL) throw new Error('Set DB_URL first');
    await mongoose.connect(process.env.DB_URL);
    const user = await findByEmail(process.argv[2]);
    if (!user) throw new Error('No account with that email');
    user.userType = 'admin';
    await user.save();
    console.log(`${user.email} is now an admin`);
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
