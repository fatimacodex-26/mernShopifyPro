import { ProductModel } from "../models/product.model.js";
import mongoose from "mongoose";

 async function getAllProducts(req, res)  {
     const products = await  ProductModel.find();
     res.status(200).json(products)
 }

 async function addProduct(req, res, next) {
   try {
       const {title, desc, price, category, imageUrl} = req.body;

    if(!title || !desc || !price) {
        res.status(422)  // unprocessable content
        throw new Error("Title, desc & price are required!");
    }

    const productData = {title, desc, price, category, imageUrl}
    await ProductModel.create(productData);
      res.status(201).json({message: "Product added!", productData})

   } catch (error) {
        res.status(400)
        next(error);
   }
 }

 async function getSingleProduct(req, res) {
      //  get id in params
   const productID = req.params.id;   
   if(!mongoose.Types.ObjectId.isValid(productID)) {
    res.status(422);
    throw new Error("Invalid Id")
   } 

     const singleProduct = await ProductModel.findById(productID);

     if(!singleProduct) {
        res.status(400);
        throw new Error("Item not found!");
     }
         res.status(200).json(singleProduct)
        }

 async function updateProduct(req, res) {
    const productID = req.params.id;

 if(!mongoose.Types.ObjectId.isValid(productID)) {
     res.status(422)
     throw new Error("Invalid id")
 }
    const newProductData = req.body

    const updateProduct = await ProductModel.findByIdAndUpdate(
        productID,
        newProductData,
        {new:true, runValidators:true}
    )
    res.status(200).json({message: "product updated!", updateProduct})
 }       


 export default {
    getAllProducts,
    addProduct,
    getSingleProduct,
    updateProduct
 }

