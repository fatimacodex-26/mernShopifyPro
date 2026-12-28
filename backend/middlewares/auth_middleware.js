
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/user.model.js';

export async function protect(req, res, next) {
    let token;

    const authHeader = req.headers.authorization;
    console.log("Authorization Header:", authHeader);

    if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
    }

    if (!token) {
        return res.status(401).json({
            message: "Not authorized, token not found"
        });
    }

    try {
        const decryptedToken = jwt.verify(
            token,
            process.env.SECRET_KEY
        );
        
        const userData = await UserModel.findOne({
            email: decryptedToken.email
        });

        if (!userData) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        req.user = userData;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}




// import jwt from 'jsonwebtoken';
// import { UserModel } from '../models/user.model.js';


//     export async function protect(req, res, next) {
//     let token;

//     const authHeader = req.headers.authorization;
//     if(authHeader && authHeader.startsWith("Bearer ")){
//         token = authHeader.split(" ")[1];
//     }

//     if(!token) {
//         res.status(401) // unauthorized
//         throw new Error("Not authorized to access...")
//     }
   
//     try{
//          const decryptedToken = jwt.verify(token, process.env.SECRET_KEY)
//          const userData =await UserModel.findOne({email: decryptedToken.email})
//             req.user = userData
//             next()
//     } catch (error) {
//            res.status(401) // unauthorized
//             next(error)
//     }
//   }
