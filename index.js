require('dotenv').config();
const express = require("express");
const AWS = require("aws-sdk");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// ------------------- Configure AWS SDK -------------------
AWS.config.update({
    region: process.env.AWS_REGION || "us-east-1", // replace with your DynamoDB table's region
    accessKeyId:process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey:  process.env.AWS_SECRET_ACCESS_KEY
});

const dynamoDb = new AWS.DynamoDB.DocumentClient();

// ------------------- Signup Route -------------------
app.post('/signup', (req, res) => {
    const { name, dob, email, password } = req.body;
    const params = {
        TableName: "Customers",
        Item: {
            id: email, // use email as unique ID
            name,
            dob,
            password
        }
    };

    dynamoDb.put(params, (err, data) => {
        if (err) {
            console.error(err);
            res.json({ error: "Could not create user" });
        } else {
            res.json({ success: "User created" });
        }
    });
});

// ------------------- Login Route -------------------
app.post("/login", (req, res) => {
    let { name, password } = req.body;

    // Trim spaces to avoid mismatches
    name = name.trim();
    password = password.trim();

    const params = {
        TableName: "Customers",
        FilterExpression: "#n = :username",
        ExpressionAttributeNames: { "#n": "name" },
        ExpressionAttributeValues: { ":username": name }
    };

    dynamoDb.scan(params, (err, data) => {
        console.log("Login attempt:", { name, password });
        console.log("Scan result:", data.Items);

        if (err) {
            console.error(err);
            return res.json({ error: "Error fetching user" });
        } else if (!data.Items || data.Items.length === 0) {
            return res.json({ error: "No Record Existed" });
        }

        const user = data.Items[0];
        if (user.password !== password) {
            return res.json({ error: "The Password is Incorrect" });
        }

        return res.json({ success: "Success" });
    });
});




// ------------------- Booking Route -------------------
app.post('/booking', (req, res) => {
    const { name, email1, age, gender, src, des, address, number, persons, fdate, tdate } = req.body;
    const params = {
        TableName: "Bookings",
        Item: {
            id: `${email1}-${Date.now()}`, // unique ID for booking
            name,
            email1,
            age,
            gender,
            src,
            des,
            address,
            number,
            persons,
            fdate,
            tdate
        }
    };

    dynamoDb.put(params, (err, data) => {
        if (err) {
            console.error(err);
            res.json({ error: "Could not create booking" });
        } else {
            res.json({ success: "Booking created" });
        }
    });
});

// ------------------- Start Server -------------------
app.listen(3002, () => {
    console.log("Server running on port 3002");
});
