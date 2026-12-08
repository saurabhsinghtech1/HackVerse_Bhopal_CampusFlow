const page = document.body.dataset.page;

const navigation = [
  ["dashboard", "⌂", "Overview", "/"],
  ["library", "▤", "Library", "/library"],
  ["canteen", "♨", "Canteen", "/canteen"],
  ["issues", "⚑", "Campus Issues", "/issues"],
  ["assistant", "✦", "AI Assistant", "/assistant"]
];

const titles = {
  dashboard: "Overview",
  library: "Library",
  canteen: "Canteen",
  issues: "Campus Issues",
  assistant: "AI Assistant"
};

function createLayout() {
  document.body.insertAdjacentHTML("afterbegin", `
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-logo">C</div>
        <div>
          <h2>CampusFlow</h2>
          <small>SMART CAMPUS PLATFORM</small>
        </div>
      </div>

      <div class="nav-label">WORKSPACE</div>

      <nav class="nav">
        ${navigation.map(item => `
          <a href="${item[3]}" class="${page === item[0] ? "active" : ""}">
            ${item[1]} &nbsp; ${item[2]}
          </a>
        `).join("")}
      </nav>

      <div class="sidebar-note">
        <b>CampusFlow Prototype</b><br>
        Connected campus services in one place.
        This project uses demo data.
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <div class="breadcrumb">
          Workspace / <b>${titles[page]}</b>
        </div>

        <div class="top-right">
          <span class="status">● System operational</span>
          <div class="avatar">CF</div>
        </div>
      </header>

      <div class="content" id="content"></div>
    </main>

    <div class="toast" id="toast"></div>
  `);
}

