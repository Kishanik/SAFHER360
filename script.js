// ==========================================
// SAFEHER - MAIN JAVASCRIPT
// ==========================================

// ==========================================
// GOOGLE SIGN-IN CONFIGURATION
// ==========================================

const GOOGLE_CLIENT_ID =
    "1019689067917-m34cepuh2ddl59cdf3hq53f5j05ij5v7.apps.googleusercontent.com";

const APPS_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbxFVZa0gP7qCb9k9u6hxCp-EfnSAq7IylEQYutC9SsE1FIoGyUsdDqqLkUTefjyotoc3Q/exec";

// Email returned by the verified Google sign-in response.
let currentUserEmail = "";


// ==========================================
// INTRO PAGE
// ==========================================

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

    if (!targetPage) {
        console.error("Page not found:", pageId);
        return;
    }

    document.querySelectorAll(".page").forEach(function (page) {
        page.classList.add("hidden");
    });

    targetPage.classList.remove("hidden");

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

    if (button) {
        button.classList.add("selected");
    }

    document.documentElement.lang =
        language === "ta" ? "ta" : "en";
}

function showAuth() {
    showPage("authPage");

    const title = document.getElementById("authTitle");
    const description = document.getElementById("authDescription");
    const status = document.getElementById("googleSignInStatus");

    if (selectedLanguage === "ta") {
        if (title) {
            title.textContent = "SafeHer-க்கு வரவேற்கிறோம்";
        }

        if (description) {
            description.textContent =
                "உங்கள் பாதுகாப்பு டாஷ்போர்டை அணுக Google கணக்கில் உள்நுழையவும்.";
        }

        if (status) {
            status.textContent =
                "உங்கள் Google கணக்கு சரிபார்க்கப்படும்.";
        }
    } else {
        if (title) {
            title.textContent = "Welcome to SafeHer";
        }

        if (description) {
            description.textContent =
                "Sign in with your Google account to access your safety dashboard.";
        }

        if (status) {
            status.textContent =
                "Your Google account will be verified before sign-in.";
        }
    }
}


// ==========================================
// GOOGLE SIGN-IN BUTTON
// ==========================================

function initializeGoogleSignIn() {
    const buttonContainer =
        document.getElementById("googleSignInButton");

    const status =
        document.getElementById("googleSignInStatus");

    if (!buttonContainer) {
        console.error("Google Sign-In button container is missing.");
        return;
    }

    if (!window.google || !google.accounts || !google.accounts.id) {
        console.error("Google Identity Services did not load.");

        if (status) {
            status.textContent =
                "Google Sign-In could not load. Please refresh the page.";
        }

        return;
    }

    google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleSignIn
    });

    buttonContainer.innerHTML = "";

    google.accounts.id.renderButton(buttonContainer, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "signin_with",
        width: 280
    });

    if (status) {
        status.textContent =
            "Your Google account will be verified before sign-in.";
    }
}


// ==========================================
// HANDLE GOOGLE SIGN-IN RESPONSE
// ==========================================

function handleGoogleSignIn(response) {
    const status =
        document.getElementById("googleSignInStatus");

    const credentialInput =
        document.getElementById("googleCredential");

    const authForm =
        document.getElementById("safeherAuthForm");

    if (!response || !response.credential) {
        if (status) {
            status.textContent =
                "Google Sign-In did not return a credential. Please try again.";
        }

        return;
    }

    if (!credentialInput || !authForm) {
        console.error(
            "Google credential input or authentication form is missing."
        );

        if (status) {
            status.textContent =
                "The sign-in form is incomplete. Please check the website setup.";
        }

        return;
    }

    if (status) {
        status.textContent = "Verifying your Google account…";
    }

    credentialInput.value = response.credential;
    authForm.action = APPS_SCRIPT_URL;
    authForm.submit();
}


// ==========================================
// RECEIVE RESULT FROM APPS SCRIPT
// ==========================================

