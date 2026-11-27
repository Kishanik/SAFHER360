
"use strict";

// ========================================
// SAFEHER - WOMEN SAFETY WEBSITE
// ========================================

// Current location of the user
let currentLocation = null;

// Trusted contacts
let trustedContacts = [];

// Local storage key
const CONTACTS_STORAGE_KEY = "safeherContacts";


// ========================================
// LOAD TRUSTED CONTACTS
// ========================================

function loadContacts() {

    try {

        const savedContacts = localStorage.getItem(
            CONTACTS_STORAGE_KEY
        );

        if (savedContacts) {

            const parsedContacts = JSON.parse(savedContacts);

            if (Array.isArray(parsedContacts)) {
                trustedContacts = parsedContacts;
            }

        }

    } catch (error) {

        console.error("Unable to load contacts:", error);

        trustedContacts = [];

    }

}


// ========================================
// SAVE TRUSTED CONTACTS
// ========================================

function saveContacts() {

    try {

        localStorage.setItem(
            CONTACTS_STORAGE_KEY,
            JSON.stringify(trustedContacts)
        );

    } catch (error) {

        console.error("Unable to save contacts:", error);

        showMessage(
            "contactMessage",
            "Unable to save contacts in this browser."
        );

    }

}


// ========================================
// ADD BALA AS DEFAULT CONTACT
// ========================================

function addDefaultContact() {

    const balaNumber = "7695984629";

    const balaExists = trustedContacts.some(function(contact) {

        return normalizePhoneNumber(contact.number) ===
            normalizePhoneNumber(balaNumber);

    });

    if (!balaExists) {

        trustedContacts.push({

            id: "bala-" + Date.now(),

            name: "Bala",

            number: balaNumber

        });

        saveContacts();

    }

}


// ========================================
// NORMALIZE PHONE NUMBER
// ========================================

function normalizePhoneNumber(number) {

    return String(number || "").replace(/\D/g, "");

}


// ========================================
// ADD NEW TRUSTED CONTACT
// ========================================

function addContact() {

    const nameInput = document.getElementById("contactName");

    const numberInput = document.getElementById("contactNumber");

    if (!nameInput || !numberInput) {
        return;
    }

    const name = nameInput.value.trim();

    const number = numberInput.value.trim();

    if (!name || !number) {

        alert("Please enter the contact name and phone number.");

        return;

    }

    // Basic phone number validation
    if (!/^\+?[0-9\s()-]{7,20}$/.test(number)) {

        alert("Please enter a valid phone number.");

        return;

    }

    // Prevent duplicate phone numbers
    const duplicate = trustedContacts.some(function(contact) {

        return normalizePhoneNumber(contact.number) ===
            normalizePhoneNumber(number);

    });

    if (duplicate) {

        alert("This phone number is already in your trusted contacts.");

        return;

    }

    const contact = {

        id: "contact-" + Date.now() + "-" +
            Math.random().toString(36).slice(2, 8),

        name: name,

        number: number

    };

    trustedContacts.push(contact);

    saveContacts();

    nameInput.value = "";

    numberInput.value = "";

    renderContacts();

    showMessage(
        "contactMessage",
        name + " added to your trusted contacts."
    );

}


// ========================================
// DISPLAY TRUSTED CONTACTS
// ========================================

function renderContacts() {

    const list = document.getElementById("contactList");

    if (!list) {
        return;
    }

    list.innerHTML = "";

    if (trustedContacts.length === 0) {

        const emptyItem = document.createElement("li");

        emptyItem.textContent = "No trusted contacts added yet.";

        list.appendChild(emptyItem);

        return;

    }

    trustedContacts.forEach(function(contact) {

        const item = document.createElement("li");

        // Contact name and number
        const contactText = document.createElement("span");

        contactText.textContent =
            contact.name + " - " + contact.number;

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.textContent = "🗑️ Delete";

        deleteButton.className = "delete-btn";

        deleteButton.onclick = function() {

            removeContact(contact.id);

        };

        // Call button at the end
        const callButton = document.createElement("a");

        callButton.textContent = "📞 Call";

        callButton.className = "call-btn";

        callButton.href = "tel:" + contact.number.replace(
            /[\s()-]/g,
            ""
        );

        callButton.setAttribute(
            "aria-label",
            "Call " + contact.name
        );

        // Add elements in order
        item.appendChild(contactText);

        item.appendChild(deleteButton);

        item.appendChild(callButton);

        list.appendChild(item);

    });

}


