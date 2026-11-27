// ==========================================
// SAFEHER - MAIN JAVASCRIPT
// ==========================================

// INTRO PAGE
// The welcome page automatically continues after 7 seconds.

let introTimer;

window.addEventListener("DOMContentLoaded", function () {
    introTimer = setTimeout(showLanguage, 7000);
});

function skipIntro() {
    clearTimeout(introTimer);
    showLanguage();
}

function showLanguage() {
    clearTimeout(introTimer);
    showPage("languagePage");
}

function backToIntro() {
    showPage("introPage");
}


// ==========================================
// PAGE NAVIGATION
// ==========================================
function showPage(pageId) {
    const targetPage = document.getElementById(pageId);

    // Stop if the requested page does not exist
    if (!targetPage) {
        console.error("Page not found:", pageId);
        return;
    }

    // Hide all pages
    document.querySelectorAll(".page").forEach(function (page) {
        page.classList.add("hidden");
    });

    // Show the selected page
    targetPage.classList.remove("hidden");

    // Scroll to the top
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}
// ==========================================
// LANGUAGE PREFERENCE
// ==========================================

let selectedLanguage = "en";

function selectLanguage(language, button) {
    selectedLanguage = language;

    document.querySelectorAll(".language-option").forEach(function (option) {
        option.classList.remove("selected");
    });

    button.classList.add("selected");

    if (language === "ta") {
        document.documentElement.lang = "ta";
    } else {
        document.documentElement.lang = "en";
    }
}

function showAuth() {
    showPage("authPage");

    if (selectedLanguage === "ta") {
        document.getElementById("authTitle").textContent = "SafeHer-க்கு வரவேற்கிறோம்";
        document.getElementById("authDescription").textContent =
            "உங்கள் பாதுகாப்பு டாஷ்போர்டை அணுக உள்நுழையவும்.";
        document.getElementById("authSubmitText").textContent = "உள்நுழைய";
    } else {
        document.getElementById("authTitle").textContent = "Welcome Back";
        document.getElementById("authDescription").textContent =
            "Sign in to access your safety dashboard.";
        document.getElementById("authSubmitText").textContent = "Sign In";
    }
}
// ==========================================
// GOOGLE SIGN-IN
// ==========================================

const GOOGLE_CLIENT_ID =
    "1019689067917-m34cepuh2ddl59cdf3hq53f5j05ij5v7.apps.googleusercontent.com";

const APPS_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbwUsrw6Wyf09PQwHWcUbYE0OEcR5fxYT3nv4A6gvl-0wkR4xZU89NwkE0gyMTzZfwxXfg/exec";

function showAuth() {
    showPage("authPage");

    const status = document.getElementById("googleSignInStatus");
    if (status) {
        status.textContent = "Sign in with your Google account to continue.";
    }
}

function initializeGoogleSignIn() {
    if (!window.google || !google.accounts || !google.accounts.id) {
        console.error("Google Sign-In could not load.");
        return;
    }

    google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleSignIn
    });

    const buttonContainer = document.getElementById("googleSignInButton");

    if (buttonContainer) {
        buttonContainer.innerHTML = "";

        google.accounts.id.renderButton(buttonContainer, {
            theme: "outline",
            size: "large",
            shape: "pill",
            text: "signin_with",
            width: 280
        });
    }
}

function handleGoogleSignIn(response) {
    const status = document.getElementById("googleSignInStatus");
    const credentialInput = document.getElementById("googleCredential");
    const authForm = document.getElementById("safeherAuthForm");

    if (!response || !response.credential) {
        status.textContent = "Google sign-in did not return a credential.";
        return;
    }

    status.textContent = "Verifying your Google account…";
    credentialInput.value = response.credential;
    authForm.action = APPS_SCRIPT_URL;
    authForm.submit();
}

window.addEventListener("message", function (event) {
    const iframe = document.getElementById("safeherAuthFrame");

    if (!iframe || event.source !== iframe.contentWindow) {
        return;
    }

    if (
        typeof event.data !== "string" ||
        !event.data.startsWith("SAFEHER_RESULT:")
    ) {
        return;
    }

    const status = document.getElementById("googleSignInStatus");

    try {
        const encoded = event.data.substring("SAFEHER_RESULT:".length);
        const decoded = decodeURIComponent(escape(atob(encoded)));
        const result = JSON.parse(decoded);

        if (!result.success) {
            status.textContent = "Sign-in could not be verified. Please try again.";
            return;
        }

        document.getElementById("dashboardGreeting").textContent =
            "Welcome to SafeHer, " + result.name;

        status.textContent = result.emailSent
            ? "Signed in. A confirmation email was sent to " + result.email
            : "Signed in, but the confirmation email could not be sent.";

        showPage("dashboardPage");

    } catch (error) {
        status.textContent = "Could not complete sign-in. Please try again.";
        console.error(error);
    }
});


// ==========================================
// SIGN OUT
// ==========================================

function signOut() {
    const confirmed = confirm("Are you sure you want to sign out?");

    if (!confirmed) {
        return;
    }
    showPage("authPage");

    alert("You have returned to the login screen.");
}


// ==========================================
// LOCATION ASSISTANCE
// ==========================================

let currentLatitude = null;
let currentLongitude = null;

