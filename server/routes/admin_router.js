const express = require('express');
const mongoose = require('mongoose');
const adminRouter = express.Router();
const Product = require('../models/product');
const { hashPassword, verifyPassword } = require('../utils/passwords');
const { isText, findByEmail, publicUser } = require('../utils/users');
const { requireAdmin } = require('../middleware/auth');

// admin
adminRouter.delete('/api/admin/delete/product', requireAdmin, async (req, res) => {
    const productId = req.body._id;
    if (!mongoose.isValidObjectId(productId))
        return res.status(400).json({ msg: 'invalid attempt!!!' });
    const result=await Product.findOneAndDelete({
        _id:productId
    });
    if (result == null)
        return res.status(400).json({ msg: 'product not found' });

    return res.status(200).json({ msg: 'product deleted successfully!!' });
    
});
adminRouter.delete('/api/admin/delete/user', requireAdmin, async (req, res) => {
    try {
        const user = await findByEmail(req.body.email);
        if (user == null)
            return res.status(404).json({ msg: 'user not found!!?' });
        if (user.userType == 'admin')
            return res.status(400).json({ msg: 'you cannot delete admin!!? ' });
        await user.deleteOne();
        return res.status(200).json({ msg: 'user deleted successfully!!' });
    } catch (e) {
        return res.status(500).json({ msg: 'something went wrong!!' });
    }
});
adminRouter.post('/api/admin/add-product', requireAdmin, async (req, res) => {
    const { name, url, productType, price } = req.body;
    const result = await Product.findOne({
        url
    });
    if (result != null)
        return res.status(400).json({ msg: 'It already registered ' });
    var newProduct = new Product({
        name,url,productType,price
    });
    newProduct = await newProduct.save();
    return res.json({
        msg: 'product addedd successfully!!',newProduct
    });
});

adminRouter.post('/api/admin/update/password', requireAdmin, async (req, res) => {
    const { password, newPassword } = req.body;
    if (!isText(newPassword))
        return res.status(400).json({ msg: 'newPassword is required' });
    try {
        const user = req.user;
        if (!await verifyPassword(user, password))
            return res.status(400).json({ msg: 'incorrect email or password!!!' });
        user.password = await hashPassword(newPassword);
        await user.save();
        return res.json({ msg: 'password updated successfully!!!', user: publicUser(user) });
    } catch (e) {
        return res.status(500).json({ msg: 'something went wrong!!' });
    }
});
module.exports = adminRouter;
