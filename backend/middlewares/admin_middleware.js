import jwt from "jsonwebtoken";
import { UserModel } from "../models/user.model.js";

export async function adminProtect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Login required" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    const user = await UserModel.findOne({ email: decoded.email });

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    if (user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
      req.user = user;
       next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}





// import jwt from 'jsonwebtoken';
// import { UserModel } from '../models/user.model.js';


//     export async function adminProtect(req, res, next) {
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

//          if(userData.role !== "admin"){
//             res.status(403)   // forbidden
//             throw new Error("You are not permissible access this route...")
//          }
//             req.user = userData
//             next()

//     } catch (error) {
//            res.status(403) // unauthorized
//             next(error)
//     }
//   }
