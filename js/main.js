/* ==========================================================================
   Blog da Kenzie — interações
   Tema claro/escuro, menu mobile, newsletter e botão de voltar ao topo.
   Sem dependências externas.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var desktopQuery = window.matchMedia("(min-width: 1081px)");
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  /* ----------------------------------------------------------------------
     Tema
     ---------------------------------------------------------------------- */
  var themeToggle = document.querySelector("[data-theme-toggle]");
  var themeColor = document.querySelector('meta[name="theme-color"]');

  function storedTheme() {
    try {
      return window.localStorage.getItem("kenzie-theme");
    } catch (error) {
      return null;
    }
  }

  function applyTheme(theme, persist) {
    var isDark = theme === "dark";
    root.dataset.theme = isDark ? "dark" : "light";

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute("title", isDark ? "Mudar para o tema claro" : "Mudar para o tema escuro");
    }

    if (themeColor) {
      themeColor.setAttribute("content", isDark ? "#00121F" : "#F4F8FC");
    }

    if (persist) {
      try {
        window.localStorage.setItem("kenzie-theme", theme);
      } catch (error) {
        /* Armazenamento indisponível: o tema ainda funciona nesta sessão. */
      }
    }
  }

  applyTheme(root.dataset.theme === "dark" ? "dark" : "light", false);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
  }

  function handleSystemThemeChange(event) {
    if (!storedTheme()) {
      applyTheme(event.matches ? "dark" : "light", false);
    }
  }

  if (typeof darkQuery.addEventListener === "function") {
    darkQuery.addEventListener("change", handleSystemThemeChange);
  } else if (typeof darkQuery.addListener === "function") {
    darkQuery.addListener(handleSystemThemeChange);
  }

  /* ----------------------------------------------------------------------
     Header + botão de voltar ao topo
     ---------------------------------------------------------------------- */
  var header = document.querySelector("[data-header]");
  var toTop = document.querySelector("[data-to-top]");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle("is-scrolled", y > 8);
    }

    if (toTop) {
      toTop.classList.toggle("is-visible", y > 520);
    }

    ticking = false;
  }

  function requestScrollUpdate() {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion.matches ? "auto" : "smooth"
      });
    });
  }

  /* ----------------------------------------------------------------------
     Menu mobile
     ---------------------------------------------------------------------- */
  var menuToggle = document.querySelector("[data-menu-toggle]");
  var menu = document.querySelector("[data-menu]");
  var backdrop = document.querySelector("[data-menu-backdrop]");

  function menuIsOpen() {
    return Boolean(menu) && !menu.hidden;
  }

  function openMenu() {
    if (!menu || !menuToggle) {
      return;
    }

    menu.hidden = false;
    if (backdrop) {
      backdrop.hidden = false;
    }

    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Fechar menu");
    if (header) {
      header.classList.add("menu-open");
    }
    document.body.classList.add("menu-open");

    var firstLink = menu.querySelector("a, button");
    if (firstLink) {
      firstLink.focus({ preventScroll: true });
    }
  }

  function closeMenu(returnFocus) {
    if (!menu || !menuToggle || menu.hidden) {
      return;
    }

    menu.hidden = true;
    if (backdrop) {
      backdrop.hidden = true;
    }

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
    if (header) {
      header.classList.remove("menu-open");
    }
    document.body.classList.remove("menu-open");

    if (returnFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  }

  if (menuToggle && menu) {
    menuToggle.addEventListener("click", function () {
      if (menuIsOpen()) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });

    if (backdrop) {
      backdrop.addEventListener("click", function () {
        closeMenu(true);
      });
    }

    menu.addEventListener("click", function (event) {
      var link = event.target.closest("a");
      if (link) {
        closeMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuIsOpen()) {
        closeMenu(true);
      }
    });

    var handleDesktopChange = function (event) {
      if (event.matches) {
        closeMenu(false);
      }
    };

    if (typeof desktopQuery.addEventListener === "function") {
      desktopQuery.addEventListener("change", handleDesktopChange);
    } else if (typeof desktopQuery.addListener === "function") {
      desktopQuery.addListener(handleDesktopChange);
    }
  }

  /* ----------------------------------------------------------------------
     Newsletter (validação no navegador)
     ---------------------------------------------------------------------- */
  var form = document.querySelector("[data-newsletter]");

  if (form) {
    var emailInput = form.querySelector("#email");
    var feedback = form.querySelector("#email-feedback");
    var submitButton = form.querySelector('button[type="submit"]');
    var submitLabel = form.querySelector("[data-submit-label]");
    var defaultLabel = submitLabel ? submitLabel.textContent : "";
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var feedbackTimer = null;

    function setFeedback(message, type) {
      if (!feedback) {
        return;
      }

      feedback.textContent = message;
      feedback.classList.remove("is-error", "is-success");
      if (type) {
        feedback.classList.add("is-" + type);
      }
    }

    function setInvalid(isInvalid) {
      if (!emailInput) {
        return;
      }

      if (isInvalid) {
        emailInput.setAttribute("aria-invalid", "true");
      } else {
        emailInput.removeAttribute("aria-invalid");
      }
    }

    if (emailInput) {
      emailInput.addEventListener("input", function () {
        setInvalid(false);
        if (feedback && (feedback.classList.contains("is-error") || feedback.classList.contains("is-success"))) {
          setFeedback("", null);
        }
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!emailInput) {
        return;
      }

      var value = emailInput.value.trim();

      if (!value) {
        setInvalid(true);
        setFeedback("Informe seu e-mail para continuar.", "error");
        emailInput.focus();
        return;
      }

      if (!emailPattern.test(value)) {
        setInvalid(true);
        setFeedback("Digite um e-mail válido, como voce@exemplo.com.", "error");
        emailInput.focus();
        return;
      }

      setInvalid(false);
      setFeedback("", null);

      if (submitButton) {
        submitButton.disabled = true;
      }
      if (submitLabel) {
        submitLabel.textContent = "Validando...";
      }

      window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(function () {
        if (submitButton) {
          submitButton.disabled = false;
        }
        if (submitLabel) {
          submitLabel.textContent = defaultLabel;
        }

        setFeedback("Tudo certo! Este é um projeto de demonstração — nenhum e-mail foi enviado.", "success");
        form.reset();
        emailInput.focus({ preventScroll: true });
      }, 450);
    });
  }
})();