function toast(message) {
  const box = document.getElementById("toast");
  box.textContent = message;
  box.style.display = "block";

  setTimeout(() => {
    box.style.display = "none";
  }, 2500);
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

function heading(kicker, title, description) {
  return `
    <div class="page-heading">
      <div class="eyebrow">${kicker}</div>
      <h1>${title}</h1>
      <p>${description}</p>
    </div>
  `;
}

function stat(label, value, foot, icon) {
  return `
    <div class="card stat-card">
      <div>
        <div class="stat-label">${label}</div>
        <div class="stat-value">${value}</div>
        <div class="stat-foot">${foot}</div>
      </div>
      <div class="stat-icon">${icon}</div>
    </div>
  `;
}

function safeText(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

// ===============================
// DASHBOARD
// ===============================

async function dashboard() {
  const data = await api("/api/overview");

  document.getElementById("content").innerHTML = `
    ${heading(
      "CAMPUS OVERVIEW",
      "Your campus, connected.",
      "A smarter way to access everyday campus services."
    )}

    <section class="hero">
      <div class="eyebrow" style="color:#c7bfff">
        WELCOME TO CAMPUSFLOW
      </div>

      <h2>Everything on campus. One simple flow.</h2>

      <p>
        Reserve a library seat, order from the canteen,
        report campus issues and get guided help
        from one workspace.
      </p>
    </section>

    <div class="grid stats">
      ${stat(
        "AVAILABLE LIBRARY SEATS",
        `${data.stats.librarySeats}/${data.stats.totalSeats}`,
        "Current demo availability",
        "📚"
      )}

      ${stat(
        "ACTIVE CANTEEN ORDERS",
        data.stats.activeOrders,
        "Orders being processed",
        "🥡"
      )}

      ${stat(
        "OPEN CAMPUS ISSUES",
        data.stats.openIssues,
        "Requests awaiting resolution",
        "⚑"
      )}

      ${stat(
        "CAMPUS MODULES",
        "04",
        "Core services available",
        "✦"
      )}
    </div>

    <div class="grid two-col">
      <section class="card">
        <div class="section-head">
          <h2>Recent Activity</h2>
          <a href="/issues">View issues →</a>
        </div>

        ${data.activity.slice(0, 5).map(item => `
          <div class="activity">
            <div class="activity-icon">
              ${item.type === "library" ? "📚" :
                item.type === "canteen" ? "🥡" : "⚑"}
            </div>

            <div>
              <strong>${safeText(item.title)}</strong>
              <p>${safeText(item.detail)}</p>
            </div>
          </div>
        `).join("")}
      </section>

      <section class="card">
        <div class="section-head">
          <h2>Campus Notices</h2>
          <span class="badge">LATEST</span>
        </div>

        ${data.notices.map(notice => `
          <div class="notice">
            <small>${safeText(notice.tag)}</small>
            <h3>${safeText(notice.title)}</h3>
            <p>${safeText(notice.detail)}</p>
          </div>
        `).join("")}
      </section>
    </div>

    <div class="grid module-grid">
      <a href="/library" class="card module-card">
        <div class="stat-icon">📚</div>
        <h3>Library Booking</h3>
        <p>Check seat availability and reserve your study spot.</p>
        <span class="badge">OPEN MODULE →</span>
      </a>

      <a href="/canteen" class="card module-card">
        <div class="stat-icon">🥡</div>
        <h3>Canteen Ordering</h3>
        <p>Browse food items and place a demo order.</p>
        <span class="badge">OPEN MODULE →</span>
      </a>

      <a href="/assistant" class="card module-card">
        <div class="stat-icon">✦</div>
        <h3>Campus Assistant</h3>
        <p>Get guidance for common campus services.</p>
        <span class="badge">OPEN MODULE →</span>
      </a>
    </div>
  `;
}

// ===============================
// LIBRARY
// ===============================


async function library() {
  const data = await api("/api/library");

  const seats = data.seats || [];
  const available = seats.filter(
    seat => seat.status === "Available"
  ).length;
  const booked = seats.filter(
    seat => seat.status === "Booked"
  ).length;

  document.getElementById("content").innerHTML = `
    ${heading(
      "CAMPUS SERVICES / LIBRARY",
      "Library Seat Booking",
      "Choose, reserve or cancel your study seat."
    )}

    <div class="library-stats">
      <div class="card">
        <span>Available Seats</span>
        <h2 style="color:#16a34a">${available}</h2>
      </div>

      <div class="card">
        <span>Booked Seats</span>
        <h2 style="color:#dc2626">${booked}</h2>
      </div>

      <div class="card">
        <span>Total Seats</span>
        <h2>${seats.length}</h2>
      </div>
    </div>

    <div class="library-layout">
      <section class="card">
        <div class="section-head">
          <h2>Seat Availability</h2>
          <button class="btn" id="refreshSeats" type="button">
            Refresh
          </button>
        </div>

        <div class="seat-legend">
          <span><i class="dot available-dot"></i> Available</span>
          <span><i class="dot booked-dot"></i> Booked</span>
          <span><i class="dot selected-dot"></i> Selected</span>
        </div>

        ${["Quiet Zone", "Discussion Zone", "Digital Zone"]
          .map(zone => {
            const zoneSeats = seats.filter(
              seat => seat.zone === zone
            );

            return `
              <div class="zone-block">
                <h3>${zone}</h3>

                <div class="seat-grid">
                  ${zoneSeats.map(seat => `
                    <button
                      type="button"
                      class="seat ${
                        seat.status === "Booked" ? "booked" : "available"
                      }"
                      data-seat="${safeText(seat.id)}"
                    >
                      <strong>${safeText(seat.id)}</strong>
                      <small>${safeText(seat.status)}</small>
                    </button>
                  `).join("")}
                </div>
              </div>
            `;
          }).join("")}
      </section>

      <section class="card booking-panel">
        <div class="section-head">
          <h2>Seat Details</h2>
          <span class="badge">QUICK BOOK</span>
        </div>

        <div id="seatDetails" class="empty-selection">
          <p>Select any seat to see its details.</p>
        </div>

        <form id="bookForm" style="display:none">
          <label>Selected Seat</label>
          <input
            class="field"
            id="seatChoice"
            readonly
            required
          >

          <br><br>

          <label>Student Name</label>
          <input
            class="field"
            id="studentName"
            placeholder="Enter your name"
            required
          >

          <br><br>

          <button class="btn" style="width:100%">
            Confirm Reservation
          </button>
        </form>

        <div id="cancelArea"></div>
      </section>
    </div>
  `;

  let selectedSeat = null;

  document.getElementById("refreshSeats").addEventListener(
    "click",
    () => library()
  );

  document.querySelectorAll("[data-seat]").forEach(button => {
    button.addEventListener("click", () => {
      selectedSeat = seats.find(
        seat => seat.id === button.dataset.seat
      );

      document.querySelectorAll(".seat").forEach(seat => {
        seat.classList.remove("selected");
      });

      button.classList.add("selected");

      const details = document.getElementById("seatDetails");
      const bookForm = document.getElementById("bookForm");
      const cancelArea = document.getElementById("cancelArea");

      if (selectedSeat.status === "Available") {
        details.innerHTML = `
          <h3>${safeText(selectedSeat.id)}</h3>
          <p>Zone: ${safeText(selectedSeat.zone)}</p>
          <p>Status: <strong>Available</strong></p>
        `;

        bookForm.style.display = "block";
        cancelArea.innerHTML = "";

        document.getElementById("seatChoice").value =
          selectedSeat.id;

      } else {
        details.innerHTML = `
          <h3>${safeText(selectedSeat.id)}</h3>
          <p>Zone: ${safeText(selectedSeat.zone)}</p>
          <p>Status: <strong>Booked</strong></p>
          <p>Booked By: ${safeText(selectedSeat.bookedBy || "Student")}</p>
        `;

        bookForm.style.display = "none";

        cancelArea.innerHTML = `
          <button class="btn" id="cancelBooking"
            style="width:100%;margin-top:15px;background:#dc2626">
            Cancel Booking
          </button>
        `;

        document.getElementById("cancelBooking")
          .addEventListener("click", async () => {
            const confirmed = confirm(
              `Cancel booking for seat ${selectedSeat.id}?`
            );

            if (!confirmed) return;

            try {
              const result = await api("/api/library/cancel", {
                method: "POST",
                body: JSON.stringify({
                  seatId: selectedSeat.id
                })
              });

              toast(result.message);
              library();

            } catch (error) {
              toast(error.message);
            }
          });
      }
    });
  });

  document.getElementById("bookForm")
    .addEventListener("submit", async event => {
      event.preventDefault();

      if (!selectedSeat) {
        toast("Please select a seat first.");
        return;
      }

      try {
        const result = await api("/api/library/book", {
          method: "POST",
          body: JSON.stringify({
            seatId: selectedSeat.id,
            studentName: document.getElementById("studentName").value.trim()
          })
        });

        toast(result.message);
        library();

      } catch (error) {
        toast(error.message);
      }
    });
}

// ===============================
// CANTEEN
// ===============================

async function canteen() {
  const data = await api("/api/canteen");
  const cart = {};

  document.getElementById("content").innerHTML = `
    ${heading(
      "CAMPUS SERVICES / FOOD",
      "Campus Canteen",
      "Explore the menu and place your order."
    )}

    <div class="toolbar">
      <input
        class="field"
        id="menuSearch"
        placeholder="Search food..."
      >

      <select class="field" id="menuCategory">
        <option>All categories</option>
        ${[...new Set(data.menu.map(item => item.category))]
          .map(category => `<option>${category}</option>`).join("")}
      </select>
    </div>

    <div class="grid" style="grid-template-columns:minmax(0,1fr) 280px;align-items:start">
      <section>
        <div class="grid menu-grid" id="menuGrid"></div>
      </section>

      <aside class="card">
        <div class="section-head">
          <h2>Your Cart</h2>
          <span class="badge" id="cartCount">0 ITEMS</span>
        </div>

        <div id="cartItems">
          Your cart is empty.
        </div>

        <hr style="border:0;border-top:1px solid #e8edf3">

        <div style="display:flex;justify-content:space-between;margin:15px 0">
          <b>Total</b>
          <b id="cartTotal">₹0</b>
        </div>

        <form id="orderForm">
          <input
            class="field"
            id="customerName"
            placeholder="Demo name"
            required
          >

          <br><br>

          <button class="btn" style="width:100%">
            Place Order
          </button>
        </form>
      </aside>
    </div>

    <section class="card" style="margin-top:20px">
      <h2 style="font-size:15px">Recent Orders</h2>
      <div id="ordersTable"></div>
    </section>
  `;

  function renderMenu() {
    const search = document.getElementById("menuSearch")
      .value.toLowerCase();

    const category = document.getElementById("menuCategory").value;

    const filtered = data.menu.filter(item =>
      (category === "All categories" || item.category === category) &&
      item.name.toLowerCase().includes(search)
    );

    document.getElementById("menuGrid").innerHTML =
      filtered.map(item => `
        <article class="card food-card">
          <div class="food-art">${item.emoji}</div>

          <div class="food-info">
            <span class="badge">${item.category}</span>
            <h3>${safeText(item.name)}</h3>
            <p>${safeText(item.description)}</p>

            <div class="food-bottom">
              <span class="price">₹${item.price}</span>

              <button class="add-btn" data-add="${item.id}">
                + Add
              </button>
            </div>
          </div>
        </article>
      `).join("") || "<p>No food items found.</p>";

    document.querySelectorAll("[data-add]").forEach(button => {
      button.onclick = () => {
        const id = button.dataset.add;
        cart[id] = (cart[id] || 0) + 1;
        renderCart();
      };
    });
  }

  function renderCart() {
    const items = Object.entries(cart).map(([id, quantity]) => ({
      item: data.menu.find(menu => menu.id === id),
      quantity
    }));

    const count = items.reduce((sum, x) => sum + x.quantity, 0);

    const total = items.reduce(
      (sum, x) => sum + x.item.price * x.quantity,
      0
    );

    document.getElementById("cartCount").textContent =
      count + " ITEMS";

    document.getElementById("cartTotal").textContent =
      "₹" + total;

    document.getElementById("cartItems").innerHTML =
      items.length
        ? items.map(x => `
            <div class="cart-row">
              <span>${safeText(x.item.name)} × ${x.quantity}</span>
              <b>₹${x.item.price * x.quantity}</b>
            </div>
          `).join("")
        : "Your cart is empty.";
  }

  function renderOrders() {
    document.getElementById("ordersTable").innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>ORDER ID</th>
              <th>CUSTOMER</th>
              <th>TOTAL</th>
              <th>STATUS</th>
            </tr>
          </thead>

          <tbody>
            ${data.orders.slice(0, 5).map(order => `
              <tr>
                <td>${order.id}</td>
                <td>${safeText(order.customerName)}</td>
                <td>₹${order.total}</td>
                <td><span class="badge orange">${order.status}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  renderMenu();
  renderCart();
  renderOrders();

  document.getElementById("menuSearch").oninput = renderMenu;
  document.getElementById("menuCategory").onchange = renderMenu;

  document.getElementById("orderForm").onsubmit = async event => {
    event.preventDefault();

    const items = Object.entries(cart).map(([id, quantity]) => ({
      id,
      quantity
    }));

    if (!items.length) {
      return toast("Please add food items first.");
    }

    try {
      const result = await api("/api/canteen/orders", {
        method: "POST",
        body: JSON.stringify({
          items,
          customerName: document.getElementById("customerName").value
        })
      });

      toast("Order placed! Token: " + result.order.id);
      canteen();

    } catch (error) {
      toast(error.message);
    }
  };
}

// ===============================
// CAMPUS ISSUES
// ===============================

async function issues() {
  const data = await api("/api/issues");

  document.getElementById("content").innerHTML = `
    ${heading(
      "CAMPUS SERVICES / SUPPORT",
      "Campus Issue Reporting",
      "Report a problem and track its progress."
    )}

    <div class="grid two-col">
      <section class="card">
        <h2 style="font-size:15px">Submit New Issue</h2>

        <form id="issueForm" class="form-grid">
          <div class="full">
            <label>Issue Title</label>
            <input class="field" name="title" required
              placeholder="e.g. Projector not working">
          </div>

          <div>
            <label>Category</label>
            <select class="field" name="category" required>
              <option value="">Select category</option>
              <option>Classroom</option>
              <option>Facilities</option>
              <option>IT Support</option>
              <option>Cleanliness</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label>Reported By (Demo)</label>
            <input class="field" name="reporter"
              placeholder="Demo name" required>
          </div>

          <div class="full">
            <label>Description</label>
            <textarea class="field" name="description"
              rows="5" placeholder="Describe the issue..."
              required></textarea>
          </div>

          <div class="full">
            <button class="btn">Submit Issue</button>
          </div>
        </form>
      </section>

      <section class="card">
        <h2 style="font-size:15px">Request Process</h2>

        <div class="activity">
          <div class="activity-icon">01</div>
          <div>
            <strong>Submitted</strong>
            <p>Your request is recorded.</p>
          </div>
        </div>

        <div class="activity">
          <div class="activity-icon">02</div>
          <div>
            <strong>In Progress</strong>
            <p>The responsible team reviews it.</p>
          </div>
        </div>

        <div class="activity">
          <div class="activity-icon">03</div>
          <div>
            <strong>Resolved</strong>
            <p>The issue is marked complete.</p>
          </div>
        </div>

        <p style="font-size:10px;color:#748094">
          Demo requests are stored locally and are not
          sent to college administration.
        </p>
      </section>
    </div>

    <section class="card" style="margin-top:20px">
      <div class="section-head">
        <h2>Issue Tracker</h2>
        <span class="badge">${data.length} REQUESTS</span>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>TRACKING ID</th>
              <th>ISSUE</th>
              <th>CATEGORY</th>
              <th>REPORTED BY</th>
              <th>STATUS</th>
            </tr>
          </thead>

          <tbody>
            ${data.map(issue => `
              <tr>
                <td><b>${issue.id}</b></td>
                <td>
                  <b>${safeText(issue.title)}</b>
                  <div style="color:#929cac;margin-top:4px">
                    ${safeText(issue.description)}
                  </div>
                </td>
                <td>${safeText(issue.category)}</td>
                <td>${safeText(issue.reporter)}</td>
                <td><span class="badge">${issue.status}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;

  document.getElementById("issueForm").onsubmit = async event => {
    event.preventDefault();

    const form = new FormData(event.target);
    const payload = Object.fromEntries(form.entries());

    try {
      const result = await api("/api/issues", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      toast("Issue submitted: " + result.issue.id);
      issues();

    } catch (error) {
      toast(error.message);
    }
  };
}

// ===============================
// CAMPUS ASSISTANT
// ===============================

function assistant() {
  document.getElementById("content").innerHTML = `
    ${heading(
      "CAMPUS SERVICES / AI",
      "Campus Assistant",
      "A guided help desk for common campus tasks."
    )}

    <section class="card assistant-box">
      <div class="chat-head">
        ✦ &nbsp; CampusFlow Assistant
        <span class="badge" style="float:right">
          DEMO MODE
        </span>
      </div>

      <div class="chat-messages" id="messages">
        <div class="bubble">
          Hello! Welcome to CampusFlow.
          I can guide you through library booking,
          canteen ordering and campus issue reporting.
          What would you like help with?
        </div>
      </div>

      <div class="quick-prompts">
        <button data-prompt="How do I book a library seat?">
          Library booking
        </button>

        <button data-prompt="How does canteen ordering work?">
          Canteen ordering
        </button>

        <button data-prompt="How can I report a campus issue?">
          Report an issue
        </button>
      </div>

      <form class="chat-compose" id="chatForm">
        <input
          class="field"
          id="chatInput"
          placeholder="Ask about campus services..."
          required
        >

        <button class="btn">Send ↗</button>
      </form>
    </section>

    <p style="max-width:850px;margin:12px auto;font-size:10px;color:#748094">
      This version uses a local demo response engine.
      A real Gemini integration needs organizer-approved
      supervised access.
    </p>
  `;

  const messages = document.getElementById("messages");

  async function sendMessage(message) {
    if (!message.trim()) return;

    messages.insertAdjacentHTML(
      "beforeend",
      `<div class="bubble user">${safeText(message)}</div>`
    );

    document.getElementById("chatInput").value = "";

    try {
      const result = await api("/api/assistant", {
        method: "POST",
        body: JSON.stringify({ message })
      });

      messages.insertAdjacentHTML(
        "beforeend",
        `<div class="bubble">${safeText(result.reply)}</div>`
      );

    } catch (error) {
      messages.insertAdjacentHTML(
        "beforeend",
        `<div class="bubble">Sorry, please try again.</div>`
      );
    }

    messages.scrollTop = messages.scrollHeight;
  }

  document.getElementById("chatForm").onsubmit = event => {
    event.preventDefault();

    sendMessage(
      document.getElementById("chatInput").value
    );
  };

  document.querySelectorAll("[data-prompt]").forEach(button => {
    button.onclick = () => {
      sendMessage(button.dataset.prompt);
    };
  });
}

// ===============================
// INITIALIZE APPLICATION
// ===============================

createLayout();

const pages = {
  dashboard,
  library,
  canteen,
  issues,
  assistant
};

(pages[page] || dashboard)().catch(error => {
  document.getElementById("content").innerHTML = `
    <section class="card">
      <h2>Unable to load this page</h2>
      <p>${safeText(error.message)}</p>
    </section>
  `;
});