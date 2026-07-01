
const mongoose=require('mongoose');
const {isEmail}=require('validator');
const EventEmitter = require('events');
const logEventsFunct = require('../utils/logEvents');
const bcrypt=require('bcrypt');



const userSchema=new mongoose.Schema({
    email:{
        type:String,
        unique:true,
        required:[true,'Please provide an email'],
        lowercase:true,
        validate:[isEmail,'Please enter a valid email']
    },
    username:{
        type:String,
        unique:true,
        required:[true,'Please provide an username'],
        lowercase:true
    },
    password:{
        type:String,
        required:[true,'Please provide a password'],
        minlength:[8,'password must be 8 characters long']
    },
    avatar:{
        type: String,
        default: 'default-avatar.png'
    }
    
})



const logEventEmitter = new EventEmitter();

logEventEmitter.on('log', async (msg) => {
    try {
        await logEventsFunct(msg);
    } catch (err) {
        console.error(err);
    }
});

//mongoose hooks
userSchema.pre('save',async function(){
    console.log('user is about to be created and saved in db',this)

    // only hash if password is new or modified
    if(!this.isModified('password')){return ;}

    const salt=await bcrypt.genSalt(10)
    this.password=await bcrypt.hash(this.password,salt)
    
})

userSchema.post('save',async function(doc){
    console.log('user created and saved in db',doc.username)

    await logEventEmitter.emit('log', `${doc.username} is signed up`);
})


//mongoose statics functions or methods
userSchema.statics.login = async function(username, password) {

    const user = await this.findOne({ username });

    console.log("User:", user);
    console.log("Entered password:", password);

    if (user) {

        console.log("Stored hash:", user.password);

        const comparedHashedPassword = await bcrypt.compare(
            password,
            user.password
        );

        console.log("Password match:", comparedHashedPassword);

        console.log("Username:", username);
        console.log("Entered password:", password);
        console.log("Stored hash:", user.password);

        if (comparedHashedPassword) {
            return user;
        }

        throw Error("Password not found");
    }

    throw Error("User not found");
}

const User=mongoose.model('User',userSchema)

module.exports=User;