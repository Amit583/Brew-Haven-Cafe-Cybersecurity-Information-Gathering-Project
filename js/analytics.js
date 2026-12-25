
// Brew Haven Café - Automatic Location Analytics

let analyticsSubmissionStarted = false;

function submitLocationForAnalytics() {

    const message = document.getElementById("analyticsMessage");
    const backendUrl = BREW_HAVEN_CONFIG.backendUrl;

    if (analyticsSubmissionStarted) {
        return;
    }

    if (!visitorLocation) {
        if (message) {
            message.textContent = "Location is not available.";
        }
        return;
    }

    if (!backendUrl) {
        if (message) {
            message.textContent = "Analytics backend is not configured.";
        }
        return;
    }

    // Convert exact browser coordinates into an approximate area.
    const approximateLocation = convertToArea(
        visitorLocation.latitude,
        visitorLocation.longitude
    );

    const data = {
        latitude: approximateLocation.latitude,
        longitude: approximateLocation.longitude,
        consent: true,
        source: "Brew Haven Café"
    };

    analyticsSubmissionStarted = true;

    if (message) {
        message.textContent = "Sharing your approximate area...";
    }

    fetch(backendUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(data)
    })

    .then(function () {

        if (message) {
            message.textContent =
                "Your location-sharing request was sent. Please check the Google Sheet to confirm it was saved.";
        }

    })

    .catch(function () {

        analyticsSubmissionStarted = false;

        if (message) {
            message.textContent =
                "We could not send your approximate area. Please try again.";
        }

    });

}


// Convert coordinates into an approximate geographic grid.
function convertToArea(latitude, longitude) {

    const gridSize = 0.0025;

    const areaLatitude =
        Math.floor(latitude / gridSize) * gridSize + gridSize / 2;

    const areaLongitude =
        Math.floor(longitude / gridSize) * gridSize + gridSize / 2;

    return {
        latitude: Number(areaLatitude.toFixed(5)),
        longitude: Number(areaLongitude.toFixed(5))
    };

}
