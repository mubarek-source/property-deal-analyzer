# Property Deal Analyzer

This website helps you figure out if a property is a good deal to invest in.

You type in the price, rent and costs of a property. It shows you what you would make each month and the most you can pay and still meet your goal.

## What you'll see

- A verdict that says if the deal meets your goal at the list price
- Your maximum offer
- Monthly and yearly profit
- Cash-on-cash return (yearly profit compared to the cash you put in)
- A monthly cash flow table

## Still in progress

Log in, sign up, saving deals and the My deals page are not working yet. The screens are there and I'm adding a database next.

## How to run it

1. Download or clone this repo
2. Open the project folder in your terminal.
3. Run node server.js.
4. Open http://localhost:3000 in your browser.
5. Fill in your property numbers and click Analyze.

Note: The website now needs to run through the Express server instead of opening index.html directly

## How the maximum offer works

The website starts at double the list price and lowers it by $1,000 at a time until the return meets your target.

## Why I built this

I used to be a licensed realtor and I wanted to make it easier to see why a property is or isn't a good deal.

## Built with

HTML, CSS, JavaScript and jQuery

## Please read

These numbers are only estimates and not financial advice. The mortgage is based on a 30 year loan. Taxes and other costs stay the same when the price is lowered. Talk to a local realtor before you make an offer.