// ========================================
// DELETE TRUSTED CONTACT
// ========================================

function removeContact(id) {

    const contact = trustedContacts.find(function(item) {

        return String(item.id) === String(id);

    });

    if (!contact) {
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to remove " +
        contact.name +
        " from your trusted contacts?"
    );

    if (!confirmed) {
        return;
    }

    trustedContacts = trustedContacts.filter(function(item) {

        return String(item.id) !== String(id);

    });

    saveContacts();

    renderContacts();

    showMessage(
        "contactMessage",
        contact.name + " removed from trusted contacts."
    );

}


// ========================================
// SHOW STATUS MESSAGE
// ========================================

function showMessage(elementId, message) {

    const element = document.getElementById(elementId);

    if (element) {

        element.textContent = message;

    }

}


// ========================================
// GET CURRENT LOCATION
// ========================================

function getLocation() {

    const result = document.getElementById("locationResult");

    if (!navigator.geolocation) {

        showMessage(
            "locationResult",
            "Your browser does not support location access."
        );

        return;

    }

    showMessage(
        "locationResult",
        "Requesting your location permission..."
    );

    navigator.geolocation.getCurrentPosition(

        function(position) {

            const latitude = position.coords.latitude;

            const longitude = position.coords.longitude;

            currentLocation = {

                latitude: latitude,

                longitude: longitude

            };

            showMessage(
                "locationResult",
                "Your location was obtained successfully."
            );

            // Google Maps URL
            const mapURL =
                "https://www.google.com/maps?q=" +
                latitude + "," + longitude;

            const mapLink = document.getElementById("mapLink");

            if (mapLink) {

                mapLink.href = mapURL;

                mapLink.style.display = "inline-block";

            }

            // Display map
            showMap(latitude, longitude);

        },

        function(error) {

            currentLocation = null;

            let errorMessage =
                "Unable to get your location.";

            if (error.code === error.PERMISSION_DENIED) {

                errorMessage =
                    "Location permission was denied. Please allow location access.";

            } else if (error.code === error.POSITION_UNAVAILABLE) {

                errorMessage =
                    "Your location is currently unavailable.";

            } else if (error.code === error.TIMEOUT) {

                errorMessage =
                    "Location request timed out. Please try again.";

            }

            showMessage("locationResult", errorMessage);

        },

        {

            enableHighAccuracy: true,

            timeout: 15000,

            maximumAge: 0

        }

    );

}


// ========================================
// DISPLAY GOOGLE MAPS
// ========================================

function showMap(latitude, longitude) {

    const container = document.getElementById("mapContainer");

    if (!container) {
        return;
    }

    const mapURL =
        "https://www.google.com/maps?q=" +
        latitude + "," + longitude +
        "&output=embed";

    container.innerHTML = "";

    const iframe = document.createElement("iframe");

    iframe.src = mapURL;

    iframe.width = "100%";

    iframe.height = "250";

    iframe.style.border = "0";

    iframe.title = "Your current location";

    iframe.loading = "lazy";

    iframe.referrerPolicy = "no-referrer-when-downgrade";

    container.appendChild(iframe);

}


// ========================================
// GET LOCATION AS A PROMISE
// ========================================

function getCurrentPosition() {

    return new Promise(function(resolve, reject) {

        if (!navigator.geolocation) {

            reject(
                new Error("Location is not supported by this browser.")
            );

            return;

        }

        navigator.geolocation.getCurrentPosition(

            resolve,

            reject,

            {

                enableHighAccuracy: true,

                timeout: 15000,

                maximumAge: 0

            }

        );

    });

}


// ========================================
// SOS DEMO
// ========================================
async function sendSOS() {

    const status = document.getElementById("sosMessage");

    if (trustedContacts.length === 0) {
        status.textContent =
            "Please add trusted contacts before sending SOS.";
        return;
    }

    let locationURL = "Location unavailable";

    // Get the current location
    try {
        const position = currentLocation
            ? null
            : await getCurrentPosition();

        if (position) {
            currentLocation = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            };
        }

        if (currentLocation) {
            locationURL =
                "https://www.google.com/maps?q=" +
                currentLocation.latitude + "," +
                currentLocation.longitude;
        }

    } catch (error) {
        console.error("Location unavailable:", error);
    }

    // Collect all trusted contact numbers
    const phoneNumbers = trustedContacts.map(function(contact) {
        return contact.number.replace(/[\s()-]/g, "");
    });

    // Prepare the SOS message
    const message =
        "SOS ALERT from SafeHer!\n\n" +
        "I may need emergency assistance. " +
        "Please contact me as soon as possible.\n\n" +
        "My current location: " + locationURL;

    // Confirm before opening the messaging app
    const confirmed = confirm(
        "Prepare an SOS message for all " +
        trustedContacts.length +
        " trusted contacts?"
    );

    if (!confirmed) {
        status.textContent = "SOS message cancelled.";
        return;
    }

    // Create a multi-recipient SMS link
    const recipients = phoneNumbers.join(",");

    const smsURL =
        "sms:" + recipients +
        "?body=" + encodeURIComponent(message);

    status.textContent =
        "Opening your messaging app. Please review and send the SOS message to all trusted contacts.";

    window.location.href = smsURL;
}


