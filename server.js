const express = require('express')
const authRoute = require('./routes/authRoutes')
const userRoute = require('./routes/userRoutes')
const adminRoute = require('./routes/adminRoutes')
const session = require('express-session')
const app = express()
const fs=require('fs');

app.use(session({
    secret: "this is the sescret key that will be used to sign the session-id",
    resave: false,
    saveUninitialized: false
}))



app.use(express.static("public"))
app.use(express.static("./uploads/profile"))
app.use(express.urlencoded())
app.use(express.json())

const cookieParser=require('cookie-parser')
const path = require('path')
const { json } = require('stream/consumers')
app.use(cookieParser());
app.use('/', authRoute)
app.use('/user', userRoute)
app.use('/admin', adminRoute)

app.get('/productList',(req,res)=>{
fs.readFile('./product.json', 'utf-8', (err, data) => {
    if (!err) {
        data = JSON.parse(data);
        res.json(data);
    }
});
})
app.delete("/productList/:index", (req, res) => {
  const index = req.params.index;

  fs.readFile("./product.json", "utf-8", (err, data) => {
    if (err) return res.json({ success: false });

    let products = JSON.parse(data);

    products.splice(index, 1); // remove 1 item at index

    fs.writeFile("./product.json", JSON.stringify(products), () => {
      res.json({ success: true });
    });
  });
});

app.get('/editForm',(req,res)=>{
    res.sendFile(path.join(__dirname,'./view','editform.html'));
})
app.put('/editForm', (req, res) => {
   // console.log( req.query, req.body);
    let indx = parseInt(req.query.indx);  
    let { name, price, brand } = req.body;

    fs.readFile('./product.json', 'utf-8', (err, data) => {
        if (err) {
            return res.status(500).json({ message: "Error reading file" });
        }

        data = JSON.parse(data);

        if (indx < 0 || indx >= data.length) {
            return res.status(400).json({ message: "Invalid index" });
        }
        data[indx] = { name, price, brand };

        fs.writeFile('./product.json', JSON.stringify(data, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ message: "Error writing file" });
            }

            res.json({ redirect: "/admin/home" });
        });
    });
});


app.listen(3000, ()=>{
    console.log("server started...")
})


