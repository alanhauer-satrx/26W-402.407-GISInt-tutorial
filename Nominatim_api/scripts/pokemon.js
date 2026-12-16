// 1. Connect the HTML form to the places where we will show the response.
const form = document.querySelector("#pokemon-form");
const nameInput = document.querySelector("#pokemon-name");
const requestButton = document.querySelector("#request-pokemon");
const apiStatus = document.querySelector("#api-status");
const summary = document.querySelector("#pokemon-summary");
const typesList = document.querySelector("#pokemon-types");
const jsonView = document.querySelector("#response-json");

const latInput = document.getElementById("latInput");
const lonInput = document.getElementById("lonInput");

async function requestPokemon(event) {
  event.preventDefault(); // Use JavaScript instead of opening a new page on submit.
  const name = nameInput.value.trim();
  console.log(name)
  if (name === "") {
    apiStatus.textContent = "Enter a Pokémon name or ID.";
    return; // Stop here if there is nothing to request.
  }
  // Keep the API address fixed; insert the requested name as one URL component.
// changed the api URL 

// kept first button for geocoding
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(name)}&format=jsonv2`;
  requestButton.disabled = true;
  apiStatus.textContent = "Requesting " + url;
  try {
    // 2. Wait for the response, check its status, then read its JSON body.
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }
    const data = await response.json();

// create response based on answer
    if (data.length === 0) {
      throw new Error("No matching location found");
    }

    const place = data[0];
    summary.textContent = `${place.display_name} — lat: ${place.lat}, lon: ${place.lon}`;

    typesList.replaceChildren();
    for (const itemData of data) {
      const item = document.createElement("li");
      item.textContent = `${itemData.display_name} (${itemData.lat}, ${itemData.lon})`;
      typesList.append(item);
    }

    jsonView.textContent = JSON.stringify(data, null, 2); // Show readable JSON text.
    apiStatus.textContent = "HTTP " + response.status + ": JSON received from " + url;
  } catch (error) {
    apiStatus.textContent = "Request failed: " + error.message +
      ". The last successful response stays below.";
  }
  requestButton.disabled = false;
}
// added 2nd button for reverse lookup
async function requestReverse(lat, lon) {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&format=jsonv2`;
  reverseButton.disabled = true;
  apiStatus.textContent = "Requesting " + url;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const place = await response.json();
    if (place.error) {
      throw new Error(place.error);
    }

    summary.textContent = `${place.display_name} — lat: ${place.lat}, lon: ${place.lon}`;
    jsonView.textContent = JSON.stringify(place, null, 2);
    apiStatus.textContent = "HTTP " + response.status + ": JSON received from " + url;
  } catch (error) {
    apiStatus.textContent =
      "Request failed: " + error.message + ". The last successful response stays below.";
  }

  reverseButton.disabled = false;
}

reverseButton.addEventListener("click", () => {
  requestReverse(latInput.value.trim(), lonInput.value.trim());
});

// Passing the function's name lets the form call it when submitted.
form.addEventListener("submit", requestPokemon);
