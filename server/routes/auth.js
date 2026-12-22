const express=require('express');
const User = require('../models/user');
const { hashPassword, verifyPassword } = require('../utils/passwords');
const { isText, findByEmail, publicUser } = require('../utils/users');
const { createToken, requireAdmin } = require('../middleware/auth');
const authRouter=express.Router();

authRouter.post('/api/user', (req, res) => {
    const { user } = req.body;
    res.json({ msg: user });
})

//user authentications

authRouter.post('/api/user/signup', async (req, res) => {
    const { name, email, password } = req.body;
    if (!isText(name) || !isText(email) || !isText(password))
        return res.status(400).json({ msg: 'name, email and password are required' });
    try {
        if (await findByEmail(email))
            return res.status(400).json({ msg: 'user alreadt exisits' });
        const user = await new User({
            email, name, password: await hashPassword(password),
        }).save();
        return res.json({ msg: 'user created successfully', user: publicUser(user) });
    } catch (e) {
        return res.status(500).json({ msg: 'something went wrong' });
    }
});
authRouter.post('/api/user/signin', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await findByEmail(email);
        if (!user)
            return res.status(400).json({ msg: 'User with this email does not exist !!' });
        if (!await verifyPassword(user, password))
            return res.status(400).json({ msg: 'Incorrect password !!' });
        return res.status(200).json({ ...publicUser(user), token: createToken(user) });
    } catch (e) {
        return res.status(500).json({ msg: 'something went wrong' });
    }
});
authRouter.delete('/api/user/delete', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await findByEmail(email);
        if (!user || user.userType !== 'user')
            return res.status(400).json({ msg: 'Something went wrong!?' });
        if (!await verifyPassword(user, password))
            return res.status(400).json({ msg: 'Incorrect password!!' });
        await user.deleteOne();
        return res.json({ msg: 'User deleted successfully!!!' });
    } catch (e) {
        return res.status(500).json({ msg: 'something went wrong' });
    }
});

// admin authentications

// Only an existing admin can add another. For the first one, use scripts/make-admin.js
authRouter.post('/api/admin/signup', requireAdmin, async (req, res) => {
    const { name, email, password } = req.body;
    if (!isText(name) || !isText(email) || !isText(password))
        return res.status(400).json({ msg: 'name, email and password are required' });
    try {
        if (await findByEmail(email))
            return res.status(400).json({ msg: 'user alreadt exisits' });
        const user = await new User({
            email, name, password: await hashPassword(password),
            userType: 'admin',
        }).save();
        return res.json({ msg: 'Admin account created successfully', user: publicUser(user) });
    } catch (e) {
        return res.status(500).json({ msg: 'something went wrong' });
    }
});
authRouter.post('/api/admin/signin', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await findByEmail(email);
        if (!user)
            return res.status(400).json({ msg: 'Admin with this email does not exist !!' });
        if (!await verifyPassword(user, password))
            return res.status(400).json({ msg: 'Incorrect password !!' });
        if (user.userType != 'admin')
            return res.status(400).json({ msg: 'You are not an admin!!' });
        return res.status(200).json({ ...publicUser(user), token: createToken(user) });
    } catch (e) {
        return res.status(500).json({ msg: 'something went wrong' });
    }
});
authRouter.delete('/api/admin/delete', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await findByEmail(email);
        if (!user || user.userType !== 'admin')
            return res.status(400).json({ msg: 'Something went wrong!?' });
        if (!await verifyPassword(user, password))
            return res.status(400).json({ msg: 'Incorrect password!!' });
        await user.deleteOne();
        return res.json({ msg: 'Admin deleted successfully!!!' });
    } catch (e) {
        return res.status(500).json({ msg: 'something went wrong' });
    }
});

//  authRouter.get('/api/user/:email', async (req, res) => {
//     try {
//         const user = await User.findOne({
//             email: { $regex: req.params.email, $options: 'i' }
//         });
        
//         if (user !== null) {
//             return res.json(user);
//         } else {
//             return res.status(400).json({
//                 msg: 'No email exists'
//             });
//         }
//     } catch (error) {
//         return res.status(500).json({
//             msg: 'Internal server error'
//         });
//     }
// });


module.exports=authRouter;