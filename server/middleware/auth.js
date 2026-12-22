const jwt = require('jsonwebtoken');
const User = require('../models/user');

const createToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// Only lets a request through if its token belongs to a current admin account.
const requireAdmin = async (req, res, next) => {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token)
        return res.status(401).json({ msg: 'admin login required' });
    let id;
    try {
        id = jwt.verify(token, process.env.JWT_SECRET).id;
    } catch (e) {
        return res.status(401).json({ msg: 'invalid or expired login' });
    }
    try {
        const user = await User.findById(id);
        if (!user || user.userType !== 'admin')
            return res.status(403).json({ msg: 'you are not admin!!?' });
        req.user = user;
        return next();
    } catch (e) {
        return res.status(500).json({ msg: 'something went wrong!!' });
    }
};

module.exports = { createToken, requireAdmin };
