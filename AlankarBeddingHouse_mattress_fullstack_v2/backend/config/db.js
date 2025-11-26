import mongoose from "mongoose";

mongoose.connect("mongodb://127.0.0.1:27017/AlankarBeddingHouse")
.then(()=>console.log("MongoDB connected"))
.catch(e=>console.error(e));
