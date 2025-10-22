// Position management module
var positionModule = {
  storageKey: "hr_positions",
  data: [],

  init: function () {
    this.load();
    this.attachHandlers();
    window.positionModule = this;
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
      const emps =
        window.employeeModule && window.employeeModule.data
          ? window.employeeModule.data
          : [];
      const set = new Set(emps.map((e) => e.position).filter(Boolean));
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
    const table = document.getElementById("position-table");
    if (!table) return;
    table.innerHTML = "";
    this.data.forEach((p) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${p.name}</td><td><button class="btn-edit">📝</button><button class="btn-delete">🗑️</button></td>`;
      tr.querySelector(".btn-edit").addEventListener("click", () => {
        const newName = prompt("Sửa tên chức vụ", p.name);
        if (newName) this.update(p.id, newName.trim());
      });
      tr.querySelector(".btn-delete").addEventListener("click", () => {
        if (confirm("Xóa chức vụ?")) this.remove(p.id);
      });
      table.appendChild(tr);
    });
  },

  attachHandlers: function () {
    const form = document.getElementById("addPositionForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("posName").value.trim();
        if (name) this.add(name);
        form.reset();
      });
    }
  },
};

setTimeout(() => {
  positionModule.init();
}, 0);
