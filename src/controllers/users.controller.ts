import express, { Request,  Response, Router } from "express";
import User from '../models/user.model.js';
import jwt from "jsonwebtoken";

const router: Router = express.Router();

// create 1hr jwt w/user data for auth.  called after successful login
const generateToken = (user: any): string => {
    const jwtPayload = {
        id: user._id,
        username: user.username
    };

    const jwtOptions = { expiresIn: 3600 };  // 1hr

    // create digitally signed token with above payload and options
    return jwt.sign(jwtPayload, process.env.JWT_SECRET!, jwtOptions);
};

// creates secure http-only cookie holding jwt (NOT accessible via client-side JS)
const setTokenCookie = (res: Response,  token: string): void => {
    res.cookie('authToken', token,  {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production' ? true : false,
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
    });
};

router.post('/register', async (req: Request,  res: Response) => {

    try {
        // duplicate username check
        const duplicateUser = await User.findOne({ username: req.body.username });

        if (duplicateUser) throw new Error('User already exists');

        // password len check
        if (req.body.password.length < 8) throw new Error('Password must be min 8 characters');

        // create user first just w/username
        const user = new User({ username: req.body.username });

        // hash & set password
        await user.setPassword(req.body.password);

        // save to db
        await user.save();

        // send response
        return res.status(201).json(user);
    }
    catch (err: unknown) {
        const message: string = err instanceof Error  ?err.message : 'Registration failed';
        console.log(message);
        return res.status(400).json(message);
    }
});

router.post('/login', async (req: Request,  res: Response) => {
   try {
       const user = await User.findOne({ username: req.body.username });

       // username not found
       if (!user) throw new Error('Invalid Login');

       const result = await user.authenticate(req.body.password);

       // password mismatch => no user found
       if (!result.user) throw new Error('Invalid Login');

       // success user found

       // create jwt w/user data
       const authToken: string = generateToken(result.user);

       // store jwt in secure httponly cookie (returned automatically to client w/response)
       setTokenCookie(res, authToken);

       return res.status(200).json(result.user.username);
   }
   catch (err: unknown) {
       // never show details of login failures, just generic message
       return res.status(401).json('Invalid Login');
   }
});

router.get('/logout', (req: Request,  res: Response) => {
    // clear http-only cookie w/jwt
    res.clearCookie('authToken');

    return res.status(200).json({ msg: 'Logged Out' });
});

export default router;