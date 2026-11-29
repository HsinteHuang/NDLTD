/*
 * NDLTD 下載控制台 構想原型：示範用的最少互動
 * - 勾選連動：學門、已取得清單、檢索結果的全選／半選與已選筆數
 * - 按任何按鈕都只顯示「構想展示，尚未動工」提示，不連線、不送出資料
 */
(() => {
  "use strict";

  /* ---------- 勾選連動 ---------- */

  // masterId：全選框；rowSelector：列核取方塊；counterIds：要更新數字的元素；format：數字顯示格式
  function bindSelectionGroup(masterId, rowSelector, counterIds, format, markRows) {
    const master = document.getElementById(masterId);
    const rows = [...document.querySelectorAll(rowSelector)].filter((cb) => !cb.disabled);
    if (rows.length === 0) {
      return;
    }

    const sync = () => {
      let checked = 0;
      for (const cb of rows) {
        if (cb.checked) {
          checked++;
        }
        if (markRows) {
          cb.closest("tr")?.classList.toggle("row-selected", cb.checked);
        }
      }

      if (master) {
        master.checked = checked === rows.length;
        master.indeterminate = checked > 0 && checked < rows.length;
      }

      const text = format ? format(checked, rows.length) : String(checked);
      for (const id of counterIds) {
        const el = document.getElementById(id);
        if (el) {
          el.textContent = text;
        }
      }
    };

    if (master) {
      master.addEventListener("change", () => {
        for (const cb of rows) {
          cb.checked = master.checked;
        }
        sync();
      });
    }

    for (const cb of rows) {
      cb.addEventListener("change", sync);
    }

    sync();
  }

  bindSelectionGroup(
    "discipline-select-all",
    ".discipline-checkbox",
    ["discipline-selected-badge"],
    (checked, total) => `${checked}/${total}`,
    false
  );
  bindSelectionGroup(
    "acquired-select-all-checkbox",
    ".acq-row-checkbox",
    ["acquired-selected-count"],
    null,
    true
  );
  bindSelectionGroup(
    "select-all-checkbox",
    ".row-checkbox",
    ["status-selected-count", "toolbar-selected-count"],
    null,
    true
  );

  /* ---------- 檢索式預覽即時連動 ---------- */

  const keywordInput = document.getElementById("keyword-input");
  const queryEchoCode = document.querySelector(".query-echo-code");
  const disciplineCheckboxes = [...document.querySelectorAll(".discipline-checkbox")];
  const disciplineMaster = document.getElementById("discipline-select-all");

  function parseKeywords(raw) {
    const terms = [];
    const regex = /"([^"]+)"|(\S+)/g;
    let match;
    while ((match = regex.exec(raw)) !== null) {
      const cleaned = (match[1] ?? match[2]).replace(/[()（）.。]/g, "").trim();
      if (cleaned) {
        terms.push(`("${cleaned}".ti)`);
      }
    }
    return terms;
  }

  function updateQueryEcho() {
    if (!queryEchoCode) {
      return;
    }
    const titleTerms = keywordInput ? parseKeywords(keywordInput.value) : [];
    const discTerms = disciplineCheckboxes
      .filter((cb) => cb.checked)
      .map((cb) => `("${cb.value}".sglv1)`);

    const parts = [];
    if (titleTerms.length > 0) {
      parts.push(titleTerms.join(" and "));
    }
    if (discTerms.length > 0) {
      const discExpr = discTerms.length === 1 ? discTerms[0] : `(${discTerms.join(" or ")})`;
      parts.push(discExpr);
    }

    queryEchoCode.textContent =
      parts.length > 0 ? parts.join(" and ") : "（請輸入標題關鍵字或勾選學門）";
  }

  if (keywordInput) {
    keywordInput.addEventListener("input", updateQueryEcho);
  }
  if (disciplineMaster) {
    disciplineMaster.addEventListener("change", updateQueryEcho);
  }
  for (const cb of disciplineCheckboxes) {
    cb.addEventListener("change", updateQueryEcho);
  }
  updateQueryEcho();

  /* ---------- 已取得清單篩選示範 ---------- */

  const filterPills = [...document.querySelectorAll(".filter-pill[data-acq-filter]")];
  const acquiredFilterInput = document.getElementById("acquired-filter-input");
  const acquiredRows = [...document.querySelectorAll("#acquired-table-body tr:not(#acquired-empty-row)")];
  const acquiredEmptyRow = document.getElementById("acquired-empty-row");
  let activeAcqFilter = "all";

  function applyAcquiredFilter() {
    if (acquiredRows.length === 0) {
      return;
    }
    const query = acquiredFilterInput ? acquiredFilterInput.value.trim().toLowerCase() : "";
    let visibleCount = 0;

    for (const row of acquiredRows) {
      const hasPdf = row.querySelector(".status-done") !== null;
      const matchesTab =
        activeAcqFilter === "all" ||
        (activeAcqFilter === "has-pdf" && hasPdf) ||
        (activeAcqFilter === "pending" && !hasPdf);
      const matchesText = !query || row.textContent.toLowerCase().includes(query);
      const visible = matchesTab && matchesText;
      row.hidden = !visible;
      if (visible) {
        visibleCount++;
      }
    }

    if (acquiredEmptyRow) {
      acquiredEmptyRow.hidden = visibleCount > 0;
    }
  }

  for (const pill of filterPills) {
    pill.addEventListener("click", () => {
      activeAcqFilter = pill.dataset.acqFilter || "all";
      for (const p of filterPills) {
        const isActive = p === pill;
        p.classList.toggle("active", isActive);
        p.setAttribute("aria-pressed", String(isActive));
      }
      applyAcquiredFilter();
    });
  }

  if (acquiredFilterInput) {
    acquiredFilterInput.addEventListener("input", applyAcquiredFilter);
  }

  /* ---------- 原型提示視窗（原生 <dialog>） ---------- */

  const dialog = document.getElementById("proto-toast-dialog");
  const detail = document.getElementById("proto-toast-detail");
  const defaultDetail = detail ? detail.textContent : "";

  function showNotice(label) {
    if (!dialog) {
      return;
    }
    if (detail) {
      detail.textContent = label
        ? `按下的是「${label}」。${defaultDetail}`
        : defaultDetail;
    }
    if (!dialog.open) {
      dialog.showModal();
    }
  }

  for (const btn of document.querySelectorAll("main button:not(.filter-pill)")) {
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      showNotice(btn.textContent.replace(/\s+/g, " ").trim());
    });
  }

  for (const form of document.querySelectorAll("main form")) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      showNotice("");
    });
  }

  if (dialog) {
    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
    });

    // 漸進增強備援：不支援 <dialog closedby="any"> 的瀏覽器改以座標判斷點擊背景關閉
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const isOutside = (event) => {
        const r = dialog.getBoundingClientRect();
        return (
          event.clientX < r.left ||
          event.clientX > r.right ||
          event.clientY < r.top ||
          event.clientY > r.bottom
        );
      };

      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (event) => {
        pressedOutside = isOutside(event);
      });
      dialog.addEventListener("pointerup", (event) => {
        if (pressedOutside && isOutside(event)) {
          dialog.close();
        }
        pressedOutside = false;
      });
    }
  }
})();
