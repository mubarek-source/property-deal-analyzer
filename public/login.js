/*
 * login.js
 * Name: Mubarek Mohamed
 * Gets the email and password from the login form and sends them
 * to the server to log the user in.
 */

// Runs setupPage once all the elements are loaded in the browser
$(document).ready(setupPage);

// Sets up the page by adding the login form submit listener
function setupPage() {
	addButtonListener();
}

// Waits for the user to submit the login form, then runs loginUser
function addButtonListener() {
	$("form").submit(loginUser);
}

// Gets the login information when the user submits the form
function loginUser(event) {
    // Stops the page from refreshing
    event.preventDefault();

    // Gets the email and password entered by the user
    let email = $("#email").val();
    let password = $("#password").val();

    // Sends the login information to the server
    $.post("/login", { email: email, password: password }, loginSuccess)
        .fail(function(xhr) {
            // Displays the error message sent back from the server
            alert(xhr.responseText);
        });
}

// Redirects the user to the property analyzer after a successful login
function loginSuccess() {
    window.location.href = "index.html";
}