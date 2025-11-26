import express from "express";
import Product from "../models/Product.js";
const router = express.Router();

router.get("/", async(req,res)=>{
 const filter={};
 if(req.query.category && req.query.category!=="All")
   filter.category=req.query.category;
 const items = await Product.find(filter);
 res.json(items);
});

export default router;
