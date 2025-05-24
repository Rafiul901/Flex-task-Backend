const express = require('express')
const cors =require('cors');
const app = express()
const port = process.env.PORT || 3000
require('dotenv').config()
const { MongoClient, ServerApiVersion, ObjectId} = require('mongodb');

app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.AB_USER}:${process.env.AB_PASS}@cluster0.jfvit07.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
   
    const userCollection = client.db('userDB').collection('users')

    app.post('/users', async(req,res)=>{
      const newUser =req.body;
      const result = await userCollection.insertOne(newUser);
      res.send(result);
    })

   app.post('/users', async(req,res)=>{
const userData =req.body;
console.log(userData);
   })
   
   app.get('/users', async (req, res) => {
  const users = await userCollection.find().toArray();
  res.send(users);
});

app.get("/featured", async (req, res) => {
  try {
    const tasks = await userCollection
      .find()
      .sort({ deadline: 1 }) 
      .limit(6)
      .toArray();
    res.send(tasks);
  } catch (error) {
    res.status(500).send({ error: "Failed to fetch featured tasks" });
  }
});

////
const taskCollection = client.db("userDB").collection("tasks");

app.get('/tasks', async (req, res) => {
  const email = req.query.email;
  if (!email) {
    return res.status(400).send({ error: 'Email is required' });
  }

  try {
    const myTasks = await taskCollection.find({ userEmail: email }).toArray();
    res.send(myTasks);
  } catch (error) {
    res.status(500).send({ error: 'Failed to fetch user tasks' });
  }
});

app.post('/tasks', async (req, res) => {
  const task = req.body;
  try {
    const result = await taskCollection.insertOne(task);
    res.status(201).send(result);
  } catch (error) {
    console.error('Error inserting task:', error);
    res.status(500).send({ error: 'Failed to add task' });
  }
});

app.delete('/tasks/:id',async (req,res)=>{
  const id =req.params.id;
  const query ={_id: new ObjectId(id)}
  const result = await taskCollection.deleteOne(query);
  res.send(result);
});

app.get('/tasks/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const task = await taskCollection.findOne({ _id: new ObjectId(id) });
    if (!task) {
      return res.status(404).send({ error: 'Task not found' });
    }
    res.send(task);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: 'Server error' });
  }
});


app.put('/tasks/:id', async(req,res)=>{
  const id =req.params.id;
  const filter = {_id: new ObjectId(id)}
  const options = {upsert: true};
  const updatedTask =req.body;
  const updatedDoc ={
    $set: updatedTask
  }
  const result = await taskCollection.updateOne(filter,updatedDoc,options);
  res.send(result);
})
////



    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
   
  
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
