/*
 * deals.js
 * Name: Mubarek Mohamed
 * Will show the user their saved deals (still in progress)
 */


// If the back arrow brings up a saved copy then reload so the server can check the login
$(window).on("pageshow", function(event) {
    if (event.originalEvent.persisted) {
        window.location.reload();
    }
});