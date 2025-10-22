// Employee management module
var employeeModule = {
  data: [],

  storageKey: "hr_employees",

  init: function () {
    this.fetchData();
    this.attachFormHandlers();
    window.employeeModule = this; // expose for other modules
  },

  fetchData: async function () {
    // Try to load from localStorage first
    const raw = localStorage.getItem(this.storageKey);
    if (raw) {
      try {
        this.data = JSON.parse(raw);
        this.renderEmployees();
        return;
      } catch (e) {
        console.warn("Invalid employees in localStorage, falling back to file");
      }
    }

    // Fallback: load from JSON file
    try {
      const res = await fetch("data/employees.json");
      this.data = await res.json();
    } catch (err) {
      console.error("Failed to load employees.json", err);
      this.data = [];
    }
    this.persist();
    this.renderEmployees();
  },

  persist: function () {
    localStorage.setItem(this.storageKey, JSON.stringify(this.data));
  },

  generateId: function () {
    return Date.now();
  },

  addEmployee: function (employee) {
    const emp = Object.assign({}, employee);
    if (!emp.employee_id) emp.employee_id = this.generateId();
    this.data.push(emp);
    this.persist();
    this.renderEmployees();
  },

  updateEmployee: function (id, updated) {
    const idx = this.data.findIndex((e) => e.employee_id == id);
    if (idx === -1) throw new Error("Nhân viên không tồn tại");
    // keep id
    updated.employee_id = this.data[idx].employee_id;
    this.data[idx] = Object.assign({}, this.data[idx], updated);
    this.persist();
    this.renderEmployees();
  },

  editEmployee: function (id) {
    const e = this.data.find((x) => x.employee_id == id);
    if (!e) return;
    const editForm = document.getElementById("editForm");
    if (!editForm) return;
    document.getElementById("editName").value = e.name || "";
    document.getElementById("editPosition").value = e.position || "";
    document.getElementById("editEmail").value = e.email || "";
    document.getElementById("editDepartment").value = e.department || "";
    document.getElementById("editDOB").value = e.dateOfBirth || "";
    document.getElementById("editEmployeeId").value = e.employee_id;
    editForm.style.display = "block";
  },

  searchEmployee: function (keyword) {
    keyword = (keyword || "").toLowerCase();
    const filtered = this.data.filter((e) => {
      return (
        (e.name || "").toLowerCase().includes(keyword) ||
        (e.email || "").toLowerCase().includes(keyword) ||
        (e.position || "").toLowerCase().includes(keyword) ||
        (e.department || "").toLowerCase().includes(keyword)
      );
    });
    this.renderEmployees(filtered);
  },

  deleteEmployee: function (id) {
    this.data = this.data.filter((e) => e.employee_id != id);
    this.persist();
    this.renderEmployees();
  },

  renderEmployees: function (list) {
    const dataToRender = Array.isArray(list) ? list : this.data;
    const tableBody = document.getElementById("employee-table");
    if (!tableBody) return;
    tableBody.innerHTML = ""; // clear

    dataToRender.forEach((e) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${e.name || ""}</td>
        <td>${e.position || ""}</td>
        <td>${e.department || ""}</td>
        <td>${e.email || ""}</td>
        <td>
            <button class="btn-edit">📝</button>
            <button class="btn-delete">🗑️</button>
        </td>
      `;

      row
        .querySelector(".btn-edit")
        .addEventListener("click", () => this.editEmployee(e.employee_id));
      row.querySelector(".btn-delete").addEventListener("click", () => {
        if (confirm("Xóa nhân viên này?")) this.deleteEmployee(e.employee_id);
      });

      tableBody.appendChild(row);
    });
  },

  attachFormHandlers: function () {
    const addForm = document.getElementById("addEmployeeForm");
    if (addForm) {
      addForm.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const name = document.getElementById("name").value.trim();
        const position = document.getElementById("position").value.trim();
        const email = document.getElementById("email").value.trim();
        const department = document.getElementById("department").value.trim();
        const dateOfBirth = document.getElementById("dateOfBirth").value;
        this.addEmployee({ name, position, email, department, dateOfBirth });
        ev.target.reset();
      });
    }

    const editForm = document.getElementById("editEmployeeForm");
    if (editForm) {
      editForm.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const id = document.getElementById("editEmployeeId").value;
        const updated = {
          name: document.getElementById("editName").value.trim(),
          position: document.getElementById("editPosition").value.trim(),
          email: document.getElementById("editEmail").value.trim(),
          department: document.getElementById("editDepartment").value.trim(),
          dateOfBirth: document.getElementById("editDOB").value,
        };
        try {
          this.updateEmployee(id, updated);
          document.getElementById("editError").textContent =
            "Cập nhật thành công!";
          document.getElementById("editError").style.color = "green";
        } catch (err) {
          document.getElementById("editError").textContent = err.message;
          document.getElementById("editError").style.color = "red";
        }
      });
    }

    const searchInput = document.getElementById("searchEmployee");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchEmployee(e.target.value);
      });
    }

    // hide edit form initially
    const editFormContainer = document.getElementById("editForm");
    if (editFormContainer) editFormContainer.style.display = "none";
  },
};

// Initialize when script loads
employeeModule.init();
