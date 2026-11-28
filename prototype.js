/*
 * NDLTD 下載控制台 構想原型：示範用的最少互動
 * - 勾選連動：學門、已取得清單、檢索結果的全選／半選與已選筆數
 * - 按任何按鈕都只顯示「構想展示，尚未動工」提示，不連線、不送出資料
 */
(function () {
  "use strict";

  function toArray(list) {
    return Array.prototype.slice.call(list);
  }

  /* ---------- 勾選連動 ---------- */

  // masterId：全選框；rowSelector：列核取方塊；counterIds：要更新數字的元素；format：數字顯示格式
  function bindSelectionGroup(masterId, rowSelector, counterIds, format, markRows) {
    var master = document.getElementById(masterId);
    var rows = toArray(document.querySelectorAll(rowSelector)).filter(function (cb) {
      return !cb.disabled;
    });
    if (rows.length === 0) {
      return;
    }

    function sync() {
      var checked = 0;
      rows.forEach(function (cb) {
        if (cb.checked) {
          checked++;
        }
        if (markRows) {
          var tr = cb.closest("tr");
          if (tr) {
            tr.classList.toggle("row-selected", cb.checked);
          }
        }
      });

      if (master) {
        master.checked = checked === rows.length;
        master.indeterminate = checked > 0 && checked < rows.length;
      }

      counterIds.forEach(function (id) {
        var el = document.getElementById(id);
        if (el) {
          el.textContent = format ? format(checked, rows.length) : String(checked);
        }
      });
    }

    if (master) {
      master.addEventListener("change", function () {
        rows.forEach(function (cb) {
          cb.checked = master.checked;
        });
        sync();
      });
    }
    rows.forEach(function (cb) {
      cb.addEventListener("change", sync);
    });

    sync();
  }

  bindSelectionGroup(
    "discipline-select-all",
    ".discipline-checkbox",
    ["discipline-selected-badge"],
    function (checked, total) { return checked + "/" + total; },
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

  /* ---------- 原型提示視窗 ---------- */

  var backdrop = document.getElementById("proto-toast-backdrop");
  var detail = document.getElementById("proto-toast-detail");
  var closeBtn = document.getElementById("proto-toast-close");
  var defaultDetail = detail ? detail.textContent : "";
  var lastTrigger = null;

  function showNotice(label) {
    if (!backdrop) {
      return;
    }
    if (detail) {
      detail.textContent = label
        ? "按下的是「" + label + "」。" + defaultDetail
        : defaultDetail;
    }
    backdrop.hidden = false;
    if (closeBtn) {
      closeBtn.focus();
    }
  }

  function hideNotice() {
    if (backdrop) {
      backdrop.hidden = true;
    }
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  toArray(document.querySelectorAll("main button")).forEach(function (btn) {
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      lastTrigger = btn;
      showNotice(btn.textContent.replace(/\s+/g, " ").trim());
    });
  });

  toArray(document.querySelectorAll("main form")).forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      showNotice("");
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", hideNotice);
  }
  if (backdrop) {
    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) {
        hideNotice();
      }
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && backdrop && !backdrop.hidden) {
      hideNotice();
    }
  });
})();
