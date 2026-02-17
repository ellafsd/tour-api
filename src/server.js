import app from "./app.js";
import mongoose from "mongoose";
import dotenv from "dotenv";


dotenv.config();

mongoose.connect(process.env.MONGO_URI)
.then( () => console.log("✅ Connected to MongoDB") )
.catch( () => console.log(("Could not connect to MongoDB")))

const PORT = process.env.PORT;
app.listen(PORT ,()=>{
    console.log(`✅ API listening to PORT ${PORT}`)
})

