import dotenv from "dotenv"
import express from "express"
import { connectDb } from "./src/Config/Db.js"
import AuthRoute from "./src/Routes/Auth.route.js"

dotenv.config()

const app = express()
app.use(express.json())
connectDb()

app.get("/", (req, res)=>{
    res.send("Hello World..")
})

app.use("/api", AuthRoute)


app.listen(process.env.PORT, ()=>{
    console.log(`Server is Running PORT ${process.env.PORT}`)
})