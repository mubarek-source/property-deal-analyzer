/*
 * app.js
 * Name: Mubarek Mohamed
 * Allows the user to click Analyze to check if a property is a good deal.
 */

// Holds the last analyzed deal so Save Deal can send it
let currentDeal;

// Runs setupPage once all the elements are loaded in the browser
$(document).ready(setupPage);

// Sets up the page by hiding Save Deal and adding the button listeners
function setupPage () {
	$(".saveDeal").hide();
	addButtonListener();
}
// Waits for the Analyze form to be submitted or Save Deal to be clicked
function addButtonListener () {
	$("form").submit(analyzeDeal);
	$("#saveDealBtn").click(saveDeal);
}

// Reads the input with this id and gives it back as a number
function getNumber(id) {
	return Number($(id).val());
}

// Runs when the user clicks Analyze
function analyzeDeal (event) {
	// Stops the page from reloading so the results stay on screen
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
	
	let closingCosts = getNumber("#closingCosts");
	
	let targetReturn = getNumber("#targetReturn");
	
	// Stop if the user typed a negative number in any box
	if (Math.min(listPrice, monthlyRent, yearlyTaxes, monthlyInsurance, monthlyRepairs, monthlyHoa, vacancyRate, managementFee, downPayment, interestRate, closingCosts, targetReturn) < 0) {
		alert("Numbers can't be negative. Enter 0 or higher.");
		return;
	}
	
	// Stop if there is no cash put in since the return can't be calculated
	if (downPayment === 0 && closingCosts === 0) {
		alert("Enter a down payment or closing costs to calculate a return.");
		return;
	}

	// Calls calculateMortgage with these three values and saves what it returns
	let monthlyMortgage = calculateMortgage (listPrice, downPayment, interestRate);
	
	// Turns the vacancy percent into dollars of the rent
	let vacancyAmount = monthlyRent * (vacancyRate / 100);
	
	// Turns the management percent into dollars of the rent
	let managementAmount = monthlyRent * (managementFee / 100);
	
	// Taxes are entered per year, so this gets one month
	let monthlyTaxes = yearlyTaxes / 12;
	
	
	// Sends the rent and costs to get what's left each month
	let monthlyProfit =
		calculateMonthlyProfit (monthlyRent, vacancyAmount, managementAmount, monthlyTaxes, monthlyInsurance, monthlyRepairs, monthlyHoa, monthlyMortgage);
	
	// Times 12 to get the profit for the whole year
	let yearlyProfit = monthlyProfit * 12;
	
	// Sends the numbers to find the return on the cash put in
	let cashReturn = 
		calculateCashReturn (listPrice, downPayment, closingCosts, yearlyProfit );
	
	// Finds the most the user can pay and still meet their goal
	let highestOffer = findHighestOffer (listPrice, downPayment, interestRate, closingCosts, targetReturn, monthlyRent, vacancyAmount, managementAmount, monthlyTaxes, monthlyInsurance, monthlyRepairs, monthlyHoa);
	

	// Puts together the info that matches the deals table
	currentDeal = {
		address: $("#propertyAddress").val(),
		bedrooms: bedrooms,
		listPrice: listPrice,
		monthlyProfit: monthlyProfit,
		cashReturn: cashReturn,
		targetReturn: targetReturn,
		maxOffer: highestOffer
	};


	// Puts the results in the summary cards
	showResults (listPrice,highestOffer, monthlyProfit, yearlyProfit, cashReturn, targetReturn );
	
	// Fills the cash flow table with the monthly numbers
	displayMonthlyCashFlow (monthlyRent, vacancyRate, vacancyAmount, monthlyMortgage, monthlyTaxes, monthlyInsurance, monthlyRepairs, monthlyHoa, managementAmount, monthlyProfit);
}

// Runs when the user clicks Save Deal and sends the analyzed deal to the server
function saveDeal() {
	$.post("/deals", currentDeal, saveSuccess)
		.fail(function(xhr) {
			// Displays the error message sent back from the server
			alert(xhr.responseText);
		});
}

