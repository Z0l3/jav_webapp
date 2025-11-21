document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll("nav ul li a");
  const sections = document.querySelectorAll("main section");

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = e.target.getAttribute("href").substring(1);

      sections.forEach((section) => {
        if (section.id === targetId) {
          section.style.display = "block";
        } else {
          section.style.display = "none";
        }
      });
    });
  });

  // Handle login form submission (for demonstration)
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    console.log(loginForm);
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = loginForm.username.value;
      const password = loginForm.password.value;

      fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.token) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("userRole", data.role);
            alert("Sikeres bejelentkezés!");
            document.getElementById("login").style.display = "none";
            document.getElementById("dashboard").style.display = "block";
            loadDashboardStats(); // Load dashboard stats after successful login
          } else {
            alert(data.message || "Sikertelen bejelentkezés!");
          }
        })
        .catch((error) => {
          console.error("Error:", error);
          alert("Hiba történt a bejelentkezés során.");
        });
    });
  }

  // Function to load dashboard statistics
  async function loadDashboardStats() {
    const token = localStorage.getItem("token");
    if (!token) {
      // If not logged in, don't try to load stats
      return;
    }
    try {
      const response = await fetch("http://localhost:3000/api/dashboard", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": token,
        },
      });
      const stats = await response.json();
      if (response.ok) {
        document.getElementById("stat-active-projects").textContent = stats.activeProjects;
        document.getElementById("stat-low-stock").textContent = stats.lowStockItems;
        document.getElementById("stat-total-customers").textContent = stats.totalCustomers;
      } else {
        console.error("Hiba a vezérlőpult statisztikák betöltésekor:", stats.message);
      }
    } catch (error) {
      console.error("Hiba történt a vezérlőpult statisztikák betöltése során:", error);
    }
  }

  // Call loadDashboardStats when the dashboard tab is clicked
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = e.target.getAttribute("href").substring(1);

      sections.forEach((section) => {
        if (section.id === targetId) {
          section.style.display = "block";
          if (targetId === 'dashboard') {
            loadDashboardStats(); // Load stats when dashboard is shown
          }
        } else {
          section.style.display = "none";
        }
      });
    });
  });

  const logoutLink = document.getElementById("logout-link");
  if (logoutLink) {
    logoutLink.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("token");
      localStorage.removeItem("userRole");
      alert("Sikeresen kijelentkezett!");
      // Redirect to login page
      sections.forEach((section) => {
        if (section.id === "login") {
          section.style.display = "block";
        } else {
          section.style.display = "none";
        }
      });
    });
  }

  // User Management Logic (Admin only)
  const loadUsersButton = document.getElementById("load-users");
  const userListDiv = document.getElementById("user-list");
  const createUserForm = document.getElementById("create-user-form");

  if (loadUsersButton) {
    loadUsersButton.addEventListener("click", async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Nincs bejelentkezve!");
        return;
      }
      try {
        const response = await fetch("http://localhost:3000/api/users", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
        });
        const data = await response.json();
        if (response.ok) {
          displayUsers(data);
        } else {
          alert(data.message || "Hiba a felhasználók betöltésekor!");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Hiba történt a felhasználók betöltése során.");
      }
    });
  }

  if (createUserForm) {
    createUserForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const token = localStorage.getItem("token");

      // Use elements property or querySelector
      const formData = new FormData(createUserForm);
      const username = formData.get("username");
      const password = formData.get("password");
      const role = formData.get("role");
      const full_name = formData.get("full_name");
      const email = formData.get("email");

      console.log("Sending request with:", {
        username,
        password: password ? "***" : "MISSING!", // Don't log actual password, but check if it exists
        role,
        full_name,
        email,
      });

      try {
        const response = await fetch("http://localhost:3000/api/users", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: JSON.stringify({ username, password, role, full_name, email }),
        });

        console.log("Response status:", response.status);

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          const text = await response.text();
          console.error("Server returned non-JSON response:", text);
          alert("Szerver hiba: nem JSON válasz érkezett");
          return;
        }

        const data = await response.json();

        if (response.ok) {
          alert("Felhasználó létrehozva sikeresen!");
          createUserForm.reset();
          loadUsersButton.click();
        } else {
          alert(data.message || "Hiba a felhasználó létrehozásakor!");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Hiba történt a felhasználó létrehozása során.");
      }
    });
  }

  function displayUsers(users) {
    userListDiv.innerHTML = "<h3>Felhasználók listája</h3>";
    if (users.length === 0) {
      userListDiv.innerHTML += "<p>Nincs regisztrált felhasználó.</p>";
      return;
    }

    const table = document.createElement("table");
    table.innerHTML = `
      <thead>
        <tr>
          <th>ID</th>
          <th>Felhasználónév</th>
          <th>Szerepkör</th>
          <th>Cím</th>
          <th>Műveletek</th>
        </tr>
      </thead>
      <tbody>
      </tbody>
    `;
    const tbody = table.querySelector("tbody");
    users.forEach((user) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${user.user_id}</td>
        <td>${user.username}</td>
        <td>${user.role || 'Nincs szerepkör'}</td>
        <td>${user.email || "Nincs"}</td>
        <td>
          <button class="delete-user-btn" data-user-id="${user.user_id}">Törlés</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    userListDiv.appendChild(table);

    // Add event listener for delete user buttons
    userListDiv.addEventListener("click", async (e) => {
      if (e.target.classList.contains("delete-user-btn")) {
        const userId = e.target.dataset.userId;
        const token = localStorage.getItem("token");

        if (!confirm("Biztosan törölni szeretné ezt a felhasználót?")) {
          return;
        }

        if (!token) {
          alert("Nincs bejelentkezve!");
          return;
        }

        try {
          const response = await fetch(`http://localhost:3000/api/users/${userId}`, {
            method: "DELETE",
            headers: {
              "x-auth-token": token,
            },
          });

          const result = await response.json();
          if (response.ok) {
            alert(result.message);
            loadUsersButton.click(); // Refresh the list
          } else {
            alert(result.message || "Hiba a felhasználó törlésekor!");
          }
        } catch (error) {
          console.error("Error:", error);
          alert("Hiba történt a felhasználó törlése során.");
        }
      }
    });
  }

  // Project Management Logic
  const loadProjectsButton = document.getElementById("load-projects");
  const projectListDiv = document.getElementById("project-list");

  if (loadProjectsButton) {
    loadProjectsButton.addEventListener("click", async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Nincs bejelentkezve!");
        return;
      }
      try {
        const response = await fetch("http://localhost:3000/api/projects", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
        });
        const data = await response.json();
        if (response.ok) {
          displayProjects(data);
        } else {
          alert(data.message || "Hiba a projektek betöltésekor!");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Hiba történt a projektek betöltése során.");
      }
    });
  }

  function displayProjects(projects) {
    projectListDiv.innerHTML = "<h3>Projektek listája</h3>";
    if (projects.length === 0) {
      projectListDiv.innerHTML += "<p>Nincsenek projektek.</p>";
      return;
    }

    const table = document.createElement("table");
    table.innerHTML = `
      <thead>
        <tr>
          <th>ID</th>
          <th>Ügyfél</th>
          <th>Helyszín</th>
          <th>Leírás</th>
          <th>Státusz</th>
        </tr>
      </thead>
      <tbody>
      </tbody>
    `;
    const tbody = table.querySelector("tbody");
    const validStatuses = ['New', 'Draft', 'Wait', 'Scheduled', 'InProgress', 'Completed', 'Failed'];

    projects.forEach((project) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${project.project_id}</td>
        <td>${project.customer_name || 'N/A'}</td>
        <td>${project.location || ''}</td>
        <td>${project.description || ''}</td>
        <td>
          <select id="status-select-${project.project_id}">
            ${validStatuses.map(status => `<option value="${status}" ${project.status === status ? 'selected' : ''}>${status}</option>`).join('')}
          </select>
          <button class="update-status-btn" data-project-id="${project.project_id}">Státusz frissítése</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    projectListDiv.appendChild(table);

    // Add event listener for update status buttons
    projectListDiv.addEventListener("click", async (e) => {
      if (e.target.classList.contains("update-status-btn")) {
        const projectId = e.target.dataset.projectId;
        const newStatus = document.getElementById(`status-select-${projectId}`).value;
        const token = localStorage.getItem("token");

        if (!token) {
          alert("Nincs bejelentkezve!");
          return;
        }

        try {
          const response = await fetch(`http://localhost:3000/api/projects/${projectId}/status`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "x-auth-token": token,
            },
            body: JSON.stringify({ status: newStatus }),
          });

          const result = await response.json();
          if (response.ok) {
            alert(result.message);
            loadProjectsButton.click(); // Refresh the list
          } else {
            alert(result.message || "Hiba a státusz frissítésekor!");
          }
        } catch (error) {
          console.error("Error:", error);
          alert("Hiba történt a státusz frissítése során.");
        }
      }
    });
  }

  // Inventory Management Logic
  const loadInventoryButton = document.getElementById("load-inventory");
  const inventoryListDiv = document.getElementById("inventory-list");
  const inventorySearchInput = document.getElementById("inventory-search-input");
  const inventorySearchBtn = document.getElementById("inventory-search-btn");

  // Function to load inventory, now accepts an optional searchTerm
  async function loadInventory(searchTerm = '') {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Nincs bejelentkezve!");
      return;
    }
    try {
      const url = searchTerm ? `http://localhost:3000/api/inventory?search=${encodeURIComponent(searchTerm)}` : "http://localhost:3000/api/inventory";
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": token,
        },
      });
      const data = await response.json();
      if (response.ok) {
        displayInventory(data);
      } else {
        alert(data.message || "Hiba a készlet betöltésekor!");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Hiba történt a készlet betöltése során.");
    }
  }

  if (loadInventoryButton) {
    loadInventoryButton.addEventListener("click", () => loadInventory()); // Default load without search
  }

  if (inventorySearchBtn) {
    inventorySearchBtn.addEventListener("click", () => {
      const searchTerm = inventorySearchInput.value;
      loadInventory(searchTerm);
    });
  }

  function displayInventory(inventory) {
    inventoryListDiv.innerHTML = "<h3>Készlet lista</h3>";
    if (inventory.length === 0) {
      inventoryListDiv.innerHTML += "<p>Nincsenek készleten lévő elemek.</p>";
      return;
    }

    const table = document.createElement("table");
    table.innerHTML = `
      <thead>
        <tr>
          <th>ID</th>
          <th>Alkatrész</th>
          <th>Polc</th>
          <th>Mennyiség</th>
          <th>Műveletek</th>
        </tr>
      </thead>
      <tbody>
      </tbody>
    `;
    const tbody = table.querySelector("tbody");
    inventory.forEach((item) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${item.inventory_id}</td>
        <td>${item.component_name}</td>
        <td>${item.shelf_code}</td>
        <td>
          <input type="number" id="quantity-input-${item.inventory_id}" value="${item.quantity}" min="0" style="width: 60px;">
          <button class="update-quantity-btn" data-inventory-id="${item.inventory_id}">Frissítés</button>
          <button class="delete-inventory-btn" data-inventory-id="${item.inventory_id}">Törlés</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    inventoryListDiv.appendChild(table);

    // Add event listener for update quantity and delete buttons
    inventoryListDiv.addEventListener("click", async (e) => {
      if (e.target.classList.contains("update-quantity-btn")) {
        const inventoryId = e.target.dataset.inventoryId;
        const newQuantity = parseInt(document.getElementById(`quantity-input-${inventoryId}`).value, 10);
        const token = localStorage.getItem("token");

        if (!token) {
          alert("Nincs bejelentkezve!");
          return;
        }
        if (isNaN(newQuantity) || newQuantity < 0) {
            alert("Érvénytelen mennyiség. Kérem, adjon meg egy pozitív számot.");
            return;
        }

        try {
          const response = await fetch(`http://localhost:3000/api/inventory/${inventoryId}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "x-auth-token": token,
            },
            body: JSON.stringify({ quantity: newQuantity }),
          });

          const result = await response.json();
          if (response.ok) {
            alert(result.message);
            loadInventory(); // Refresh the list
          } else {
            alert(result.message || "Hiba a mennyiség frissítésekor!");
          }
        } catch (error) {
          console.error("Error:", error);
          alert("Hiba történt a mennyiség frissítése során.");
        }
      } else if (e.target.classList.contains("delete-inventory-btn")) {
        const inventoryId = e.target.dataset.inventoryId;
        const token = localStorage.getItem("token");

        if (!confirm("Biztosan törölni szeretné ezt a készlet elemet?")) {
          return;
        }

        if (!token) {
          alert("Nincs bejelentkezve!");
          return;
        }

        try {
          const response = await fetch(`http://localhost:3000/api/inventory/${inventoryId}`, {
            method: "DELETE",
            headers: {
              "x-auth-token": token,
            },
          });

          const result = await response.json();
          if (response.ok) {
            alert(result.message);
            loadInventory(); // Refresh the list
          } else {
            alert(result.message || "Hiba a készlet elem törlésekor!");
          }
        } catch (error) {
          console.error("Error:", error);
          alert("Hiba történt a készlet elem törlése során.");
        }
      }
    });
  }

  const createInventoryForm = document.getElementById("create-inventory-form");
  if (createInventoryForm) {
    createInventoryForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const token = localStorage.getItem("token");
      const formData = new FormData(createInventoryForm);
      const data = Object.fromEntries(formData.entries());

      try {
        const response = await fetch("http://localhost:3000/api/inventory", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: JSON.stringify(data),
        });

        const result = await response.json();
        if (response.ok) {
          alert(result.message);
          createInventoryForm.reset();
          loadInventoryButton.click(); // Refresh the list
        } else {
          alert(result.message || "Hiba a készlet elem létrehozásakor!");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Hiba történt a készlet elem létrehozása során.");
      }
    });
  }

  // Customer Management Logic
  const loadCustomersButton = document.getElementById("load-customers");
  const customerListDiv = document.getElementById("customer-list");
  const createCustomerForm = document.getElementById("create-customer-form");

  if (loadCustomersButton) {
    loadCustomersButton.addEventListener("click", async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Nincs bejelentkezve!");
        return;
      }
      try {
        const response = await fetch("http://localhost:3000/api/customers", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
        });
        const data = await response.json();
        if (response.ok) {
          displayCustomers(data);
        } else {
          alert(data.message || "Hiba az ügyfelek betöltésekor!");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Hiba történt az ügyfelek betöltése során.");
      }
    });
  }

  if (createCustomerForm) {
    createCustomerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const token = localStorage.getItem("token");
      const formData = new FormData(createCustomerForm);
      const data = Object.fromEntries(formData.entries());

      try {
        const response = await fetch("http://localhost:3000/api/customers", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: JSON.stringify(data),
        });

        const result = await response.json();
        if (response.ok) {
          alert(result.message);
          createCustomerForm.reset();
          loadCustomersButton.click(); // Refresh the list
        } else {
          alert(result.message || "Hiba az ügyfél létrehozásakor!");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Hiba történt az ügyfél létrehozása során.");
      }
    });
  }

  function displayCustomers(customers) {
    customerListDiv.innerHTML = "<h3>Ügyfelek listája</h3>";
    if (customers.length === 0) {
      customerListDiv.innerHTML += "<p>Nincsenek ügyfelek.</p>";
      return;
    }

    const table = document.createElement("table");
    table.innerHTML = `
      <thead>
        <tr>
          <th>ID</th>
          <th>Név</th>
          <th>Email</th>
          <th>Telefon</th>
          <th>Cím</th>
        </tr>
      </thead>
      <tbody>
      </tbody>
    `;
    const tbody = table.querySelector("tbody");
    customers.forEach((customer) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${customer.customer_id}</td>
        <td>${customer.name}</td>
        <td>${customer.email || ''}</td>
        <td>${customer.phone || ''}</td>
        <td>${customer.address || ''}</td>
      `;
      tbody.appendChild(tr);
    });
    customerListDiv.appendChild(table);
  }

  // Component Management Logic
  const loadComponentsButton = document.getElementById("load-components");
  const componentListDiv = document.getElementById("component-list");
  const createComponentForm = document.getElementById("create-component-form");

  if (loadComponentsButton) {
    loadComponentsButton.addEventListener("click", async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Nincs bejelentkezve!");
        return;
      }
      try {
        const response = await fetch("http://localhost:3000/api/components", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
        });
        const data = await response.json();
        if (response.ok) {
          displayComponents(data);
        } else {
          alert(data.message || "Hiba az alkatrészek betöltésekor!");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Hiba történt az alkatrészek betöltése során.");
      }
    });
  }

  if (createComponentForm) {
    createComponentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const token = localStorage.getItem("token");
      const formData = new FormData(createComponentForm);
      const data = Object.fromEntries(formData.entries());

      try {
        const response = await fetch("http://localhost:3000/api/components", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: JSON.stringify(data),
        });

        const result = await response.json();
        if (response.ok) {
          alert(result.message);
          createComponentForm.reset();
          loadComponentsButton.click(); // Refresh the list
        } else {
          alert(result.message || "Hiba az alkatrész létrehozásakor!");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Hiba történt az alkatrész létrehozása során.");
      }
    });
  }

  function displayComponents(components) {
    componentListDiv.innerHTML = "<h3>Alkatrészek listája</h3>";
    if (components.length === 0) {
      componentListDiv.innerHTML += "<p>Nincsenek alkatrészek.</p>";
      return;
    }

    const table = document.createElement("table");
    table.innerHTML = `
      <thead>
        <tr>
          <th>ID</th>
          <th>Név</th>
          <th>Kategória</th>
          <th>Egységár</th>
          <th>Max / polc</th>
        </tr>
      </thead>
      <tbody>
      </tbody>
    `;
    const tbody = table.querySelector("tbody");
    components.forEach((component) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${component.component_id}</td>
        <td>${component.name}</td>
        <td>${component.category_name || 'N/A'}</td>
        <td>${component.unit_price || ''}</td>
        <td>${component.max_per_shelf}</td>
      `;
      tbody.appendChild(tr);
    });
    componentListDiv.appendChild(table);
  }

  // Purchase Management Logic
  const loadPurchasesButton = document.getElementById("load-purchases");
  const purchaseListDiv = document.getElementById("purchase-list");
  const createPurchaseForm = document.getElementById("create-purchase-form");

  if (loadPurchasesButton) {
    loadPurchasesButton.addEventListener("click", async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Nincs bejelentkezve!");
        return;
      }
      try {
        const response = await fetch("http://localhost:3000/api/purchases", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
        });
        const data = await response.json();
        if (response.ok) {
          displayPurchases(data);
        } else {
          alert(data.message || "Hiba a beszerzések betöltésekor!");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Hiba történt a beszerzések betöltése során.");
      }
    });
  }

  if (createPurchaseForm) {
    createPurchaseForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const token = localStorage.getItem("token");
      const formData = new FormData(createPurchaseForm);
      const data = Object.fromEntries(formData.entries());

      try {
        const response = await fetch("http://localhost:3000/api/purchases", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: JSON.stringify(data),
        });

        const result = await response.json();
        if (response.ok) {
          alert(result.message);
          createPurchaseForm.reset();
          loadPurchasesButton.click(); // Refresh the list
        } else {
          alert(result.message || "Hiba a beszerzés rögzítésekor!");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Hiba történt a beszerzés rögzítése során.");
      }
    });
  }

  function displayPurchases(purchases) {
    purchaseListDiv.innerHTML = "<h3>Beszerzések listája</h3>";
    if (purchases.length === 0) {
      purchaseListDiv.innerHTML += "<p>Nincsenek rögzített beszerzések.</p>";
      return;
    }

    const table = document.createElement("table");
    table.innerHTML = `
      <thead>
        <tr>
          <th>ID</th>
          <th>Alkatrész</th>
          <th>Mennyiség</th>
          <th>Egységár</th>
          <th>Rendelte</th>
          <th>Rendelés ideje</th>
        </tr>
      </thead>
      <tbody>
      </tbody>
    `;
    const tbody = table.querySelector("tbody");
    purchases.forEach((purchase) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${purchase.purchase_id}</td>
        <td>${purchase.component_name}</td>
        <td>${purchase.quantity_ordered}</td>
        <td>${purchase.unit_price || ''}</td>
        <td>${purchase.ordered_by_user}</td>
        <td>${new Date(purchase.ordered_at).toLocaleString()}</td>
      `;
      tbody.appendChild(tr);
    });
    purchaseListDiv.appendChild(table);
  }
});
