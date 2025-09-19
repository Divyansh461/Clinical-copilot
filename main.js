const queryBtn = document.getElementById('queryBtn');
const queryModal = document.getElementById('queryModal');
const closeModal = document.getElementById('closeModal');
const submitQuery = document.getElementById('submitQuery');
const clinicalQuery = document.getElementById('clinicalQuery');

window.addEventListener('scroll', () => {
  queryBtn.style.display = window.scrollY > 200 ? 'block' : 'none';
});

queryBtn.addEventListener('click', () => {
  queryBtn.classList.add('pop');
  setTimeout(() => {
    queryBtn.classList.remove('pop');
    queryModal.style.display = 'block';
  }, 300);
});

closeModal.addEventListener('click', () => {
  queryModal.style.display = 'none';
});

window.onclick = (event) => {
  if (event.target === queryModal) {
    queryModal.style.display = 'none';
  }
};

submitQuery.addEventListener('click', async () => {
  const queryText = clinicalQuery.value.trim();
  if (!queryText) {
    alert('Please enter your clinical query.');
    return;
  }
  submitQuery.disabled = true;
  submitQuery.textContent = 'Processing...';

  try {
    const response = await fetch('http://localhost:8000/api/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: queryText })
    });

    const data = await response.json();
    displayResponse(data);
    queryModal.style.display = 'none';
    clinicalQuery.value = '';
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to fetch response from server.');
  }

  submitQuery.disabled = false;
  submitQuery.textContent = 'Submit';
});

function displayResponse(data) {
  let container = document.getElementById('responseContainer');
  if (!container) return;

  container.innerHTML = '';

  const sectionTitle = document.createElement('h2');
  sectionTitle.textContent = "Patient Information";
  container.appendChild(sectionTitle);

  const subWindowsRow = document.createElement('div');
  subWindowsRow.className = 'stats-row';

  subWindowsRow.appendChild(createStatCard("❤️", data.patient_info.vital_signs, "Vital Signs"));
  subWindowsRow.appendChild(createStatCard("🧑‍🦳", data.patient_info.demographics, "Patient Demographics"));
  subWindowsRow.appendChild(createStatCard("📝", data.patient_info.clinical_note, "Clinical Note"));

  container.appendChild(subWindowsRow);

  const solutionsSection = document.createElement('div');
  solutionsSection.className = 'solutions-section';
  solutionsSection.innerHTML = '<h2>Recommended Care Plans</h2><ol>';

  if (data.solutions && data.solutions.length) {
    data.solutions.forEach((sol) => {
      solutionsSection.innerHTML += `
        <li>
          <strong>${sol.title}</strong><br>
          ${sol.description}<br>
          <a href="${sol.link}" target="_blank">Learn more</a>
        </li>`;
    });
  }

  solutionsSection.innerHTML += '</ol>';
  container.appendChild(solutionsSection);
}

function createStatCard(icon, value, label) {
  const card = document.createElement('div');
  card.className = 'stat-card';
  card.innerHTML = `
    <span class="stat-icon">${icon}</span>
    <span class="stat-value">${value}</span>
    <span class="stat-label">${label}</span>
  `;
  return card;
}