window.addEventListener("message", function (event) {
    const status = document.getElementById("googleSignInStatus");

    // Diagnostic information only.
    // Do not log credentials or other private account data.
    console.log("SafeHer: message event received.");
    console.log("SafeHer: message origin:", event.origin);

    // Accept only HTTPS messages from an Apps Script Google host.
    let isAppsScriptOrigin = false;

    try {
        const messageUrl = new URL(event.origin);

        isAppsScriptOrigin =
            messageUrl.protocol === "https:" &&
            messageUrl.hostname.endsWith("-script.googleusercontent.com");
    } catch (error) {
        isAppsScriptOrigin = false;
    }

    if (!isAppsScriptOrigin) {
        console.warn(
            "SafeHer: ignoring message from an unexpected origin."
        );
        return;
    }

    // Ignore messages that do not use SafeHer's expected format.
    if (
        typeof event.data !== "string" ||
        !event.data.startsWith("SAFEHER_RESULT:")
    ) {
        console.warn(
            "SafeHer: ignoring message with an unexpected format."
        );
        return;
    }

    try {
        const encoded =
            event.data.substring("SAFEHER_RESULT:".length);

        // Decode Base64 as UTF-8 so names and messages can contain
        // Tamil or other non-English characters.
        const binaryString = atob(encoded);

        const bytes = Uint8Array.from(
            binaryString,
            function (character) {
                return character.charCodeAt(0);
            }
        );

        const decoded = new TextDecoder("utf-8").decode(bytes);
        const result = JSON.parse(decoded);

        console.log("SafeHer: Apps Script response parsed.");
        console.log("SafeHer: sign-in successful:", result.success);

        if (!result.success) {
            console.error(
                "SafeHer: Apps Script reported that verification failed."
            );

            if (status) {
                status.textContent =
                    "Sign-in could not be verified. Please try again.";
            }

            return;
        }

        // Keep the verified email for complaint submission and tracking.
        currentUserEmail = String(result.email || "").trim();
        if (!currentUserEmail) {
    if (status) {
        status.textContent =
            "Sign-in succeeded, but the account email was not received. Please sign in again.";
    }
    return;
}

        const greeting =
            document.getElementById("dashboardGreeting");

        if (greeting) {
            greeting.textContent =
                "Welcome to SafeHer, " + (result.name || "User");
        }

        if (status) {
            status.textContent = result.emailSent
                ? "Signed in. A confirmation email was sent to " + result.email
                : "Signed in, but the confirmation email could not be sent.";
        }

        // Open the dashboard after successful verification.
        showPage("dashboardPage");

    } catch (error) {
        console.error("SafeHer: sign-in result error:", error);

        if (status) {
            status.textContent =
                "Something went wrong while verifying your sign-in. Please try again.";
        }
    }
});


// ==========================================
// SIGN OUT
// ==========================================

function signOut() {
    const confirmed =
        confirm("Are you sure you want to sign out?");

    if (!confirmed) {
        return;
    }

    currentUserEmail = "";
    showPage("authPage");

    alert("You have returned to the login screen.");
}


// ==========================================
// LOCATION ASSISTANCE
// ==========================================

let currentLatitude = null;
let currentLongitude = null;

function getLocation() {
    const result =
        document.getElementById("locationResult");

    const mapLink =
        document.getElementById("mapLink");

    if (!navigator.geolocation) {
        if (result) {
            result.textContent =
                "Location is not supported by this browser.";
        }

        return;
    }

    if (result) {
        result.textContent = "Getting your location...";
    }

    navigator.geolocation.getCurrentPosition(
        function (position) {
            currentLatitude = position.coords.latitude;
            currentLongitude = position.coords.longitude;

            if (result) {
                result.textContent =
                    "Latitude: " + currentLatitude.toFixed(5) +
                    " | Longitude: " + currentLongitude.toFixed(5);
            }

            if (mapLink) {
                mapLink.href =
                    "https://www.google.com/maps?q=" +
                    currentLatitude + "," + currentLongitude;

                mapLink.classList.remove("hidden");
            }
        },

        function () {
            if (result) {
                result.textContent =
                    "Unable to get location. Please allow location access.";
            }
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
    const container =
        document.getElementById("policeResultsFull");

    if (currentLatitude === null || currentLongitude === null) {
        alert("Please get your current location first.");

        if (typeof navigateTo === "function") {
            navigateTo("locationSection");
        }

        return;
    }

    const url =
        "https://www.google.com/maps/search/police+station/@" +
        currentLatitude + "," + currentLongitude + ",14z";

    if (!container) {
        console.error("Police station results container is missing.");
        return;
    }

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
}


// ==========================================
// TRUSTED CONTACTS
// ==========================================

let trustedContacts = [];

function renderContacts() {
    const list =
        document.getElementById("contactsList");

    if (!list) {
        return;
    }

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

const contactForm =
    document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name =
            document.getElementById("contactName").value.trim();

        const phone =
            document.getElementById("contactPhone").value.trim();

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
}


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

const chatForm =
    document.getElementById("chatForm");

if (chatForm) {
    chatForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const input =
            document.getElementById("chatInput");

        if (!input) {
            return;
        }

        const message = input.value.trim();

        if (!message) {
            return;
        }

        addChatMessage(message, "user-message");
        input.value = "";

        setTimeout(function () {
            const response = getSafetyResponse(message);
            addChatMessage(response, "assistant-message");
        }, 400);
    });
}

function addChatMessage(message, className) {
    const chat =
        document.getElementById("chatMessages");

    if (!chat) {
        return;
    }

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
    const chat =
        document.getElementById("chatMessages");

    if (!chat) {
        return;
    }

    chat.innerHTML = "";

    addChatMessage(
        "Chat history cleared. How can I help you with general safety information?",
        "assistant-message"
    );
}


// ==========================================
// DASHBOARD NAVIGATION
// ==========================================

