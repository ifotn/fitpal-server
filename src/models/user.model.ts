import mongoose from "mongoose";
import passportLocalMongoose from "passport-local-mongoose";

// create schema w/o interface due to passport's ts limitations
// password not required as passport FIRST creates user, then adds hashed password AFTER
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        minLength: 6
    },
    password: {
        type: String,
        trim: true,
        minLength: 8
    }
});

// make schema extend or "plugin" passportLocalMongoose => tell passport this model handles authentication
userSchema.plugin(passportLocalMongoose.default);

// make public
export default mongoose.model('User', userSchema) as any;