// Salary management module (simple)

var salaryModule = {
  storageKey: "hr_salaries",
  data: [],

  init: function () {
    this.load();
    this.attachHandlers();
    window.salaryModule = this;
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
  setSalary: function (employee_id, amount) {
    const idx = this.data.findIndex((s) => s.employee_id == employee_id);
    if (idx === -1) this.data.push({ employee_id, amount });
    else this.data[idx].amount = amount;
    this.persist();
    this.render();
  },
  getSalary: function (employee_id) {
    const s = this.data.find((x) => x.employee_id == employee_id);
    return s ? s.amount : 0;
  },
  render: function () {
    const table = document.getElementById("salary-table");
    if (!table) return;
    table.innerHTML = "";
    this.data.forEach((s) => {
      const emp =
        (window.employeeModule &&
          window.employeeModule.data.find(
            (e) => e.employee_id == s.employee_id
          )) ||
        {};
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${emp.name || s.employee_id}</td><td>${
        s.amount
      }</td>`;
      table.appendChild(tr);
    });
  },
  attachHandlers: function () {
    const form = document.getElementById("setSalaryForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("salaryEmail").value.trim();
        const emp =
          window.employeeModule &&
          window.employeeModule.data.find((x) => x.email == email);
        if (!emp) {
          alert("Không tìm thấy nhân viên");
          return;
        }
        const amount = parseFloat(
          document.getElementById("salaryAmount").value
        );
        if (isNaN(amount)) {
          alert("Số tiền không hợp lệ");
          return;
        }
        this.setSalary(emp.employee_id, amount);
        form.reset();
      });
    }
  },
};
setTimeout(() => {
  salaryModule.init();
}, 0);
