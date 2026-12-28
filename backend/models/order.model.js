import mongoose from "mongoose";

   const orderSchema = mongoose.Schema({
    userID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users",
        req: true
    },

    items: [{
         productID : {
         type: mongoose.Schema.Types.ObjectId,
         ref: "Products",
         req: true
    },
      title: {
             type: String,
             required: true
      },
         quantity: {
             type: Number,
             required: true,
             min: 1
     },
         price: {
             type: Number,
             required: true
      },
        }],

    totalAmount: {
           type: Number,
           required: true
    },
    
    status: {
        type: String,
        enum: ["pending", "shipped", "delivered", "cancelled"],
        default: "pending"
    }
       }, {timestamps: true}
     )
    export const OrderModel = mongoose.model("Orders", orderSchema);
