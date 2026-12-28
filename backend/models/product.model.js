import mongoose from "mongoose";

    const productSchema = mongoose.Schema({

    title:{
        type: String,
        required: [true, "Title is required"],
    },

    price: {
        type: Number,
        required: [true, "Price is required"],
        max: 100000,
        min: 1000
    },
     
    desc: {
        type: String,
        required: [true, "Description is required"],
    },

    category: {
         type: String,
         enum: ["All", "Clothing", "Electronics", "Food"],
         default: "All"
    },

    imageUrl: {
         type: String,
         default: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvW2jXorDcuGUNTFpAegqf0X6FfCi7FLF4WpZ4oyrwqA&s=10"
    }
    
    }, {timestamps: true});

     export const ProductModel =  mongoose.model('Products', productSchema);

