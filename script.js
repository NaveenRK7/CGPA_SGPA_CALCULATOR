'use strict';

const subjectRows = document.getElementById('subjectRows');
const semesterRows = document.getElementById('semesterRows');

function setError(id, message) {
  document.getElementById(id).textContent = message;
}

function clearResult(id) {
  document.getElementById(id).hidden = true;
}

function updateRemoveButtons(tbody) {
  const rows = tbody.querySelectorAll('tr');
  rows.forEach((row) => {
    const button = row.querySelector('.remove-row');
    button.disabled = rows.length === 1;
  });
}

function addSubjectRow() {
  const row = document.createElement('tr');
  const number = subjectRows.children.length + 1;
  row.innerHTML = `
    <td><input type="text" class="subject-name" placeholder="Subject name" aria-label="Subject ${number} name"></td>
    <td><input type="number" class="marks" min="0" max="100" step="1" placeholder="80" aria-label="Subject ${number} marks"></td>
    <td><input type="number" class="credit" min="0.5" max="30" step="0.5" placeholder="4" aria-label="Subject ${number} credits"></td>
    <td><input type="number" class="grade" min="0" max="10" step="0.01" placeholder="9" aria-label="Subject ${number} grade point"></td>
    <td><button type="button" class="remove-row" aria-label="Remove subject">&times;</button></td>`;
  subjectRows.appendChild(row);
  updateRemoveButtons(subjectRows);
  clearResult('sgpaResult');
  setError('sgpaError', '');
}

function addSemesterRow() {
  const row = document.createElement('tr');
  const number = semesterRows.children.length + 1;
  row.innerHTML = `
    <td class="semester-label">Semester ${number}</td>
    <td><input type="number" class="semester-sgpa" min="0" max="10" step="0.01" placeholder="8.5" aria-label="Semester ${number} SGPA"></td>
    <td><input type="number" class="semester-credit" min="0.5" max="300" step="0.5" placeholder="24" aria-label="Semester ${number} total credits"></td>
    <td><button type="button" class="remove-row" aria-label="Remove semester">&times;</button></td>`;
  semesterRows.appendChild(row);
  updateRemoveButtons(semesterRows);
  clearResult('cgpaResult');
  setError('cgpaError', '');
}

function readPositiveNumber(input, label, allowZero = false) {
  const value = input.value.trim() === '' ? NaN : Number(input.value);
  const minimum = allowZero ? 0 : Number.EPSILON;
  if (!Number.isFinite(value) || value < minimum) {
    throw new Error(`${label} must be ${allowZero ? 'zero or greater' : 'greater than zero'}.`);
  }
  return value;
}

function calculateSgpa() {
  setError('sgpaError', '');
  clearResult('sgpaResult');

  try {
    const rows = [...subjectRows.querySelectorAll('tr')];
    let weightedTotal = 0;
    let creditTotal = 0;

    rows.forEach((row, index) => {
      const credit = readPositiveNumber(row.querySelector('.credit'), `Credits in subject ${index + 1}`);
      const grade = readPositiveNumber(row.querySelector('.grade'), `Grade point in subject ${index + 1}`, true);
      if (credit > 10) throw new Error(`Credits in subject ${index + 1} cannot exceed 10.`);
      if (grade > 10) throw new Error(`Grade point in subject ${index + 1} cannot exceed 10.`);
      weightedTotal += credit * grade;
      creditTotal += credit;
    });

    if (creditTotal === 0) throw new Error('Enter valid subject credits.');
    document.getElementById('sgpaValue').textContent = (weightedTotal / creditTotal).toFixed(2);
    document.getElementById('sgpaResult').hidden = false;
  } catch (error) {
    setError('sgpaError', error.message);
  }
}

function calculateCgpa() {
  setError('cgpaError', '');
  clearResult('cgpaResult');

  try {
    const rows = [...semesterRows.querySelectorAll('tr')];
    let weightedTotal = 0;
    let creditTotal = 0;

    rows.forEach((row, index) => {
      const sgpa = readPositiveNumber(row.querySelector('.semester-sgpa'), `SGPA for semester ${index + 1}`, true);
      const credits = readPositiveNumber(row.querySelector('.semester-credit'), `Credits for semester ${index + 1}`);
      if (sgpa > 10) throw new Error(`SGPA for semester ${index + 1} cannot exceed 10.`);
      if (credits > 300) throw new Error(`Credits for semester ${index + 1} cannot exceed 300.`);
      weightedTotal += sgpa * credits;
      creditTotal += credits;
    });

    if (creditTotal === 0) throw new Error('Enter valid semester credits.');
    document.getElementById('cgpaValue').textContent = (weightedTotal / creditTotal).toFixed(2);
    document.getElementById('cgpaResult').hidden = false;
  } catch (error) {
    setError('cgpaError', error.message);
  }
}

document.getElementById('addSubject').addEventListener('click', addSubjectRow);
document.getElementById('addSemester').addEventListener('click', addSemesterRow);
document.getElementById('calculateSgpa').addEventListener('click', calculateSgpa);
document.getElementById('calculateCgpa').addEventListener('click', calculateCgpa);

document.addEventListener('click', (event) => {
  const button = event.target.closest('.remove-row');
  if (!button || button.disabled) return;
  const row = button.closest('tr');
  const tbody = row.parentElement;
  row.remove();
  if (tbody === semesterRows) {
    [...semesterRows.querySelectorAll('.semester-label')].forEach((label, index) => {
      label.textContent = `Semester ${index + 1}`;
      const inputs = label.parentElement.querySelectorAll('input');
      inputs[0].setAttribute('aria-label', `Semester ${index + 1} SGPA`);
      inputs[1].setAttribute('aria-label', `Semester ${index + 1} total credits`);
    });
    clearResult('cgpaResult');
    setError('cgpaError', '');
  } else {
    clearResult('sgpaResult');
    setError('sgpaError', '');
  }
  updateRemoveButtons(tbody);
});
subjectRows.addEventListener('input',(event) => {
  if(!event.target.classList.contains('marks')) return;
  const row=event.target.closest('tr');
  const marks=event.target.value;
  const gradeInput=row.querySelector('.grade');
  if(marks === ''|| Number(marks)<0 || Number(marks)>100){
    gradeInput.value='';
  }
    else{
      gradeInput.value=(Number(marks) / 10).toFixed(1);
    }
    clearResult('sgpaResult');
    setError('sgpaError',' ');
  });

//})
updateRemoveButtons(subjectRows);
updateRemoveButtons(semesterRows);
