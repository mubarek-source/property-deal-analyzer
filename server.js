/*
    Mubarek Mohamed
    server.js
    This file runs the express server.
*/

// Load express
const express = require("express");

// Load the database password and other settings from .env
require("dotenv").config();

// Load mysql
const mysql = require("mysql2");

// Load bcrypt to scramble passwords
const bcrypt = require("bcrypt");

// Load express-session to remember who is logged in
const session = require("express-session");

// Create the express app
const app = express();

// Reads what the forms send so it can be used in req.body
app.use(express.urlencoded({ extended: true }));

// Remembers who is logged in. The cookie lasts one day
app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, cookie: { maxAge: 1000 * 60 * 60 * 24 } }));

// Opens the login page first when someone visits the site
app.get("/", function(req, res) {
    res.redirect("/login.html");
});

// Only logged in users can open the analyzer and My deals
app.get(["/index.html", "/deals.html"], function(req, res, next) {
    if (!req.session.userId) {
        res.redirect("/login.html");
    } else {
        res.set("Cache-Control", "no-store");
        next();
    }
});

// Lets the browser open the files in the public folder
app.use(express.static("public"));

// Database login info from .env
const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Connect to the database and print if it worked or not
connection.connect(function(err) {
    if (err) {
        console.log(err);
    } else {
        console.log("Connected to database");
    }
});

// Signup: runs when the signup form is sent
app.post("/signup", function(req, res) {
    // Get what the user typed
    let name = req.body.name;
    let email = req.body.email;
    let password = req.body.password;

    // Stop here if any box is empty. 400 means something is missing
    if (!name || !email || !password) {
        res.status(400).send("Please fill in all fields.");
        return;
    }

    // Scramble the password first. 10 is how much work bcrypt does
    bcrypt.hash(password, 10, function(err, hash) {
        // Stop if the scrambling failed. 500 means something broke on the server
        if (err) {
            console.log(err);
            res.status(500).send("Something went wrong.");
            return;
        }

        // The ? marks get filled in by values which keeps the input safe
        let sql = "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)";
        let values = [name, email, hash];

        // Save the user in the users table
        connection.query(sql, values, function(err, result) {
            if (err) {
                if (err.code === "ER_DUP_ENTRY") {
                    // 409 means that email is already taken
                    res.status(409).send("This email already exists. Please use a different email.");
                } else {
                    // Any other database problem
                    console.log(err);
                    res.status(500).send("Something went wrong.");
                }
            } else {
                // 201 means the account was created
                res.status(201).send("Account created successfully.");
            }
        });
    });
});

// Login: runs when the login form is sent
app.post("/login", function(req, res) {
    // Get what the user typed
    let email = req.body.email;
    let password = req.body.password;

    // Stop here if any box is empty
    if (!email || !password) {
        res.status(400).send("Please fill in all fields.");
        return;
    }

    // Find the id and scrambled password for this email
    let sql = "SELECT id, password_hash FROM users WHERE email = ?";
    let values = [email];

    connection.query(sql, values, function(err, result) {
        if (err) {
            console.log(err);
            res.status(500).send("Something went wrong.");
            return;
        }

        // No account has this email. 401 means not allowed in
        if (result.length === 0) {
            res.status(401).send("Invalid email or password.");
            return;
        }

        // Check the typed password against the scrambled one
        bcrypt.compare(password, result[0].password_hash, function(err, isMatch) {
            if (err) {
                console.log(err);
                res.status(500).send("Something went wrong.");
                return;
            }

            // Wrong password
            if (!isMatch) {
                res.status(401).send("Invalid email or password.");
                return;
            }

            // Save the user ID so the server knows who this is on the next request
            req.session.userId = result[0].id;

            // Tell the browser the login worked
            res.send("Logged in.");
        });
    });
});

// Log out: runs when the user clicks a log out link
app.get("/logout", function(req, res) {
    // Delete the session so the server forgets the user
    req.session.destroy(function(err) {
        // Runs after the session is deleted
        if (err) {
            console.log(err);
            res.status(500).send("Something went wrong.");
            return;
        }

        // Send the user back to the login page
        res.redirect("/login.html");
    });
});

// Save deal: runs when the user clicks Save Deal
app.post("/deals", function(req, res) {
    // Stop here if the user is not logged in. 401 means not allowed in
    if (!req.session.userId) {
        res.status(401).send("Please log in.");
        return;
    }

    // The ? marks get filled in by values in the same order as the columns
    let sql = "INSERT INTO deals (user_id, address, bedrooms, list_price, monthly_profit, cash_return, target_return, max_offer) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

    // The user ID comes from the session and the rest is the deal the browser sent
    let values = [req.session.userId, req.body.address, req.body.bedrooms, req.body.listPrice, req.body.monthlyProfit, req.body.cashReturn, req.body.targetReturn, req.body.maxOffer];

    // Save the deal in the deals table
    connection.query(sql, values, function(err, result) {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                // 409 means this user already saved this address
                res.status(409).send("You already saved this property.");
            } else {
                // Any other database problem. 500 means something broke on the server
                console.log(err);
                res.status(500).send("Something went wrong.");
            }
        } else {
            // 201 means the deal was saved
            res.status(201).send("Deal saved.");
        }
    });
});




// Start the server on port 3000
app.listen(3000);