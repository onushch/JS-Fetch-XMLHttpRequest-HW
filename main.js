const btnPrivat = document.getElementById('loadPrivat');
const date = document.getElementById('date');
const list = document.getElementById('privat');
const proxy = 'https://cors-anywhere.herokuapp.com/';
const API_URL_PRIVAT = 'https://api.privatbank.ua/p24api/exchange_rates?json&date=';

let exchangeData = [];

btnPrivat.addEventListener('click', showPrivat);

async function showPrivat() {
  try {
    const formattedDate = date.value 
      ? date.value.split('-').reverse().join('.') 
      : '01.12.2014'; // дефолтна дата

    const fullUrl = proxy + API_URL_PRIVAT + encodeURIComponent(formattedDate);

    const response = await fetch(fullUrl);
    if (!response.ok) throw new Error('Не вдалося отримати дані');

    const data = await response.json();

    exchangeData = data.exchangeRate.filter(rate => rate.saleRate || rate.purchaseRate);

    renderTable(data.date);
    populateCalculator();

    btnPrivat.setAttribute('disabled', true);
  } catch (error) {
    console.error('❌ Помилка:', error);
    list.innerHTML = `<p class="text-danger">Помилка завантаження даних!</p>`;
  }
}   


function renderTable(date) {
  let html = `<table class="table table-striped">
    <tr><th>Валюта</th><th>Покупка</th><th>Продаж</th></tr>`;
  exchangeData.forEach(rate => {
    html += `<tr>
      <td>${rate.currency || 'UAH'}</td>
      <td>${rate.purchaseRate || '-'}</td>
      <td>${rate.saleRate || '-'}</td>
    </tr>`;
  });
  html += `</table>`;
  list.innerHTML = `<h3>Курси валют на ${date}:</h3>` + html;
}

function populateCalculator() {
  const select = document.getElementById('currency');
  select.innerHTML = '';
  exchangeData.forEach(rate => {
    select.innerHTML += `<option value="${rate.saleRate || rate.purchaseRate}">${rate.currency}</option>`;
  });
}

document.getElementById('convert').addEventListener('click', () => {
  const amount = parseFloat(document.getElementById('amount').value);
  const rate = parseFloat(document.getElementById('currency').value);
  if (!isNaN(amount) && rate) {
    document.getElementById('result').textContent = `Результат: ${(amount * rate).toFixed(2)} грн`;
  } else {
    document.getElementById('result').textContent = `Введіть суму та валюту`;
  }
});
