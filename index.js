require("dotenv").config();
const express = require("express");
const cors = require("cors");

const port = process.env.PORT || 3000;
const app = express();
app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.bmxnvu5.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
    const roommatesCollection = client
      .db("roommatesDB")
      .collection("roommates");
    app.post("/roommates", async (req, res) => {
      const userData = req.body;
      const data={
        ...userData,like:0
      }

      const result = await roommatesCollection.insertOne(data);
      res.send(result);
    });
    app.patch('/roommates/:id/like', async (req, res) => {
  const id = req.params.id;
  const query={ _id: new ObjectId(id) };
  const updatedDoc={ $inc: { like: 1 } };
    const result = await roommatesCollection.updateOne(query,updatedDoc);
    res.send(result);
  
  });
    app.get("/roommates", async (req, res) => {
      const result = await roommatesCollection.find().toArray();
      res.send(result);
    });

    app.get("/roommates/featured", async (req, res) => {
      const result = await roommatesCollection
        .find({ availability: "Available" })
        .limit(6)
        .toArray();
      res.send(result);
    });
    app.get("/roommates/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await roommatesCollection.findOne(query);
      console.log(query);

      res.send(result);
    });
    app.get("/mylisting/:email", async (req, res) => {
      const email = req.params.email;
      const query = { email: email };
      console.log(query);

      const result = await roommatesCollection.find(query).toArray();
      res.send(result);
    });
    app.put("/roommates/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const options = { upsert: true };
      const updatedRoommate = req.body;
      const updatedDoc = {
        $set: updatedRoommate,
      };
      const result = await roommatesCollection.updateOne(
        query,
        updatedDoc,
        options
      );
      res.send(result);
    });
    app.delete("/roommates/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await roommatesCollection.deleteOne(query);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  // res.send("assignment 10 is running slow");
});
app.listen(port, () => {
  // console.log(`assignment-10 is running on port ${port}`);
});
