(function () {
  var header = document.querySelector(".site-header");
  if (header) {
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 12); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  }

  var toggle = document.getElementById("menu-toggle");
  var menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.hasAttribute("hidden");
      if (open) menu.removeAttribute("hidden"); else menu.setAttribute("hidden", "");
      toggle.setAttribute("aria-expanded", String(open));
      if (header) header.classList.toggle("menu-open", open);
    });
  }

  document.querySelectorAll(".nav-drop").forEach(function (drop) {
    var trigger = drop.querySelector(".nav-link");
    if (!trigger) return;
    var setOpen = function (open) { trigger.setAttribute("aria-expanded", open ? "true" : "false"); };
    drop.addEventListener("mouseenter", function () { setOpen(true); });
    drop.addEventListener("mouseleave", function () { setOpen(false); });
    drop.addEventListener("focusin", function () { setOpen(true); });
    drop.addEventListener("focusout", function (event) {
      if (!drop.contains(event.relatedTarget)) setOpen(false);
    });
  });

  requestAnimationFrame(function () {
    setTimeout(function () {
      document.querySelectorAll("[data-animate]").forEach(function (el) { el.classList.add("is-ready"); });
    }, 120);
  });

  var EMAIL = "volhin777@yandex.ru";
  document.querySelectorAll(".lead-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["name", "phone"].forEach(function (n) {
        var input = form.elements[n];
        var field = input.closest(".field");
        var bad = !input.value.trim() || (n === "phone" && input.value.replace(/\D/g, "").length < 10);
        field.classList.toggle("invalid", bad);
        field.querySelector(".err").hidden = !bad;
        if (bad && ok) { input.focus(); ok = false; }
      });
      var consent = form.elements.consent;
      form.querySelector(".consent-err").hidden = consent.checked;
      if (!consent.checked) ok = false;
      if (!ok) return;
      var v = function (n) { return (form.elements[n] && form.elements[n].value.trim()) || ""; };
      var body = "Имя: " + (v("name") || "—") + "\nТелефон: " + (v("phone") || "—") + "\nКомпания: " + (v("company") || "—") + "\nЗадача: " + (v("topic") || "—") + "\nКомментарий: " + (v("comment") || "—") + "\nСтраница: " + document.title;
      fetch("/api/leads/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({ name: v("name"), phone: v("phone"), company: v("company"), topic: v("topic"), comment: v("comment"), page: document.title })
      }).catch(function () {});
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Заявка с сайта: " + (v("topic") || "Заявка")) + "&body=" + encodeURIComponent(body);
      form.querySelector(".form-done").hidden = false;
    });
  });

  var cookieKey = "reglamit-cookie-ok";
  var cookieSaved = false;
  try { cookieSaved = localStorage.getItem(cookieKey) === "1"; } catch (err) { cookieSaved = false; }
  if (!cookieSaved) {
    var depth = location.pathname.replace(/\/index\.html$/, "/").split("/").filter(Boolean).length;
    var prefix = "../".repeat(depth);
    var banner = document.createElement("div");
    banner.className = "cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Согласие на обработку cookie файлов");
    banner.innerHTML = '<div class="cookie-banner__box"><div><p class="cookie-banner__title">Согласие на обработку cookie файлов</p><p class="cookie-banner__text">Мы используем файлы cookie, чтобы сайт работал корректно. Продолжая пользоваться сайтом, вы соглашаетесь с <a href="' + prefix + 'cookie/">условиями использования cookie</a>.</p></div><button type="button" class="btn btn-primary shrink-0">Согласен</button></div>';
    document.body.appendChild(banner);
    banner.querySelector("button").addEventListener("click", function () {
      try { localStorage.setItem(cookieKey, "1"); } catch (err) {}
      banner.remove();
    });
  }
})();
