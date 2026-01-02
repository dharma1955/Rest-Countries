const apis = "https://restcountries.com/v3.1/all?fields=name,flags,capital,region,cca2,cca3,population,languages,latlng";

const searchInput = document.getElementById("search");
const searchRegion = document.getElementById("region");
const container = document.getElementById("container");
const paginationDiv = document.getElementById("pagination");

let allData = [];
let currentList = [];
let currentPage = 1;
const ITEMS_PER_PAGE = 24;

fetch(apis)
.then(response => response.json())
.then(data => {
    allData = data;
    currentList = data;
    displayCountries(currentList);
});

searchInput.addEventListener("input", () => {
    const value = searchInput.value.toLowerCase();

    const filtered = allData.filter(country => {
        const nameMatch = country.name.common.toLowerCase().includes(value);
        const capitalMatch = country.capital && country.capital.join(" ").toLowerCase().includes(value);

        const code2Match = country.cca2 && country.cca2.toLowerCase().includes(value);
        const code3Match = country.cca3 && country.cca3.toLowerCase().includes(value);
        return nameMatch || capitalMatch || code2Match || code3Match;
    });

    currentPage = 1;
    currentList = filtered;
    
    displayCountries(currentList);
});

searchRegion.addEventListener("change", () => {
    const selectedRegion = searchRegion.value.toLowerCase();

    if (selectedRegion === "select" || selectedRegion === "") {
        currentList = allData;
    } else {
        currentList = allData.filter(country =>
            country.region.toLowerCase() === selectedRegion
        );
    }

    currentPage = 1;
    displayCountries(currentList);
});

function displayCountries(list) {
    container.innerHTML = "";

    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    const pageItems = list.slice(start, end);

    pageItems.forEach(country => {
        container.innerHTML += 
            "<div class='card' onclick='openDetails(\"" + country.cca3 + "\")'>" +
                "<img src='" + country.flags.png + "' width='70'>" +
                "<h3>" + country.name.common + "</h3>" +
                "<p>Capital: " + (country.capital ? country.capital[0] : "No capital") + "</p>" +
                "<p>Region: " + country.region + "</p>" +
            "</div>";
    });

    renderPagination();
}

function renderPagination() {
    paginationDiv.innerHTML = "";

    const totalPages = Math.ceil(currentList.length / ITEMS_PER_PAGE);

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement("button");
        btn.innerText = i;

        if (i === currentPage) {
            btn.classList.add("active");
        }

        btn.addEventListener("click", () => {
            currentPage = i;
            displayCountries(currentList);
        });

        paginationDiv.appendChild(btn);
    }
}

function openDetails(code) {
    const detailsDiv = document.getElementById("details");

    const country = allData.find(c => c.cca3 === code);
    if (!country) return;

    const languages = country.languages
        ? Object.values(country.languages).join(", ")
        : "N/A";

    container.style.display = "none";
    paginationDiv.style.display = "none";
    detailsDiv.style.display = "flex";

    detailsDiv.innerHTML = `
        <button onclick="goBack()">⬅ Back</button>

        <div class="details-card">
            <img src="${country.flags.svg}" alt="Flag">

            <h1>${country.name.common}</h1>
            <p><b>Capital:</b> ${country.capital ? country.capital[0] : "N/A"}</p>
            <p><b>Region:</b> ${country.region}</p>
            <p><b>Population:</b> ${country.population.toLocaleString()}</p>
            <p><b>Languages:</b> ${languages}</p>

            <p>
              <b>Map:</b>
              <a href="https://www.google.com/maps?q=${country.latlng[0]},${country.latlng[1]}" target="_blank">
                View on Google Maps
              </a>
            </p>
        </div>
    `;
}

function goBack() {
    document.getElementById("details").style.display = "none";
    container.style.display = "grid";
    paginationDiv.style.display = "flex";
}

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        themeToggle.innerText = "☀️ Light Mode";
    } else {
        themeToggle.innerText = "🌙 Dark Mode";
    }
});
