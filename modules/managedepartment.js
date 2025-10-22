// Department management module
var departmentModule = {
  storageKey: "hr_departments",
  data: [],

  init: function () {
    this.load();
    this.attachHandlers();
    window.departmentModule = this;
  },

  load: function () {
    const raw = localStorage.getItem(this.storageKey);
    if (raw) {
      try {
        this.data = JSON.parse(raw);
      } catch (e) {
        this.data = [];
      }
    } else {
      // seed with departments found in employees (if any)
      const emps =
        window.employeeModule && window.employeeModule.data
          ? window.employeeModule.data
          : [];
      const set = new Set(emps.map((e) => e.department).filter(Boolean));
      this.data = Array.from(set).map((name, i) => ({ id: i + 1, name }));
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

  add: function (name) {
    if (!name) return;
    this.data.push({ id: this.generateId(), name });
    this.persist();
    this.render();
  },

  update: function (id, name) {
    const idx = this.data.findIndex((d) => d.id == id);
    if (idx === -1) return;
    this.data[idx].name = name;
    this.persist();
    this.render();
  },

  remove: function (id) {
    this.data = this.data.filter((d) => d.id != id);
    this.persist();
    this.render();
  },

  render: function () {
    const table = document.getElementById("department-table");
    if (!table) return;
    table.innerHTML = "";
    this.data.forEach((d) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${d.name}</td>
        <td>
          <button class="btn-edit">📝</button>
          <button class="btn-delete">🗑️</button>
        </td>`;
      tr.querySelector(".btn-edit").addEventListener("click", () => {
        const newName = prompt("Sửa tên phòng ban", d.name);
        if (newName) this.update(d.id, newName.trim());
      });
      tr.querySelector(".btn-delete").addEventListener("click", () => {
        if (confirm("Xóa phòng ban?")) this.remove(d.id);
      });
      table.appendChild(tr);
    });
  },

  attachHandlers: function () {
    const form = document.getElementById("addDepartmentForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("deptName").value.trim();
        if (name) this.add(name);
        form.reset();
      });
    }
  },
};

// initialize when loaded
setTimeout(() => {
  departmentModule.init();
}, 0);
