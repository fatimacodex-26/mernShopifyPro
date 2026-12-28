import express, { Router } from "express";
import productController from "../controllers/product.controller.js";
import { adminProtect } from "../middlewares/admin_middleware.js";

const productRouter = express.Router();

// productRouter.get("/api/products", productController.getAllProducts);

productRouter.route("/api/products")
.get(productController.getAllProducts)
.post(adminProtect, productController.addProduct)       // protect


productRouter.route("/api/products/:id")
.get(productController.getSingleProduct)
.put(adminProtect, productController.updateProduct)


// .delete(productController.)

export default productRouter;

