import mongoose from "mongoose";

// serverless m connection cache krty hain taky fail hony k bd dobara try ho saky
let connectionPromise = null;
export async function connectDatabase() {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI environment variable is not set")
    }

    if (mongoose.connection.readyState === 1) return mongoose.connection;
    if (!connectionPromise) {
        connectionPromise = mongoose
            .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
            .then((conn) => {
                console.log("MongoDB connected!");
                return conn;
            })
            .catch((error) => {
                connectionPromise = null;
                console.log("MongoDB connection failed :", error.message);
                throw error;
            });
    }
    return connectionPromise;
}














// import mongoose from "mongoose";    

// export async function connectDatabase() {
//     try {
//         await mongoose.connect(process.env.MONGO_URI);
//         console.log("MONGODB CONNECT")
//     } catch (error) {
//         throw new Error(error.message || "Connection failed with mongoDB")
//     }
// }