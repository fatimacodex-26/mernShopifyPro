import { UserModel } from "../models/user.model.js";
import { ProductModel } from "../models/product.model.js";
import mongoose from "mongoose";
import { OrderModel } from "../models/order.model.js";

async function placeOrder(req, res, next) {
    try {
        const { items } = req.body;

        // checkkro items ek array h?
        if (!Array.isArray(items) || items.length === 0) {
            res.status(422);
            throw new Error("Order must have at least one item");
        }

        const orderItems = []   // isme items ayngi validation k bd
        let totalAmount = 0 // isme total bill calculate hoga

        for (const item of items) {
            if (!mongoose.isValidObjectId(item.productID)) {
                res.status(422);
                throw new Error("Invalid product ID")
            }

            const productData = await ProductModel.findById(item.productID);

            if (!productData) {
                res.status(404);
                throw new Error("Product not found")
            }

            orderItems.push({
                productID: item.productID,
                title: productData.title,
                quantity: item.quantity,
                price: productData.price
            });

            totalAmount += productData.price * item.quantity;
        }

        const newOrder = await OrderModel.create({
            userID: req.user._id,
            items: orderItems,
            totalAmount
        })
        res.status(201).json({
            success: true,
            message: "Order Placed!",
            newOrder
        })
    }
    catch (error) {
        next(error)
    }
}

async function getMyOrders(req, res, next) {
    try {
        // user ki id pick kro
        const userID = req.user._id;
        const orders = await OrderModel.find({ userID: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            totalOrders: orders.length,
            orders
        })
    } catch (error) {
        next(error)
    }
}

async function getAllUser(req, res, next) {
    try {
        const orders = await OrderModel.find();
        res.status(200).json({
            success: true,
            message: "All orders fetched successfully",
            totalOrders: orders.length,
            orders
        })
    } catch (error) {
        next(error)
    }
}

export async function getUserOrders(req, res, next) {
    try {
        const { userID } = req.params;

        // Check valid MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(userID)) {
            return res.status(400).json({
                success: false,
                message: "Invalid User ID. Please provide a valid MongoDB ID."
            });
        }

        const orders = await OrderModel.find({
            userID: userID
        });

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No orders found for this user."
            });
        }

        res.status(200).json({
            success: true,
            message: "User orders fetched successfully",
            totalOrders: orders.length,
            orders
        });

    } catch (error) {
        next(error);
    }
}


export async function updateOrderStatus(req, res, next) {
    try {
        const { orderID } = req.params;
        const { status } = req.body;

        // Check valid Order ID
        if (!mongoose.isValidObjectId(orderID)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order ID"
            });
        }

        // Check status
        const allowedStatus = [
            "pending",
            "shipped",
            "delivered",
            "cancelled"
        ];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        // Find order and update status
        const updatedOrder = await OrderModel.findByIdAndUpdate(
            orderID,
            { status: status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedOrder) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            order: updatedOrder
        });

    } catch (error) {
        next(error);
    }
}

export default {
    placeOrder,
    getMyOrders,
    getAllUser,
    getUserOrders,
    updateOrderStatus
};