// Configuración: actualiza aquí si cambian los endpoints o la contraseña
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbycHiR-MqG8o79Aj0qxYOsaP5ErJUlgHJMUNBfUv4gKFZTHRHeZe1kQknFWh9HK3gDpaQ/exec';
const REQUIRED_PASSWORD = 'example1234';
const SHEET_PUB_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRSzLogq8JGSLo-Z9UvsEMcr4SlcYjcQDUZCqUX5V-UT7iugGcZUfcqhWrfQud38lj_7NikaOkXydUJ/pubhtml?widget=true&headers=true';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('uploadForm');
  const msg = document.getElementById('message');
  const iframe = document.getElementById('sheetFrame');

  iframe.src = SHEET_PUB_URL;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    const name = document.getElementById('studentName').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const link = document.getElementById('projectLink').value.trim();
    const password = document.getElementById('password').value;

    if (!name || !subject || !link || !password) {
      msg.textContent = '❌ Todos los campos son obligatorios.';
      return;
    }

    if (password !== REQUIRED_PASSWORD) {
      msg.textContent = '❌ Contraseña incorrecta';
      return;
    }

    const now = new Date();
    const pad = (n) => n.toString().padStart(2,'0');
    const formattedDate = `${pad(now.getDate())}/${pad(now.getMonth()+1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const payload = new URLSearchParams();
    payload.append('studentName', name);
    payload.append('subject', subject);
    payload.append('projectLink', link);
    payload.append('timestamp', formattedDate);

    try {
      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'cors',
        cache: 'no-cache',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
        },
        body: payload.toString()
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error('Error en servidor: ' + response.status + ' — ' + text);
      }

      msg.textContent = '✅ Trabajo subido con éxito';
      form.reset();

      setTimeout(()=> {
        iframe.src = SHEET_PUB_URL + '&_=' + new Date().getTime();
      }, 800);

    } catch (err) {
      console.error(err);
      msg.textContent = '❌ Error al enviar: ' + err.message;
    }
  });
});
