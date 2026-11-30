import { Request,Response, NextFunction } from "express";
import jwt from 'jsonwebtoken';

interface JwtPayload {
    id: string;
    username: string;
}

// Request doesn't know what a user is.  tell express we have optional user property in jwtpayload
declare global {
    namespace Express {
        interface Request {
            User?: JwtPayload;
        }
    }
}

// verify user from jwt
export const verifyToken = (req: Request,  res: Response,  next: NextFunction) => {
   try {
       // check for cookie w/jwt
       const token: string = req.cookies.authToken;

       if (!token) throw new Error('Unauthorized');

       // try to validate user from jwt
       const decode: JwtPayload = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;

       req.user = decode;
       next(); // continue to next method, including user in request
   }
   catch (err) {
       return res.status(401).json({ err: 'Unauthorized' });
   }
};