var leaveModule = {
  storageKey: "hr_leaves",
  data: [],

  init: function () {
    this.load();
    this.attachHandlers();
    window.leaveModule = this;
  },

  load: function () {
    const raw = localStorage.getItem(this.storageKey);
    if (raw) {
      try {
        this.data = JSON.parse(raw);
      } catch (e) {
        this.data = [];
      }
    }
    this.persist();
    this.render();
  },

  persist: function () {
    localStorage.setItem(this.storageKey, JSON.stringify(this.data));
  },
  generateId: function () {
    return Date.now();
  },

  requestLeave: function (employee_id, fromDate, toDate, reason) {
    this.data.push({
      id: this.generateId(),
      employee_id,
      fromDate,
      toDate,
      reason,
      status: "pending",
    });
    this.persist();
    this.render();
  },

  updateStatus: function (id, status) {
    const l = this.data.find((x) => x.id == id);
    if (!l) return;
    l.status = status;
    this.persist();
    this.render();
  },

  render: function () {
    const table = document.getElementById("leave-table");
    if (!table) return;
    table.innerHTML = "";
    this.data.forEach((l) => {
      const emp =
        (window.employeeModule &&
          window.employeeModule.data.find(
            (e) => e.employee_id == l.employee_id
          )) ||
        {};
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${emp.name || l.employee_id}</td><td>${
        l.fromDate
      }</td><td>${l.toDate}</td><td>${l.reason}</td><td>${
        l.status
      }</td><td></td>`;
      const td = tr.querySelector("td:last-child");
      if (l.status === "pending") {
        const ok = document.createElement("button");
        ok.textContent = "Duyệt";
        ok.addEventListener("click", () => this.updateStatus(l.id, "approved"));
        const rej = document.createElement("button");
        rej.textContent = "Từ chối";
        rej.addEventListener("click", () =>
          this.updateStatus(l.id, "rejected")
        );
        td.appendChild(ok);
        td.appendChild(rej);
      }
      table.appendChild(tr);
    });
  },

  attachHandlers: function () {
    const form = document.getElementById("addLeaveForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("leaveEmail").value.trim();
        const emp =
          window.employeeModule &&
          window.employeeModule.data.find((x) => x.email == email);
        if (!emp) {
          alert("Không tìm thấy nhân viên với email này");
          return;
        }
        const fromDate = document.getElementById("leaveFrom").value;
        const toDate = document.getElementById("leaveTo").value;
        const reason = document.getElementById("leaveReason").value;
        this.requestLeave(emp.employee_id, fromDate, toDate, reason);
        form.reset();
      });
    }
  },
};

setTimeout(() => {
  leaveModule.init();
}, 0);
