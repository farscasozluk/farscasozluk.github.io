/* Farsça sanal klavye: data-klavye işaretli arama kutularına fareyle Farsça yazdırır.
   Açma düğmesi: <button data-klavye-ac="KUTU_ID">. Tek bir panel, son açıldığı kutunun altına yerleşir. */
(function () {
  'use strict';
  if (window.__klavye) return;
  window.__klavye = true;

  var LAYOUTS = {
    alfabe: {
      name: 'Alfabe sırası', dir: 'rtl',
      rows: [
        ['ا', 'آ', 'ب', 'پ', 'ت', 'ث', 'ج', 'چ', 'ح', 'خ'],
        ['د', 'ذ', 'ر', 'ز', 'ژ', 'س', 'ش', 'ص', 'ض', 'ط'],
        ['ظ', 'ع', 'غ', 'ف', 'ق', 'ک', 'گ', 'ل', 'م', 'ن'],
        ['و', 'ه', 'ی', 'ء', 'أ', 'ؤ', 'ئ', 'ة']
      ]
    },
    standart: {
      name: 'Standart Farsça klavye', dir: 'ltr',
      rows: [
        ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'چ'],
        ['ش', 'س', 'ی', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ک', 'گ'],
        ['ظ', 'ط', 'ز', 'ر', 'ذ', 'د', 'پ', 'و'],
        ['آ', 'ژ', 'ء', 'أ', 'ؤ', 'ئ', 'ة']
      ]
    }
  };
  var layout = 'alfabe';
  try { if (localStorage.getItem('klavye-dizilim') === 'standart') layout = 'standart'; } catch (e) {}

  var panel = null, target = null, opener = null;

  function key(ch, label, cls, title) {
    return '<button type="button" class="kb-key' + (cls ? ' ' + cls : '') + '" data-k="' + ch + '"' +
      (title ? ' title="' + title + '" aria-label="' + title + '"' : '') + '>' + label + '</button>';
  }

  function render() {
    var L = LAYOUTS[layout];
    var rows = L.rows.map(function (r) {
      return '<div class="kb-row" dir="' + L.dir + '">' + r.map(function (c) { return key(c, c, '', ''); }).join('') + '</div>';
    }).join('');
    panel.innerHTML =
      '<div class="kb-head"><span class="kb-title">Farsça klavye</span>' +
      '<div class="kb-switch" role="group" aria-label="Klavye dizilimi">' +
      Object.keys(LAYOUTS).map(function (k) {
        return '<button type="button" data-dizilim="' + k + '" aria-pressed="' + (k === layout) + '">' + LAYOUTS[k].name + '</button>';
      }).join('') + '</div>' +
      '<button type="button" class="kb-close" data-k="kapat" aria-label="Klavyeyi kapat">Kapat ✕</button></div>' +
      '<div class="kb-keys" lang="fa">' + rows +
      '<div class="kb-row kb-bottom">' +
      key('sil', '⌫ Sil', 'kb-wide', 'Son harfi sil') +
      key('nim', 'نیم‌فاصله', 'kb-wide', 'Yarım boşluk (ZWNJ)') +
      key('bosluk', 'Boşluk', 'kb-space', 'Boşluk') +
      key('temizle', 'Temizle', 'kb-wide', 'Kutuyu temizle') +
      key('ara', 'Ara ↵', 'kb-wide kb-go', 'Ara') +
      '</div></div>';
  }

  function ensurePanel() {
    if (panel) return panel;
    panel = document.createElement('div');
    panel.id = 'klavye';
    panel.className = 'klavye';
    panel.hidden = true;
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', 'Farsça sanal klavye');
    render();
    // odak arama kutusunda kalsın
    panel.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
    panel.addEventListener('click', onKey);
    return panel;
  }

  function hostOf(input) { return input.closest('.kb-host') || input; }

  function open(input, btn) {
    ensurePanel();
    if (opener && opener !== btn) opener.setAttribute('aria-expanded', 'false');
    target = input; opener = btn;
    hostOf(input).insertAdjacentElement('afterend', panel);
    panel.hidden = false;
    if (btn) btn.setAttribute('aria-expanded', 'true');
    if (!matchMedia('(pointer: coarse)').matches) input.focus();
  }

  function close() {
    if (!panel) return;
    panel.hidden = true;
    if (opener) opener.setAttribute('aria-expanded', 'false');
    target = null; opener = null;
  }

  function insert(text) {
    var v = target.value, s = target.selectionStart, e = target.selectionEnd;
    if (s == null || document.activeElement !== target) { s = e = v.length; }
    target.value = v.slice(0, s) + text + v.slice(e);
    var pos = s + text.length;
    try { target.setSelectionRange(pos, pos); } catch (err) {}
    changed();
  }

  function backspace() {
    var v = target.value, s = target.selectionStart, e = target.selectionEnd;
    if (s == null || document.activeElement !== target) { s = e = v.length; }
    if (s === e && s > 0) s -= 1;
    target.value = v.slice(0, s) + v.slice(e);
    try { target.setSelectionRange(s, s); } catch (err) {}
    changed();
  }

  function changed() {
    target.dispatchEvent(new Event('input', { bubbles: true }));
    if (!matchMedia('(pointer: coarse)').matches) target.focus();
  }

  function onKey(ev) {
    var sw = ev.target.closest('[data-dizilim]');
    if (sw) {
      layout = sw.getAttribute('data-dizilim');
      try { localStorage.setItem('klavye-dizilim', layout); } catch (e) {}
      render();
      return;
    }
    var b = ev.target.closest('[data-k]');
    if (!b) return;
    var k = b.getAttribute('data-k');
    if (k === 'kapat') return close();
    if (!target || !document.body.contains(target)) return close();
    if (k === 'sil') return backspace();
    if (k === 'bosluk') return insert(' ');
    if (k === 'nim') return insert('\u200c');
    if (k === 'temizle') { target.value = ''; return changed(); }
    if (k === 'ara') {
      var f = target.form;
      if (f) { if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); }
      else changed();
      return;
    }
    insert(k);
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-klavye-ac]');
    if (!btn) return;
    ev.preventDefault();
    var input = document.getElementById(btn.getAttribute('data-klavye-ac'));
    if (!input) return;
    if (panel && !panel.hidden && target === input) close(); else open(input, btn);
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && panel && !panel.hidden) close();
  });
})();
