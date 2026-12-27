(() => {
  for (const form of document.querySelectorAll('form[data-lead-preview]')) {
    const name = form.querySelector('[data-lead-name]');
    const phone = form.querySelector('[data-lead-phone]');
    const status = form.querySelector('.lead-demo-status');
    form.addEventListener('input', () => {
      name.setCustomValidity('');
      phone.setCustomValidity('');
      status.hidden = true;
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      name.setCustomValidity(name.value.trim() ? '' : 'Введите имя.');
      const number = phone.value.trim();
      const digits = number.replace(/\D/g,'').length;
      phone.setCustomValidity(/^\+?[\d\s().-]+$/.test(number) && digits >= 7 && digits <= 15 ? '' : 'Проверьте номер: введите от 7 до 15 цифр.');
      if (!form.reportValidity()) return;
      status.textContent = 'Проверка пройдена. Тестовая заявка не отправлена, данные не сохранены.';
      status.hidden = false;
      name.value = '';
      phone.value = '';
      form.querySelector('input[type="checkbox"]').checked = false;
    });
  }
})();