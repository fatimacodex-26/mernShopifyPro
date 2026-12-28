import jwt from 'jsonwebtoken'
import crypto from 'crypto'

export function generateToken( email, role){
        const jwtToken = jwt.sign(
         {email, role},     // save payload
         process.env.SECRET_KEY,  // signature add
         {expiresIn: process.env.EXPIRY} 
    );
    return jwtToken;
}


export function generateRefreshToken(id){
    const jwtToken = jwt.sign(
        {id},
        process.env.SECRET_KEY,
        {expiresIn: process.env.REFRESH_EXPIRY}
    );

    return jwtToken;
}

     //   Refresh Token convert in hash form in crypto

     export function hashToken(token){
       const hashToken =  crypto.createHash('sha256').update(token).digest('hex');
       return hashToken
     }