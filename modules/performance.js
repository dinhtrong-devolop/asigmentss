// Performance module (minimal)
var performanceModule = {
  storageKey: "hr_performance",
  data: [],

  init: function () {
    this.load();
    this.attachHandlers();
    window.performanceModule = this;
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

  addNote: function (employee_id, note) {
    this.data.push({
      id: this.generateId(),
      employee_id,
      note,
      date: new Date().toISOString(),
    });
    this.persist();
    this.render();
  },

  render: function () {
    const table = document.getElementById("performance-table");
    if (!table) return;
    table.innerHTML = "";
    this.data.forEach((p) => {
      const emp =
        (window.employeeModule &&
          window.employeeModule.data.find(
            (e) => e.employee_id == p.employee_id
          )) ||
        {};
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${emp.name || p.employee_id}</td><td>${
        p.note
      }</td><td>${new Date(p.date).toLocaleString()}</td>`;
      table.appendChild(tr);
    });
  },
  attachHandlers: function () {
    const form = document.getElementById("addPerformanceForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("perfEmail").value.trim();
        const emp =
          window.employeeModule &&
          window.employeeModule.data.find((x) => x.email == email);
        if (!emp) {
          alert("Không tìm thấy nhân viên");
          return;
        }
        const note = document.getElementById("perfNote").value.trim();
        if (note) this.addNote(emp.employee_id, note);
        form.reset();
      });
    }
  },
};
setTimeout(() => {
  performanceModule.init();
}, 0);
