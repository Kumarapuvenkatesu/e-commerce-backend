const express=require('express');
require('dotenv').config();
const app=express();
const cors=require('cors');
const port=process.env.PORT;
const appUrl=process.env.CORS_ORIGIN || 'http://localhost:3000';
const loginDetails=require('./modules/loginDetails');
const mongoose = require("mongoose");
const jwt=require('jsonwebtoken');
const jwtSecret = process.env.JWT_SECRET 

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: [appUrl],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"]
}))

mongoose.connect(process.env.MONGO_URL , 
    {
    useNewUrlParser: true,
    }
).then(() => {
    console.log('Connected to MongoDB')
    app.listen(port,()=>{
    console.log(`Server is running on http://localhost:${port}`);
})
    }).catch(err => {
    console.error('MongoDB connection error:', err);
    });

app.get('/hello-user',(req,res)=>{
    console.log('Received a request for /hello-user');
    res.send('Hello, User!');
})

app.post('/signup', async (req, res) => {
    console.log('Received a signup request:', req.body);
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    try {
        const existingUser = await loginDetails.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already exists' });
        }
        const newUser = new loginDetails({
            username,
            email,
            password
        });
        await newUser.save();
        res.status(201).json({ message: 'User created successfully' });
    } catch (error) {
        console.error('Error during signup:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/login',async(req,res)=>{
    const {email,password}=req.body;
    try {
        const user=await loginDetails.findOne({email:email,password:password})
        if(user){
            const token = jwt.sign({ id: user._id, role: user.role }, jwtSecret, {expiresIn:86400})
            res.status(200).json({ message: 'Login successful',role:user.role, token: token });
            console.log('Login successful for user:', user.username);
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
    }
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
})

app.get('/getAllUsers', async(req,res)=>{
    try {
        const users = await loginDetails.find({}); // Exclude password field
        res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
})

app.get('/getUser/:id', async(req,res)=>{
    const {id}=req.params;
    try {
        const user = await loginDetails.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }else{
            res.status(200).json(user);
            console.log('User fetched successfully:', user);
        }
        
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
})

app.put('/updateUser/:id', async(req,res)=>{
    const {id}=req.params;
    try {
        const { username, email,role } = req.body;
        if (!username || !email ) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        const updatedUser = await loginDetails.findByIdAndUpdate(id, { username, email, role }, { new: true });
        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json({ message: 'User updated successfully', user: updatedUser });
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
})

app.delete('/deleteUser/:id', async(req,res)=>{
    const {id}=req.params;
    try {
        const deletedUser = await loginDetails.findByIdAndDelete(id);
        if (!deletedUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json({ message: 'User deleted successfully' });
        
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
})

app.post('/forgot-password',async(req,res)=>{
    const {email}=req.body
    try {
            const user=await loginDetails.findOne({email});
        if(user){
            res.json({ success: true});
        } else {
        res.json( 'Email not found' );  
        }
    }catch (error) {
        console.log("error at",error);
        res.status(500).json({message:"Internal server error"})
    }
})

app.put('/updatePassword',async(req,res)=>{
    const {email,newPassword}=req.body;
try {
    const updatePassword=await loginDetails.findOneAndUpdate({email},{password:newPassword});
    res.json({success:"successfully password updated"})
    
} catch (error) {
    console.log("error on ",error)
    res.status(500).json({message:'Internal server error'})
}
})