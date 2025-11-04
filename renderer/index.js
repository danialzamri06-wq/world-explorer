// index.js - Country search and information display
const $ = sel => document.querySelector(sel);

const resultEl = $('#result');
const searchBtn = $('#searchBtn');
const countryInput = $('#country');
const itineraryBtn = $('#itineraryBtn');

const REST_BASE = 'https://restcountries.com/v3.1';

// Utility function for API calls
async function fetchData(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
}

// Render country data
function renderCountryData(country) {
  const name = country.name.common;
  const official = country.name.official || '';
  const area = country.area || '—';
  const population = country.population?.toLocaleString() || '—';
  const continents = (country.continents || []).join(', ');
  const region = country.region || '—';
  const subregion = country.subregion || '—';
  const capital = (country.capital && country.capital[0]) ? country.capital[0] : '—';
  const languages = country.languages ? Object.values(country.languages).join(', ') : '—';
  const timezones = (country.timezones || []).join(', ');
  const flag = country.flags?.png || country.flags?.svg || '';
  const coat = country.coatOfArms?.png || country.coatOfArms?.svg || '';
  const maps = country.maps || {};
  const googleMaps = maps.googleMaps || '#';
  const openStreet = maps.openStreetMaps || '#';
  const latlng = (country.latlng && country.latlng.length === 2)
    ? `Lat ${country.latlng[0]}, Lng ${country.latlng[1]}`
    : '—';
  const cca3 = country.cca3 || '';
  const borders = country.borders || [];

  // Save to localStorage for use in itinerary page
  const simpleInfo = {
    name, official, area, population, continents, region, subregion, capital,
    languages, timezones, flag, coat, googleMaps, openStreet, latlng, cca3, borders
  };
  
  try {
    localStorage.setItem(`countryInfo:${name}`, JSON.stringify(simpleInfo));
  } catch (e) { 
    console.warn('Local storage failed', e); 
  }

  // Build result HTML
  let html = `
    <div class="row">
      <div class="col">
        <img class="flag" src="${flag}" alt="${name} flag" />
      </div>
      <div class="col">
        <h3 style="margin-top:0; color: var(--primary);">${name}</h3>
        <p style="color: var(--text-light); margin-bottom: 16px;">${official}</p>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px;">
          <div><strong>Capital:</strong> ${capital}</div>
          <div><strong>Population:</strong> ${population}</div>
          <div><strong>Area:</strong> ${area.toLocaleString()} km²</div>
          <div><strong>Region:</strong> ${region}</div>
          <div><strong>Subregion:</strong> ${subregion}</div>
          <div><strong>Continents:</strong> ${continents}</div>
          <div><strong>Languages:</strong> ${languages}</div>
          <div><strong>Timezones:</strong> ${timezones}</div>
        </div>
        
        <div style="margin-bottom: 16px;">
          <strong>Coordinates:</strong> ${latlng}
        </div>
        
        <div style="margin-bottom: 20px;">
          <strong>Maps:</strong>
          <a href="${googleMaps}" target="_blank" class="muted-link">Google Maps</a> • 
          <a href="${openStreet}" target="_blank" class="muted-link">OpenStreet</a>
        </div>
        
        ${borders.length > 0 ? `
          <div>
            <strong>Border Countries:</strong>
            <div style="margin-top: 8px; display: flex; flex-wrap: wrap; gap: 6px;">
              ${borders.map(code => `<span style="background: var(--background); padding: 4px 8px; border-radius: 4px; font-size: 12px;">${code}</span>`).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  // Add coat of arms if available
  if (coat) {
    html += `
      <div style="margin-top: 24px; text-align: center;">
        <h4 style="color: var(--primary); margin-bottom: 12px;">Coat of Arms</h4>
        <img src="${coat}" alt="${name} coat of arms" style="max-width: 200px; max-height: 150px; object-fit: contain;" />
      </div>
    `;
  }

  resultEl.innerHTML = html;
  itineraryBtn.style.display = 'block';
  itineraryBtn.onclick = () => {
    window.location.href = `itinerary.html?country=${encodeURIComponent(name)}`;
  };
}

// Show error message
function showError(message) {
  resultEl.innerHTML = `<div class="error">${message}</div>`;
  itineraryBtn.style.display = 'none';
}

// Show loading state
function showLoading() {
  resultEl.innerHTML = '<div class="loading">Searching for country information...</div>';
  itineraryBtn.style.display = 'none';
}

// Search country function
async function searchCountry() {
  const query = countryInput.value.trim();
  
  if (!query) {
    showError('Please enter a country name');
    return;
  }

  showLoading();

  try {
    const data = await fetchData(`${REST_BASE}/name/${encodeURIComponent(query)}?fullText=true`);
    
    if (!data || data.status === 404) {
      showError('Country not found. Please check the spelling and try again.');
      return;
    }

    renderCountryData(data[0]);
  } catch (error) {
    console.error('Search error:', error);
    showError('Failed to fetch country data. Please check your internet connection and try again.');
  }
}

// Initialize
function init() {
  // Event listeners
  searchBtn.addEventListener('click', searchCountry);
  
  countryInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchCountry();
  });

  // Check for URL parameter to auto-focus
  const urlParams = new URLSearchParams(window.location.search);
  const focusCountry = urlParams.get('focus');
  if (focusCountry) {
    countryInput.value = decodeURIComponent(focusCountry);
    setTimeout(() => searchCountry(), 500);
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);