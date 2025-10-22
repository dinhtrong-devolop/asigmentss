// Simple local login module (demo only)
var loginModule = {
  storageKey: "hr_users",
  users: [],

  init: function () {
    this.load();
    window.loginModule = this;
  },

  load: function () {
    const raw = localStorage.getItem(this.storageKey);
    if (raw) {
      try {
        this.users = JSON.parse(raw);
      } catch (e) {
        this.users = [];
      }
    } else {
      // seed admin user
      this.users = [{ username: "admin", password: "admin" }];
      this.persist();
    }
  },

  persist: function () {
    localStorage.setItem(this.storageKey, JSON.stringify(this.users));
  },

  authenticate: function (username, password) {
    const u = this.users.find(
      (x) => x.username === username && x.password === password
    );
    return !!u;
  },
};

loginModule.init();
