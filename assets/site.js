/* Shared UX / accessibility behaviour for all pages: contact form validation with
   inline errors, required-field markers, and mobile menu state for assistive tech. */
(function () {
  var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var T = en ? {
    required: 'Please fill in this field.',
    email: 'Enter a valid email address, e.g. name@company.com.',
    phone: 'Enter a valid phone number, e.g. 777 123 456.',
    prefix: 'Country code'
  } : {
    required: 'Vyplňte prosím toto pole.',
    email: 'Zadejte platný e-mail, např. jmeno@firma.cz.',
    phone: 'Zadejte platné telefonní číslo, např. 777 123 456.',
    prefix: 'Předvolba'
  };

  /* ── Contact form ── */
  function errorAnchor(field) {
    // phone input sits in .phone-inner next to the prefix; put the message under the whole row
    return field.closest('.phone-inner') || field;
  }

  function clearError(field) {
    field.classList.remove('is-invalid');
    field.removeAttribute('aria-invalid');
    var msg = document.getElementById('err-' + field.name);
    if (msg) msg.remove();
    field.removeAttribute('aria-describedby');
  }

  function showError(field, text) {
    clearError(field);
    field.classList.add('is-invalid');
    field.setAttribute('aria-invalid', 'true');
    var msg = document.createElement('p');
    msg.className = 'field-error';
    msg.id = 'err-' + field.name;
    msg.textContent = text;
    errorAnchor(field).insertAdjacentElement('afterend', msg);
    field.setAttribute('aria-describedby', msg.id);
  }

  window.validateContactForm = function (form) {
    var firstInvalid = null;
    function check(field, ok, text) {
      if (!field) return;
      if (ok) { clearError(field); return; }
      showError(field, text);
      if (!firstInvalid) firstInvalid = field;
    }
    var name = form.querySelector('[name="full_name"]');
    var email = form.querySelector('[name="email"]');
    var message = form.querySelector('[name="message"]');
    var phone = form.querySelector('[name="phone"]');

    check(name, name && name.value.trim(), T.required);
    var emailVal = email ? email.value.trim() : '';
    check(email, emailVal && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal), emailVal ? T.email : T.required);
    // spaces, dashes, dots and brackets are fine; a full +420… number pasted/autofilled is fine too
    var phoneVal = phone ? phone.value.trim().replace(/[\s().\-\/]/g, '') : '';
    check(phone, !phoneVal || /^(\+|00)?\d{6,15}$/.test(phoneVal), T.phone);
    check(message, message && message.value.trim(), T.required);

    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  };

  function enhanceForm(form) {
    // inline messages replace the browser's own bubbles
    form.noValidate = true;

    form.querySelectorAll('.fg, .phone-group').forEach(function (group) {
      var label = group.querySelector('.fl');
      var field = group.querySelector('textarea, input:not(.phone-prefix-input)');
      if (!label || !field) return;
      if (!field.id) field.id = field.name;
      if (!label.htmlFor) label.htmlFor = field.id;
      if (field.required && !label.querySelector('.req')) {
        label.insertAdjacentHTML('beforeend', '<span class="req" aria-hidden="true">*</span>');
      }
    });

    var prefix = form.querySelector('.phone-prefix-input');
    if (prefix && !prefix.getAttribute('aria-label')) prefix.setAttribute('aria-label', T.prefix);
    if (prefix) prefix.setAttribute('inputmode', 'tel');
    var phoneField = form.querySelector('[name="phone"]');
    if (phoneField) phoneField.setAttribute('inputmode', 'tel');

    form.addEventListener('input', function (e) {
      if (e.target.classList && e.target.classList.contains('is-invalid')) clearError(e.target);
    });
  }

  /* ── Mobile menu: expose open/closed state, close on Escape ── */
  function enhanceMenu() {
    var menu = document.getElementById('mobileMenu');
    var toggle = document.querySelector('.navbar-mobile-hamburger');
    if (!menu || !toggle) return;
    toggle.setAttribute('aria-controls', 'mobileMenu');
    function sync() {
      var open = menu.classList.contains('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        var close = menu.querySelector('.mobile-menu-close');
        if (close) close.focus();
      } else if (menu.contains(document.activeElement)) {
        toggle.focus();
      }
    }
    sync();
    new MutationObserver(sync).observe(menu, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open') && typeof window.closeMobileMenu === 'function') {
        window.closeMobileMenu();
      }
    });
  }

  function init() {
    var form = document.getElementById('contactForm');
    if (form) enhanceForm(form);
    enhanceMenu();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