window.navigateTo = function (sectionId, clickedButton) {
    const dashboard = document.getElementById("dashboardPage");
    const targetSection = document.getElementById(sectionId);

    if (!dashboard || !targetSection) {
        console.error("SafeHer: dashboard section not found:", sectionId);
        return;
    }

    // Show the dashboard if it is currently hidden.
    dashboard.classList.remove("hidden");

    // Hide all dashboard sections.
    document.querySelectorAll(".dashboard-section").forEach(function (section) {
        section.classList.add("hidden");
    });

    // Show the selected section.
    targetSection.classList.remove("hidden");

    // Update the selected sidebar button.
    document.querySelectorAll(".side-navigation .nav-button").forEach(
        function (button) {
            button.classList.toggle(
                "active",
                button.dataset.section === sectionId
            );
        }
    );

    // Scroll the dashboard content back to the top.
    const dashboardContent = document.querySelector(".dashboard-content");

    if (dashboardContent) {
        dashboardContent.scrollTop = 0;
    }
};


/* ==========================================
   SAFEHER - CIVIC COMPLAINT SUBMISSION
   ========================================== */

const CIVIC_COMPLAINT_API =
    "https://script.google.com/macros/s/AKfycby02oA-2x9kezkH-oxY8hy4CFDcCP7gY7jWdohLXImQAR34lLqS2v_Ba50XHzS9kwEkvw/exec";

function initializeCivicComplaintForm() {
    const form = document.getElementById("civicComplaintForm");

    if (!form) {
        console.warn("SafeHer: civicComplaintForm was not found.");
        return;
    }

    // Prevent attaching the submit handler more than once.
    if (form.dataset.initialized === "true") return;
    form.dataset.initialized = "true";

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const message = document.getElementById("complaintMessage");
        const submitButton = form.querySelector('button[type="submit"]');

        const titleInput = document.getElementById("complaintTitle");
        const categoryInput = document.getElementById("complaintCategory");
        const descriptionInput = document.getElementById("complaintDescription");
        const locationInput = document.getElementById("complaintLocation");

        if (
            !message ||
            !submitButton ||
            !titleInput ||
            !categoryInput ||
            !descriptionInput ||
            !locationInput
        ) {
            console.error("SafeHer: one or more complaint form elements are missing.");

            if (message) {
                message.textContent =
                    "The complaint form is incomplete. Please refresh the page.";
            }

            return;
        }

        const data = {
            action: "submit",
            email: currentUserEmail,
            title: titleInput.value.trim(),
            category: categoryInput.value,
            description: descriptionInput.value.trim(),
            location: locationInput.value.trim()
        };

        if (
            !data.email ||
            !data.title ||
            !data.category ||
            !data.description ||
            !data.location
        ) {
            message.textContent =
                "Please sign in again and complete all required complaint fields.";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";
        message.textContent = "";

        try {
            const response = await fetch(CIVIC_COMPLAINT_API, {
                method: "POST",
                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error("The server returned HTTP " + response.status);
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message || "Complaint submission failed.");
            }

            message.textContent =
                "Complaint submitted successfully. Your Complaint ID is: " +
                (result.complaintID || "Not provided");

            form.reset();

        } catch (error) {
            console.error("SafeHer complaint submission error:", error);

            message.textContent =
                "Could not confirm submission. Check your Apps Script deployment and browser console, then try again.";
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Complaint";
        }
    });
}

// Works whether this script loads before or after DOMContentLoaded.
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeCivicComplaintForm);
} else {
    initializeCivicComplaintForm();
}


// ==========================================
// SAFEHER - TRACK COMPLAINT
// ==========================================

const trackComplaintForm =
    document.getElementById("trackComplaintForm");

if (trackComplaintForm) {
    trackComplaintForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const message = document.getElementById("trackComplaintMessage");
        const result = document.getElementById("trackComplaintResult");

        message.textContent = "Searching for your complaint...";
        result.classList.add("hidden");

        const complaintID =
            document.getElementById("trackComplaintID").value.trim();

        const email =
            document.getElementById("trackComplaintEmail").value.trim();

        try {
            const response = await fetch(CIVIC_COMPLAINT_API, {
                method: "POST",
                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },
                body: JSON.stringify({
                    action: "track",
                    complaintID: complaintID,
                    email: email
                })
            });

            const data = await response.json();

            if (!data.success) {
                message.textContent =
                    data.message || "Complaint could not be found.";
                return;
            }

            const complaint = data.complaint;

            document.getElementById("trackResultID").textContent =
                complaint.complaintID || "";

            document.getElementById("trackResultTitle").textContent =
                complaint.title || "";

            document.getElementById("trackResultDepartment").textContent =
                complaint.department || "Not assigned";

            document.getElementById("trackResultStatus").textContent =
                complaint.status || "Submitted";

            document.getElementById("trackResultSubmitted").textContent =
                formatTrackingDate(complaint.submittedAt);

            document.getElementById("trackResultUpdated").textContent =
                formatTrackingDate(complaint.updatedAt);

            document.getElementById("trackResultDeadline").textContent =
                formatTrackingDate(complaint.resolutionDeadline);

            result.classList.remove("hidden");
            message.textContent = "";

        } catch (error) {
            console.error("SafeHer tracking error:", error);

            message.textContent =
                "Unable to track the complaint right now. Please try again.";
        }
    });
}

function formatTrackingDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (isNaN(date.getTime())) return "Not available";

    return date.toLocaleString();
}
