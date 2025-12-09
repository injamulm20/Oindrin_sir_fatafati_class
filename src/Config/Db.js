import dotenv from "dotenv"
import { MongoClient } from "mongodb"
dotenv.config()



const client = new MongoClient(process.env.MONGO_URL)

const connectDb = async () => {
    try {
        await client.connect()
        console.log("MongoDb connect Successfully")

    }
    catch (err) {
        console.log(`MongoDb err ${err}`)
    }
}

const database = client.db("Auth-2")

export { connectDb, database }
