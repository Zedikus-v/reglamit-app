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
      var button = form.querySelector("button[type='submit']");
      if (button) button.disabled = true;
      fetch("/lead.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: v("name"),
          phone: v("phone"),
          company: v("company"),
          topic: v("topic"),
          comment: v("comment"),
          page: document.title,
          page_url: location.href,
          consent: true
        })
      }).then(function (response) {
        return response.json().then(function (payload) {
          if (!response.ok || !payload || !payload.ok) throw new Error("fail");
          location.assign("/zayavka/");
        });
      }).catch(function () {
        var fail = form.querySelector(".form-fail");
        if (!fail) {
          fail = document.createElement("p");
          fail.className = "form-fail";
          fail.style.color = "#e11d2e";
          fail.textContent = "Не получилось отправить заявку. Напишите в Telegram @volhinalex или позвоните 8 912 446 76 58.";
          form.appendChild(fail);
        }
        fail.hidden = false;
        if (button) button.disabled = false;
      });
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
      placeDock();
    });
  }

  var dockStyle = document.createElement("style");
  dockStyle.textContent = ".chat-dock{position:fixed;z-index:80;right:16px;bottom:88px;display:flex;flex-direction:column;gap:12px}.chat-dock a{width:50px;height:50px;border-radius:50%;display:flex;align-items:center;justify-content:center;overflow:hidden;text-decoration:none;border:1px solid rgba(255,255,255,.1);box-shadow:0 4px 28px rgba(0,0,0,.45);backdrop-filter:blur(24px);transition:transform .2s ease}.chat-dock a:hover{transform:scale(1.05)}.chat-dock svg{display:block}.chat-dock .is-tg{color:#229ED9}.chat-dock .is-tg svg{width:50px;height:50px}.chat-dock .is-max{background:rgba(9,8,22,.85);color:#4E4BFF}.chat-dock .is-max svg{width:28px;height:28px}";
  document.head.appendChild(dockStyle);
  var dock = document.createElement("div");
  dock.className = "chat-dock";
  dock.innerHTML = '<a class="is-tg" href="https://telegram.me/reglamitai_bot" target="_blank" rel="noopener noreferrer" aria-label="Написать в Telegram"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="currentColor" d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg></a><a class="is-max" href="https://max.ru/se14257069_bot" target="_blank" rel="noopener noreferrer" aria-label="Написать в MAX"><svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M50.76 0c27.53 0 49.12 22.34 49.12 49.89S77.61 99.23 51.02 99.23c-9.43 0-14.01-1.33-21.37-6.54-.5-.36-1.2-.26-1.63.19-5.66 6.04-20.17 10.28-20.83 2.03C7.19 80.53 0 71.18 0 49.61 0 21.3 23.22 0 50.76 0m.77 24.55c-13.07-.68-23.26 8.39-25.51 22.58-1.86 11.75 1.44 26.07 4.26 26.8 1.2.3 4.08-1.9 6.18-3.88.4-.37.99-.44 1.45-.15 3.27 2 6.97 3.5 11.05 3.71 13.42.7 25.3-9.8 26-23.21.71-13.42-10.01-25.14-23.43-25.85" clip-rule="evenodd"/></svg></a>';
  document.body.appendChild(dock);
  function placeDock() {
    var bar = document.querySelector(".cookie-banner");
    dock.style.bottom = bar ? (bar.offsetHeight + 16) + "px" : "88px";
  }
  placeDock();
  window.addEventListener("resize", placeDock);
})();
