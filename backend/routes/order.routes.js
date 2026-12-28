import express from "express";
import orderController from "../controllers/order.controller.js";
import { protect } from '../middlewares/auth_middleware.js';
import {adminProtect} from '../middlewares/admin_middleware.js'



const orderRouter = express.Router();

orderRouter.route("/api/orders/create").post( protect, orderController.placeOrder)
orderRouter.route("/api/orders/my-orders").get( protect, orderController.getMyOrders)
orderRouter.route("/api/orders/all-orders").get( adminProtect, orderController.getAllUser)
orderRouter.route("/api/orders/user/:userID").get( adminProtect, orderController.getUserOrders)
orderRouter.route("/api/orders/:orderID").patch(protect, adminProtect, orderController.updateOrderStatus);


export default orderRouter;