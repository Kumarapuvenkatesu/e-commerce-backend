const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const loginDetailsSchema = new Schema({
    username: {
        type:String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password:String,
    role:{
        type: String,
        enum: ['admin', 'user'],
        default: 'user',
    },
    status:{
        type: String,
        enum: ['active', 'inactive'],
        default: 'active',
    }
});

module.exports = mongoose.model('LoginDetails', loginDetailsSchema);