/*
    Mubarek MOhamed
    server.js
    This file runs my express server.
    
*/

// Load express 
const express = require("express");

const app = express();

app.get("/", function(req, res) {
	res.send("hello")
});

// Listen for port 3000
app.listen(3000)