// Runs when the server says the deal was saved
function saveSuccess() {
	alert("Deal saved.");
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
function calculateMonthlyProfit (monthlyRent, vacancyAmount, managementAmount, monthlyTaxes, monthlyInsurance, monthlyRepairs, monthlyHoa, monthlyMortgage) {
	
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

// Lowers the price by $1000 until the return meets the user target
function findHighestOffer (listPrice, downPayment, interestRate, closingCosts, targetReturn, monthlyRent, vacancyAmount, managementAmount, monthlyTaxes, monthlyInsurance, monthlyRepairs, monthlyHoa) {
	let offerPrice = listPrice * 2;
	let offerMortgage = calculateMortgage (offerPrice, downPayment, interestRate);
	let offerProfit = calculateMonthlyProfit (monthlyRent, vacancyAmount, managementAmount, monthlyTaxes, monthlyInsurance, monthlyRepairs, monthlyHoa, offerMortgage);
	let offerYearlyProfit = offerProfit * 12;
	let offerReturn = calculateCashReturn (offerPrice, downPayment, closingCosts,  offerYearlyProfit);
	
	// Stops when the goal is met or the price gets too low
	while (offerReturn < targetReturn && offerPrice > 1000) {
		offerPrice = offerPrice - 1000;
		offerMortgage = calculateMortgage (offerPrice, downPayment, interestRate);
		offerProfit = calculateMonthlyProfit (monthlyRent, vacancyAmount, managementAmount, monthlyTaxes, monthlyInsurance, monthlyRepairs, monthlyHoa, offerMortgage);
		offerYearlyProfit = offerProfit * 12;
		offerReturn = calculateCashReturn (offerPrice, downPayment, closingCosts,  offerYearlyProfit);
	
	}
	// Returns 0 when no price can reach the goal
	if (offerReturn < targetReturn) {
		return 0;
	}
	return offerPrice;
}

// Shows the results on the page
function showResults (listPrice, highestOffer, monthlyProfit, yearlyProfit, cashReturn, targetReturn ) {

	// Tells the user if the deal meets their goal
	$("#goalDetail").text("Return is " + Math.round(cashReturn * 10) / 10 + "% and your target is " + targetReturn + "%.");
	if ( cashReturn < 0) {
		$("#goalTitle").text("Losing money at the list price");
		$("#goalBox").css("border-color", "red");
	} else if (cashReturn < targetReturn) {
		$("#goalTitle").text("Below your goal at the list price");
		$("#goalBox").css("border-color", "orange");
	} else {
		$("#goalTitle").text("Meets your goal at the list price");
		$("#goalBox").css("border-color", "green");
	}

	// Adds a dollar sign and commas to the list price
	$("#listPrice").text("$" + listPrice.toLocaleString());
	
	// Shows the most the user can pay or a message
	if (highestOffer === 0){
		$("#offerPrice").text("No price meets your goal.");
		$("#offerPrice").css("color", "red");
		$("#offerPrice").css("font-size", "18px");
	} else if ((highestOffer === listPrice * 2)) {
		$("#offerPrice").text("Over $" + highestOffer.toLocaleString());
		$("#offerPrice").css("color", "black");
		$("#offerPrice").css("font-size", "24px");
	} else {
		$("#offerPrice").text("$" + highestOffer.toLocaleString());
		$("#offerPrice").css("color", "black");
		$("#offerPrice").css("font-size", "24px");
	}
	
	// Red if the user loses money each month and green if not
	if (monthlyProfit < 0) {
		$("#monthlyProfit").text("-$" + Math.abs(Math.round(monthlyProfit)).toLocaleString());
		$("#monthlyProfit").css("color", "red");
	} else {
		$("#monthlyProfit").text("$" + Math.round(monthlyProfit).toLocaleString());
		$("#monthlyProfit").css("color", "green");
	}
	
	// Same colors for the whole year
	if (yearlyProfit < 0) {
		$("#yearlyProfit").text("-$" + Math.abs(Math.round(yearlyProfit)).toLocaleString());
		$("#yearlyProfit").css("color", "red");
	} else {
		$("#yearlyProfit").text("$" + Math.round(yearlyProfit).toLocaleString());
		$("#yearlyProfit").css("color", "green");
	}

	
	$("#cashReturn").text(Math.round(cashReturn * 10) / 10 + "%");
	// Same colors for the cash on cash return
	if (cashReturn < 0) {
		$("#cashReturn").css("color", "red");
	} else if (cashReturn < targetReturn){
		$("#cashReturn").css("color", "orange");
	} else {
		$("#cashReturn").css("color", "green");
	}
	
	// Show Save Deal button
	$(".saveDeal").show();
}

// Fills in the monthly cash flow table
function displayMonthlyCashFlow (monthlyRent, vacancyRate, vacancyAmount, monthlyMortgage, monthlyTaxes, monthlyInsurance, monthlyRepairs, monthlyHoa, managementAmount, monthlyProfit) {
	
	// Rent is the money coming in
	$("#rentAmount").text("$" + Math.round(monthlyRent).toLocaleString());
	
	$("#vacancyLabel").text("Vacancy (" + vacancyRate + "%)");
	
	// These are the costs so each one gets a minus sign
	$("#vacancyAmount").text("-$" + Math.round(vacancyAmount).toLocaleString());
	
	$("#mortgageAmount").text("-$" + Math.round(monthlyMortgage).toLocaleString());
	
	$("#taxAmount").text("-$" + Math.round(monthlyTaxes).toLocaleString());
	
	$("#insuranceAmount").text("-$" + Math.round(monthlyInsurance).toLocaleString());
	
	$("#repairAmount").text("-$" + Math.round(monthlyRepairs).toLocaleString());
	
	$("#hoaAmount").text("-$" + Math.round(monthlyHoa).toLocaleString());
	
	$("#managementAmount").text("-$" + Math.round(managementAmount).toLocaleString());
	
	// Shows what's left in green or a loss in red
	if (monthlyProfit < 0) {
		$("#profitAmount").text("-$" + Math.abs(Math.round(monthlyProfit)).toLocaleString());
		$("#profitAmount").css("color","red");
	} else{
		$("#profitAmount").text("$" + Math.round(monthlyProfit).toLocaleString());
		$("#profitAmount").css("color","green");
	}
}

// If the back arrow brings up a saved copy then reload so the server can check the login
$(window).on("pageshow", function(event) {
    if (event.originalEvent.persisted) {
        window.location.reload();
    }
});