const express=require("express");
const bodyParser=require("body-parser");
const {Pool}=require("pg");
const pool=new Pool(
    {
        host:"localhost",
        user:"postgres",
        password:"IECS",
        database:"LensKart",
        port:5432
    }
)
const app=express();
app.use(express.static("LensKart.com"));
app.use(bodyParser.urlencoded({extended:true}));
app.set("view engine","ejs");
app.get("/",(req,res)=>
{

});
app.post("/product",(req,res)=>
{
    let {email,IMAGE,NM,C,S,P}=req.body;
    console.log(email,IMAGE,NM,C,S,P);
    res.redirect("index.html");
    async function connectDB()
    {
        try {
                await pool.connect();
                console.log("Connected");
                //const qry="insert into UserDetails values('"+email+"','"+IMAGE+"','"+NM+"','"+C+"','"+S+"','"+P+"')";
                //const result=await pool.query(qry);
                //console.log("data stored");
                const qry = "INSERT INTO UserDetails (email, product_image, product_name, product_qty, product_color, product_size, product_price) VALUES ('"
                + email + "','" 
                + IMAGE + "','" 
                + NM + "'," 
                + 1 + ",'" 
                + C + "','" 
                + S + "','" 
                + P + "') RETURNING product_id";
                const result=await pool.query(qry);
                console.log({ id: result.rows[0].product_id });
        } catch (error) {
                console.error("Disconnected",error);
        }
    }
    connectDB()
});
app.get("/show",(req,res,next)=>
{
    async function connectDB()
    {
        try {
                await pool.connect();
                console.log("connected");
                const qry="select * from UserDetails";
                const result=await pool.query(qry);
                console.log("data restored",result.rows);
                res.render("index",{data:result});
        } catch (error) {
            console.error("disconnected",error);
        }
    }
    connectDB();
})
app.post("/removeItem", async (req, res) =>
{
    let { email, image } = req.body;

    try {
        await pool.query(
            "DELETE FROM UserDetails WHERE email=$1 AND product_image=$2",
            [email, image]
        );

        res.send("DELETED");
    } catch (err) {
        console.error(err);
        res.send("ERROR");
    }
});

app.post("/updateQty", async (req, res) =>
{
    let { email, image, name, action } = req.body;

    try {
        if(action === "inc")
{
    await pool.query(
        "UPDATE UserDetails SET product_qty = product_qty + 1 WHERE email=$1 AND product_image=$2",
        [email, image]
    );
}
        
        else if(action === "dec")
        {
            await pool.query(
                "UPDATE UserDetails SET product_qty = product_qty - 1 WHERE email=$1 AND product_image=$2 AND product_qty > 1",
                [email, image]
            );
        }

        res.send("UPDATED");
    } catch (err) {
        console.error(err);
        res.send("ERROR");
    }
});
app.listen(2454,()=>
{
    console.log("server is running");
});