import express from "express";
import "dotenv/config";
import cors from "cors";
import { errorHandler } from "./middlewares/error_handler.js";
import { connectDatabase } from "./config/db_connect.js";


//    import Routes
import productRouter from "./routes/product.routes.js";
import userRouter from "./routes/user.routes.js"
import orderRouter from "./routes/order.routes.js";


const app = express();
app.use(cors());
app.use(express.json())

// Backend health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "MERN Shopify Backend is running!"
    });
});

// har request sy phly db connect hny ka intezr kro
app.use(async (req, res, next) => {
    try {
        await connectDatabase();
        next();
    } catch (error) {
        res.status(500).json({ message: `Databasr connection failed: ${error.message}` })
    }
})


// routes
app.use(productRouter);
app.use(userRouter)
app.use(orderRouter)


// middlewares
app.use(errorHandler);

// sirf local development me listen kro
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Server is running at port ${PORT}`)
    });
}

// vercel k lye zaroori
export default app;


// app.listen(process.env.PORT, ()=> {
//     console.log(`Server is listening at ${process.env.PORT}`)
// });