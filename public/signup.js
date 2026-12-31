/*
 * signup.js
 * Name: Mubarek Mohamed
 * Gets the information the user enters in the signup form and sends it
 * to the server to create a new user account.
 */

// Runs setupPage once all the elements are loaded in the browser
$(document).ready(setupPage);

// Sets up the page by adding the submit button listener
function setupPage() {
	addButtonListener();
}

// Waits for the user to submit the signup form, then runs signupUser
function addButtonListener() {
	$("form").submit(signupUser);
}

// Gets the signup information when the user submits the form
function signupUser (event) {
    // Stops the page from refreshing
    event.preventDefault();

    // Gets the information entered by the user
    let name = $("#name").val();
    let email = $("#email").val();
    let password = $("#password").val();
    let confirmPassword = $("#confirmPassword").val();

    // Checks if the password and confirm password match
    if (password != confirmPassword) {
        alert("Passwords do not match.");
        return;
    }

    // Sends the signup information to the server
    $.post("/signup", { name: name, email: email, password: password }, signupSuccess)
    .fail(function(xhr) {
        // Displays the error message sent back from the server
        alert(xhr.responseText);
    });
}

// Sends the user to the login page after the account is created
function signupSuccess() {
    window.location.href = "login.html";
}