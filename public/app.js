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
	
	// Gets all the user inputs as numbers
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
	
	// Sends the rent and costs to get what's left each month
	let monthlyProfit =
		calculateMonthlyProfit (monthlyRent, vacancyRate, managementFee, yearlyTaxes, monthlyInsurance, monthlyRepairs, monthlyHoa, monthlyMortgage);
	console.log(monthlyProfit);
	
	// Times 12 to get the profit for the whole year
	let yearlyProfit = monthlyProfit * 12;
	
	// Sends the numbers to find the return on the cash put in
	let cashReturn = 
		calculateCashReturn (listPrice, downPayment, closingCosts, yearlyProfit );
	console.log(cashReturn);
}

// Takes the list price, down payment and interest rate, and returns the monthly mortgage
// Uses the standard loan payment (amortization) formula
function calculateMortgage (listPrice, downPayment, interestRate) {
	
	// The loan is the price minus what the user puts down
	let downPaymentAmount = listPrice * (downPayment / 100);
	
	let loanAmount = listPrice - downPaymentAmount;
	
	let monthlyRate = (interestRate / 12) / 100;
	
	// 30 year loan with 12 payments a year
	let numberOfPayments = 30 * 12;
	
	let monthlyMortgage;
	// With 0% interest, just split the loan evenly across all the payments
	if (interestRate === 0) {
		monthlyMortgage = loanAmount / numberOfPayments;
	} else {
		monthlyMortgage = 
			loanAmount * (monthlyRate * (1 + monthlyRate) ** numberOfPayments)/
			((1 + monthlyRate) ** numberOfPayments - 1);
	}
	
	return monthlyMortgage;
}


// Takes the rent and all the costs, and returns the monthly profit
function calculateMonthlyProfit (monthlyRent, vacancyRate, managementFee, yearlyTaxes, monthlyInsurance, monthlyRepairs, monthlyHoa, monthlyMortgage) {

	// Turns the vacancy percent into dollars of the rent
	let vacancyAmount = monthlyRent * (vacancyRate / 100);
	
	// Turns the management percent into dollars of the rent
	let managementAmount = monthlyRent * (managementFee / 100);
	
	// Taxes are entered per year, so this gets one month
	let monthlyTaxes = yearlyTaxes / 12;
	
	// Adds up every monthly cost, including the mortgage
	let totalExpenses = vacancyAmount + managementAmount + monthlyTaxes + monthlyInsurance + monthlyRepairs + monthlyHoa + monthlyMortgage;
	
	// Profit is what's left from the rent after all the costs
	let monthlyProfit = monthlyRent - totalExpenses;
	
	return monthlyProfit;
}

// Finds the profit per year as a percent of the cash the user put in
function calculateCashReturn (listPrice, downPayment, closingCosts, yearlyProfit ) {
	let cashInvested =  
		listPrice * (downPayment / 100) + listPrice * (closingCosts / 100);
	let cashReturn = (yearlyProfit / cashInvested) * 100;
	return cashReturn;
}
