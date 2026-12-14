(() => {
  const HASH = "7B76CE9D63B75585944ACF085AF53EB1032FB357698D70A96D31EA3F29B5CE36";
  const btn = document.getElementById("copy-hash");
  const toast = document.getElementById("copied");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(HASH);
      if (toast) {
        toast.hidden = false;
        setTimeout(() => { toast.hidden = true; }, 1600);
      }
      btn.textContent = "Скопировано";
      setTimeout(() => { btn.textContent = "Копировать"; }, 1600);
    } catch {
      btn.textContent = "Не удалось";
    }
  });
})();
