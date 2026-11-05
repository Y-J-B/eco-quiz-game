/**
 * 垃圾分类小能手 —— 环保知识页交互
 * 1. 点击知识卡片查看详情
 * 2. 卡片滚动入场
 */
(function () {
  "use strict";

  // ==================== 详情弹层 ====================
  const modal = document.querySelector("#kb-detail");
  const modalCard = modal.querySelector(".kb-modal__card");
  const modalBackdrop = modal.querySelector(".kb-modal__backdrop");
  const modalClose = document.querySelector("#kb-modal-close");
  const modalIcon = document.querySelector("#kb-modal-icon");
  const modalCat = document.querySelector("#kb-modal-cat");
  const modalName = document.querySelector("#kb-modal-name");
  const modalReason = document.querySelector("#kb-modal-reason");
  const modalHandle = document.querySelector("#kb-modal-handle");
  const modalTip = document.querySelector("#kb-modal-tip");

  const CAT_STYLES = {
    可回收物: { color: "#2f6a91", soft: "#e9f1f6" },
    有害垃圾: { color: "#a94339", soft: "#fbeceb" },
    厨余垃圾: { color: "#3d7644", soft: "#eaf5ec" },
    其他垃圾: { color: "#57594f", soft: "#f0f1ee" }
  };

  let lastFocused = null;

  function openModal(card) {
    const cat = card.dataset.cat || "可回收物";
    const style = CAT_STYLES[cat] || CAT_STYLES["可回收物"];

    modalIcon.textContent = card.querySelector(".kb-card__icon").textContent;
    modalCat.textContent = cat;
    modalName.textContent = card.querySelector(".kb-card__name").textContent;
    modalReason.textContent = card.querySelector(".kb-card__reason").textContent;
    modalHandle.textContent = card
      .querySelector(".kb-card__handle")
      .textContent.replace(/^处理\s*/u, "");
    modalTip.textContent = card.dataset.tip || "以当地规定为准。";

    modalCard.style.setProperty("--modal-color", style.color);
    modalCard.style.setProperty("--modal-soft", style.soft);

    lastFocused = card;
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalCard.scrollTop = 0;
    modalClose.focus({ preventScroll: true });
  }

  function closeModal() {
    if (modal.hidden) {
      return;
    }
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocused) {
      lastFocused.focus({ preventScroll: true });
      lastFocused = null;
    }
  }

  document.querySelectorAll(".kb-card").forEach(function (card) {
    card.addEventListener("click", function () {
      openModal(card);
    });
  });

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeModal();
    }
  });

  // 弹层内焦点循环，避免 Tab 跑到页面背后
  modal.addEventListener("keydown", function (event) {
    if (event.key !== "Tab") {
      return;
    }
    const focusables = modalCard.querySelectorAll(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
    );
    if (focusables.length === 0) {
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // ==================== 卡片滚动入场 ====================
  const cards = Array.prototype.slice.call(document.querySelectorAll(".kb-card"));

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }
          const card = entry.target;
          const group = Array.prototype.indexOf.call(
            card.parentElement.children,
            card
          );
          card.style.animationDelay = Math.min(group, 5) * 0.06 + "s";
          card.classList.add("is-in");
          observer.unobserve(card);
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -40px 0px" }
    );

    cards.forEach(function (card) {
      observer.observe(card);
    });
  } else {
    cards.forEach(function (card) {
      card.classList.add("is-in");
    });
  }
})();
