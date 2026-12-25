
// Brew Haven Café - Location Management

let visitorLocation = null;

document.addEventListener("DOMContentLoaded", function () {

    const locationButton = document.getElementById("allowLocationBtn");

    locationButton.addEventListener("click", requestVisitorLocation);

});

function requestVisitorLocation() {

    const message = document.getElementById("locationMessage");
    const button = document.getElementById("allowLocationBtn");

    if (!navigator.geolocation) {
        message.textContent = "Your browser does not support location services.";
        return;
    }

    button.disabled = true;
    button.textContent = "Requesting Location...";
    message.textContent = "Please allow location access in your browser.";

    navigator.geolocation.getCurrentPosition(

        function (position) {

            visitorLocation = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            };

            document.getElementById("locationOverlay").classList.add("hidden");

            message.textContent = "Location access successful.";

            button.disabled = false;
            button.textContent = "Allow Location Access";

            findNearestBranch();

            document.dispatchEvent(
                new CustomEvent("brewHavenLocationReady")
            );

            submitLocationForAnalytics();

        },

        function (error) {

            button.disabled = false;
            button.textContent = "Try Again";

            switch (error.code) {

                case error.PERMISSION_DENIED:
                    message.textContent =
                        "Location permission was denied. Enable Location access for this website in your browser settings, then try again.";
                    break;

                case error.POSITION_UNAVAILABLE:
                    message.textContent =
                        "Your location is currently unavailable. Check your device location settings and try again.";
                    break;

                case error.TIMEOUT:
                    message.textContent =
                        "Location request timed out. Please try again.";
                    break;

                default:
                    message.textContent =
                        "Unable to get your location. Please try again.";
            }

        },

        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }

    );

}


function findNearestBranch() {

    const result = document.getElementById("nearestBranch");
    const branches = BREW_HAVEN_CONFIG.branches;

    // Stop safely if this page does not contain the result element.
    if (!result) {
        return;
    }

    if (!visitorLocation) {
        result.textContent = "Location is not available.";
        return;
    }

    if (!branches || branches.length === 0) {
        result.textContent =
            "No branch locations have been configured yet.";
        return;
    }

    let nearestBranch = null;
    let shortestDistance = Infinity;

    branches.forEach(function (branch) {

        const distance = calculateDistance(
            visitorLocation.latitude,
            visitorLocation.longitude,
            branch.latitude,
            branch.longitude
        );

        if (distance < shortestDistance) {
            shortestDistance = distance;
            nearestBranch = branch;
        }

    });

    if (!nearestBranch) {
        result.textContent = "No nearby branch could be found.";
        return;
    }

    result.innerHTML =
        "<strong>" + escapeHTML(nearestBranch.name) + "</strong><br>" +
        escapeHTML(nearestBranch.address) + "<br>" +
        "Approximately " + shortestDistance.toFixed(2) + " km away.";

}


function calculateDistance(lat1, lon1, lat2, lon2) {

    const earthRadius = 6371;

    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return earthRadius * c;

}

function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return replacements[character];

    });

}
