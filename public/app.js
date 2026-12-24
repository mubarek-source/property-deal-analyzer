/*
 * app.js
 * Name: Mubarek Mohamed
 * Allows the user to click Analyze to check if a property is a good deal.
 */

// Runs setupPage once all the elements are loaded in the browser
$(document).ready(setupPage);

// Sets up the page by running addButtonListener
function setupPage () {
	addButtonListener();
}

// Listens for the user to click the Analyze button, then runs analyzeDeal
function addButtonListener () {
	$("#analyzeBtn").click(analyzeDeal);
}

// Reads the input with this id and gives it back as a number
function getNumber(id) {
	return Number($(id).val());
}

// Runs when the user clicks Analyze
function analyzeDeal (event) {
	// Stops the browser from reloading the page so my code can handle it
	event.preventDefault();
	console.log("Test");
	
	let listPrice = getNumber("#listPriceInput");
	
	let bedrooms = getNumber("#bedrooms");
	
	let monthlyRent = getNumber("#monthlyRent");
	
	let yearlyTaxes = getNumber("#yearlyTaxes");
	
	let monthlyInsurance = getNumber("#monthlyInsurance");
	
	let monthlyRepairs = getNumber("#monthlyRepairs");
	
	let monthlyHoa = getNumber("#monthlyHoa");
	
	let vacancyRate = getNumber("#vacancyRate");
	
	let managementFee = getNumber("#managementFee");
	
	let downPayment = getNumber("#downPayment");
	
	let interestRate = getNumber("#interestRate");
	
	// A negative interest rate isn't valid, so warn the user and stop before calculating
	if (interestRate < 0) {
		alert("Interest rate can't be negative. Enter 0 or higher.");
		return;
	}
	
	let closingCosts = getNumber("#closingCosts");
	
	let targetReturn = getNumber("#targetReturn");

	// Calls calculateMortgage with these three values and saves what it returns
	// Without passing them in, the function has nothing to calculate with
	let monthlyMortgage = calculateMortgage (listPrice, downPayment, interestRate);
	console.log(monthlyMortgage);
	
}

// Takes the list price, down payment and interest rate, and returns the monthly mortgage
// Uses the standard loan payment (amortization) formula
function calculateMortgage (listPrice, downPayment, interestRate) {

	let downPaymentAmount = listPrice * (downPayment / 100);
	
	let loanAmount = listPrice - downPaymentAmount;
	
	let monthlyRate = (interestRate / 12) / 100;
	
	let numberOfPayments = 30 * 12;
	
	let monthlyMortgage;
	// With 0% interest, just split the loan evenly across all the payments
	if (interestRate == 0) {
		monthlyMortgage = loanAmount / numberOfPayments;
	} else {
		monthlyMortgage = 
			loanAmount * (monthlyRate * (1 + monthlyRate) ** numberOfPayments)/
			((1 + monthlyRate) ** numberOfPayments - 1);
	}
	
	return monthlyMortgage;
}