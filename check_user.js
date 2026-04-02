const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');

dotenv.config();

const checkUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');
        
        const user = await User.findOne({ email: 'admin2002@gmail.com' }).select('+password');
        if (user) {
            console.log('User Found:', user.email);
            console.log('User Role:', user.role);
            console.log('Password Hash exists:', !!user.password);
        } else {
            console.log('User NOT Found');
        }
        
        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkUser();
