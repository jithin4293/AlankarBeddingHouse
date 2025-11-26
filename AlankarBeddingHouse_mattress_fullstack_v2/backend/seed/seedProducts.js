import mongoose from "mongoose";
import Product from "../models/Product.js";
import products from "../data/products.js";

mongoose.connect("mongodb://127.0.0.1:27017/AlankarBeddingHouse")
.then(async()=>{
 await Product.deleteMany({});
 await Product.insertMany(products);
 console.log("Products seeded!");
 process.exit();
});
