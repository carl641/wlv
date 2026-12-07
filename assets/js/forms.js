/*
 * Static form handler for the contact and pallet-quote forms.
 *
 * Two ways a form can send:
 *  1. Give the <form> an action="https://..." (Formspree, Basin, Netlify,
 *     your own PHP script, etc.). The fields are POSTed there with fetch.
 *  2. Leave action off. The visitor's email app opens with a message to the
 *     address in data-mailto, already filled in.
 */
(function () {
  'use strict';

  function labelFor(field) {
    var label = field.closest('label');
    if (!label) return field.name;
    var text = '';
    label.childNodes.forEach(function (n) {
      if (n.nodeType === 3) text += n.textContent;
    });
    return text.trim() || field.name;
  }

  function validate(form) {
    var firstBad = null;
    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      if (field.closest('.hp')) return;
      var ok = field.checkValidity();
      field.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !firstBad) firstBad = field;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  function setStatus(form, message, kind) {
    var status = form.querySelector('.form-status');
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('is-error', kind === 'error');
    status.classList.toggle('is-success', kind === 'success');
  }

  function toMailto(form) {
    var lines = [];
    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      if (field.closest('.hp') || !field.name || !field.value.trim()) return;
      lines.push(labelFor(field) + ': ' + field.value.trim());
    });
    var subjectField = form.querySelector('[name="subject"]');
    var subject = (subjectField && subjectField.value.trim()) || form.dataset.subject || 'Website inquiry';
    return 'mailto:' + form.dataset.mailto +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n') + '\n\nSent from ' + location.href);
  }

  document.querySelectorAll('form[data-form]').forEach(function (form) {
    // "Discuss this project" links pass ?subject=Extruding etc.
    var presetSubject = new URLSearchParams(location.search).get('subject');
    var subjectInput = form.querySelector('[name="subject"]');
    if (presetSubject && subjectInput && !subjectInput.value) subjectInput.value = presetSubject;

    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) {
        e.target.setAttribute('aria-invalid', 'false');
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setStatus(form, '');
      if (!validate(form)) {
        setStatus(form, 'Please fill in the highlighted fields.', 'error');
        return;
      }
      var honeypot = form.querySelector('.hp input');
      if (honeypot && honeypot.value) return; // bot

      var endpoint = form.getAttribute('action');
      if (!endpoint) {
        window.location.href = toMailto(form);
        setStatus(form, 'Your email app should open with your message ready to send. If it doesn’t, email us at ' + form.dataset.mailto + '.', 'success');
        return;
      }

      var button = form.querySelector('[type="submit"]');
      button.disabled = true;
      setStatus(form, 'Sending…');
      fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (res) {
        if (!res.ok) throw new Error(res.status);
        form.reset();
        setStatus(form, 'Thank you. Your message has been sent and our team will be in touch.', 'success');
      }).catch(function () {
        setStatus(form, 'Sorry, your message could not be sent. Please email ' + form.dataset.mailto + ' or call 256-353-1310.', 'error');
      }).finally(function () {
        button.disabled = false;
      });
    });
  });
})();
