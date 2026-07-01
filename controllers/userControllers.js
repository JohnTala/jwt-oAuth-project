const EventEmitter = require('events');
const logEventsFunct = require('../utils/logEvents');
const User=require('../models/User');
const jwt=require('jsonwebtoken');

const logEventEmitter = new EventEmitter();

logEventEmitter.on('log', async (msg) => {
    try {
        await logEventsFunct(msg);
    } catch (err) {
        console.error(err);
    }
});

//create token
const createToken=(id)=>{
    return jwt.sign({id},'my secret signature',{expiresIn:2*24*60*60})
}

//handle user sign up errors
const handleError = (err) => {
    let errors = {
        username: '',
        email: '',
        password: ''
    };

    console.log(err.message, err.code);

    //login Error
    
    if(err.message==='User not found'){
        errors.username='Please enter a registered user'
       
     }
    if(err.message==='Password not found'){
     errors.password='Please enter registered password'
    }
    
    // Duplicate email and username -code error
    if(err.code===11000){
        //create field that duplicate 
        const field=Object.keys(err.keyValue)[0];
        if(field==='email'){
            errors.email="Email already registered"
        }
        if(field==='username'){
            errors.username="User already exists"
        }
     return errors;
    }
    

    // Validation errors
    if (err.message.includes('User validation failed')) {
        Object.values(err.errors).forEach((err) => {
            errors[err.properties.path] =err.properties.message;
        });
    }

    return errors;
};

const get_signup=(req,res)=>{
    res.render('signup')
}
const post_signup = async (req, res) => {
    const { username, email, password } = req.body;

    try {
        const user = await User.create({ username, email, password });
        const token=createToken(user._id)
        res.cookie('jwt', token, {
                        httpOnly: true,
                        maxAge: 2 * 24 * 60 * 60 * 1000
                        }); 
       res.status(201).json({
                     user: {
                        _id: user._id,
                        username: user.username
                        }
                });

    } catch (err) {
        const errors = handleError(err);
        res.status(400).json({ errors });
    }
};

const get_login=(req,res)=>{
    res.render('login')
}

const post_login=async (req,res)=>{
    const { username, password } = req.body;
    
    // write user details on log terminal console
    logEventEmitter.emit('log', `${username} is logged in`);
    try{
        const user=await User.login(username,password)
        console.log(user)
        console.log(user.username)
        const token=createToken(user._id)
        res.cookie('jwt', token, {
                        httpOnly: true,
                        maxAge: 2 * 24 * 60 * 60 * 1000
                        }); 
       res.status(201).json({
                     user: {
                        _id: user._id,
                        username: user.username
                        }
                });

                
         }catch(err){
            const errors=handleError(err)
            console.log(err)
            res.status(400).json(errors)
    }

};


const get_logout=(req,res)=>{
    res.send('logout')
}

module.exports={get_login,get_logout,get_signup,post_signup,post_login}