function getLocation() {
    const result = document.getElementById("locationResult");
    const mapLink = document.getElementById("mapLink");

    if (!navigator.geolocation) {
        result.textContent = "Location is not supported by this browser.";
        return;
    }

    result.textContent = "Getting your location...";

    navigator.geolocation.getCurrentPosition(
        function (position) {
            currentLatitude = position.coords.latitude;
            currentLongitude = position.coords.longitude;

            result.textContent =
                "Latitude: " + currentLatitude.toFixed(5) +
                " | Longitude: " + currentLongitude.toFixed(5);

            mapLink.href =
                "https://www.google.com/maps?q=" +
                currentLatitude + "," + currentLongitude;

            mapLink.classList.remove("hidden");
        },

        function () {
            result.textContent =
                "Unable to get location. Please allow location access.";
        },

        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }
    );
}


// ==========================================
// POLICE STATION SEARCH
// ==========================================

function findPoliceStations() {
    const results = [
        document.getElementById("policeResultsFull")
    ];

    if (currentLatitude === null || currentLongitude === null) {
        alert("Please get your current location first.");
        navigateTo("locationSection");
        return;
    }

    const url =
        "https://www.google.com/maps/search/police+station/@" +
        currentLatitude + "," + currentLongitude + ",14z";

    results.forEach(function (container) {
        if (!container) return;

        container.innerHTML = "";

        const item = document.createElement("div");
        item.className = "result-item";

        const heading = document.createElement("h3");
        heading.textContent = "Nearby Police Stations";

        const description = document.createElement("p");
        description.textContent =
            "Open Google Maps to view police stations near your location.";

        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "text-link";
        link.textContent = "View Police Stations →";

        item.appendChild(heading);
        item.appendChild(description);
        item.appendChild(link);

        container.appendChild(item);
    });
}


// ==========================================
// TRUSTED CONTACTS
// ==========================================

let trustedContacts = [];

function renderContacts() {
    const list = document.getElementById("contactsList");
    list.innerHTML = "";

    trustedContacts.forEach(function (contact, index) {
        const item = document.createElement("div");
        item.className = "contact-item";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = contact.name;

        const phone = document.createElement("p");
        phone.textContent = contact.phone;

        details.appendChild(name);
        details.appendChild(phone);

        const actions = document.createElement("div");
        actions.className = "contact-actions";

        const callButton = document.createElement("a");
        callButton.className = "small-button";
        callButton.href = "tel:" + contact.phone;
        callButton.textContent = "Call";

        const smsButton = document.createElement("a");
        smsButton.className = "small-button";
        smsButton.href =
            "sms:" + contact.phone +
            "?body=" + encodeURIComponent(
                "Emergency! I need assistance. Please contact me."
            );
        smsButton.textContent = "SMS";

        const deleteButton = document.createElement("button");
        deleteButton.className = "small-button delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.onclick = function () {
            trustedContacts.splice(index, 1);
            renderContacts();
        };

        actions.appendChild(callButton);
        actions.appendChild(smsButton);
        actions.appendChild(deleteButton);

        item.appendChild(details);
        item.appendChild(actions);

        list.appendChild(item);
    });
}

document.getElementById("contactForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("contactName").value.trim();
    const phone = document.getElementById("contactPhone").value.trim();

    if (!name || !phone) {
        alert("Please enter the contact name and phone number.");
        return;
    }

    trustedContacts.push({
        name: name,
        phone: phone
    });

    this.reset();
    renderContacts();
});


// ==========================================
// SOS MESSAGE
// ==========================================

function sendSOSMessage() {
    if (trustedContacts.length === 0) {
        alert("Please add trusted contacts first.");
        return;
    }

    let message =
        "SOS! I need emergency assistance. Please contact me.";

    if (currentLatitude !== null && currentLongitude !== null) {
        message +=
            " My location: https://www.google.com/maps?q=" +
            currentLatitude + "," + currentLongitude;
    }

    // Opens the messaging app.
    // The user must select recipients and send the message.

    const smsLink =
        "sms:?body=" + encodeURIComponent(message);

    window.location.href = smsLink;
}


// ==========================================
// SIMPLE AI ASSISTANT DEMONSTRATION
// ==========================================

document.getElementById("chatForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const input = document.getElementById("chatInput");
    const message = input.value.trim();

    if (!message) return;

    addChatMessage(message, "user-message");
    input.value = "";

    setTimeout(function () {
        const response = getSafetyResponse(message);
        addChatMessage(response, "assistant-message");
    }, 400);
});

function addChatMessage(message, className) {
    const chat = document.getElementById("chatMessages");

    const bubble = document.createElement("div");
    bubble.className = "chat-bubble " + className;
    bubble.textContent = message;

    chat.appendChild(bubble);
    chat.scrollTop = chat.scrollHeight;
}

function getSafetyResponse(message) {
    const text = message.toLowerCase();

    if (text.includes("emergency") || text.includes("help")) {
        return "If you are in immediate danger, contact India's emergency number 112. Move to a safer public place if possible.";
    }

    if (text.includes("location") || text.includes("share")) {
        return "You can use the Location section to view your location and open it in Google Maps. Share it only with people you trust.";
    }

    if (text.includes("police")) {
        return "Use the Police Stations section to search for nearby police stations through Google Maps.";
    }

    return "Stay aware of your surroundings, keep your phone charged, and contact someone you trust if you feel unsafe. This is general safety guidance, not an emergency service.";
}

function deleteChat() {
    const chat = document.getElementById("chatMessages");

    chat.innerHTML = "";

    addChatMessage(
        "Chat history cleared. How can I help you with general safety information?",
        "assistant-message"
    );
}
