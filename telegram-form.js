document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('[data-telegram-form]');

  if (!form) return;

  const status = form.querySelector('[data-form-status]');
  const submitButton = form.querySelector('[type="submit"]');

  form.addEventListener('submit', async event => {
    event.preventDefault();

    const formData = new FormData(form);
    const payload = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      objectType: formData.get('objectType'),
      message: formData.get('message'),
      consent: formData.get('consent') === 'on',
      website: formData.get('website'),
    };

    submitButton.disabled = true;
    submitButton.textContent = 'Надсилання...';
    status.textContent = '';

    try {
      const response = await fetch(form.dataset.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) {
        status.textContent = result.error || 'Не вдалося надіслати заявку.';
        return;
      }

      form.reset();
      status.textContent = 'Дякуємо! Заявку отримано. Ми зв’яжемося з вами найближчим часом.';
    } catch {
      status.textContent = 'Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте.';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Надіслати заявку';
    }
  });
});