// ========================================
// AI ASSISTANCE - CHAT MESSAGE
// ========================================

function addChatMessage(message, sender) {

    const chat = document.getElementById("chatMessages");

    if (!chat) {
        return;
    }

    const paragraph = document.createElement("p");

    if (sender === "user") {

        paragraph.textContent = "You: " + message;

    } else {

        paragraph.textContent =
            "SafeHer Assistant: " + message;

    }

    chat.appendChild(paragraph);

    chat.scrollTop = chat.scrollHeight;

}


// ========================================
// AI ASSISTANCE - ASK QUESTION
// ========================================

function askAI() {

    const input = document.getElementById("aiInput");

    if (!input) {
        return;
    }

    const question = input.value.trim();

    if (!question) {
        return;
    }

    // Display user's question
    addChatMessage(question, "user");

    // Clear input
    input.value = "";

    // Get demo response
    const answer = getSafetyResponse(question.toLowerCase());

    // Display assistant response
    addChatMessage(answer, "assistant");

}


// ========================================
// AI ASSISTANCE - DEMO RESPONSES
// ========================================

function getSafetyResponse(question) {

    // Emergency or danger
    if (
        question.includes("emergency") ||
        question.includes("danger") ||
        question.includes("help") ||
        question.includes("unsafe")
    ) {

        return "If you are in immediate danger, move to a safer public place if possible. Contact someone you trust or call India's emergency number 112. You can also use the SOS feature to prepare a message for your trusted contact.";

    }

    // Location assistance
    if (
        question.includes("location") ||
        question.includes("share") ||
        question.includes("map")
    ) {

        return "Open Location Assistance and select Get My Location. Allow location access when your browser asks. You can then use the SOS feature to include your location in a message to your trusted contact.";

    }

    // Trusted contacts
    if (
        question.includes("contact") ||
        question.includes("trusted") ||
        question.includes("bala")
    ) {

        return "Open Trusted Contacts to view your saved contacts. You can call a trusted person using the Call button or prepare an SOS message using the SOS feature.";

    }

    // Police or emergency number
    if (
        question.includes("police") ||
        question.includes("112")
    ) {

        return "In India, call 112 for emergency assistance. If possible, provide your location and explain the situation clearly.";

    }

    // SOS message
    if (
        question.includes("sos") ||
        question.includes("message") ||
        question.includes("sms")
    ) {

        return "Add a trusted contact and allow location access. When you select SOS, SafeHer prepares a message with your location link and opens your messaging app for you to review and send it.";

    }

    // Calling trusted contact
    if (
        question.includes("call") ||
        question.includes("phone")
    ) {

        return "Open Trusted Contacts and select the Call button next to the person you want to contact. Your phone's calling app will open with their number.";

    }

    // Default response
    return "I am the SafeHer safety assistance demo. You can ask about emergency help, sharing your location, trusted contacts, calling someone, or using the SOS feature. For immediate danger, contact emergency services.";

}


// ========================================
// DELETE AI CHAT
// ========================================

function deleteChat() {

    const chat = document.getElementById("chatMessages");

    if (!chat) {
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete the entire chat?"
    );

    if (confirmed) {

        chat.innerHTML = "";

        const welcomeMessage = document.createElement("div");

        welcomeMessage.className =
            "chat-bubble assistant-message";

        welcomeMessage.textContent =
            "Welcome to SafeHer. How can I help you with general safety information?";

        chat.appendChild(welcomeMessage);

    }

}

// ========================================
// INITIALIZE WEBSITE
// ========================================

document.addEventListener("DOMContentLoaded", function() {

    // Load existing contacts
    loadContacts();

    // Add Bala if not already saved
    addDefaultContact();

    // Display trusted contacts
    renderContacts();

});
