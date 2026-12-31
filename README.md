# Property Deal Analyzer

This website helps you figure out if a property is a good deal to invest in.

You type in the price, rent and costs of a property. It shows you what you would make each month and the most you can pay and still meet your goal.

## What you'll see

- A verdict that says if the deal meets your goal at the list price
- Your maximum offer
- Monthly and yearly profit
- Cash-on-cash return (yearly profit compared to the cash you put in)
- A monthly cash flow table

## Accounts and saved deals

- Sign up, log in and log out
- Passwords are hashed with bcrypt before they are saved
- You have to be logged in to use the analyzer
- Save a deal to your account. The same address can only be saved once

## Still in progress

The My deals page does not show your saved deals yet. That is what I'm working on next.

## How to run it

You need Node.js and MySQL installed.

1. Download or clone this repo.
2. Open the project folder in your terminal and run `npm install`.
3. Log in to MySQL with `mysql -u root -p` and run:

```sql
CREATE DATABASE IF NOT EXISTS property_analyzer;
USE property_analyzer;
SOURCE src/schema.sql;
```

4. Type `exit` to leave MySQL.
5. Make a file named `.env` in the project folder with your own values:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=property_analyzer
SESSION_SECRET=a_long_random_string
```

6. Run `node server.js`.
7. Open http://localhost:3000, create an account and log in.

## How the maximum offer works

The website starts at double the list price and lowers it by $1,000 at a time until the return meets your target.

## Why I built this

I used to be a licensed realtor and I wanted to make it easier to see why a property is or isn't a good deal.

## Built with

HTML, CSS, JavaScript, jQuery, Node.js, Express, MySQL, bcrypt and express-session

## Please read

These numbers are only estimates and not financial advice. The mortgage is based on a 30 year loan. Taxes and other costs stay the same when the price is lowered. Talk to a local realtor before you make an offer.