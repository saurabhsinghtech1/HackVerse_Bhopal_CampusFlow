require("dotenv").config();
const express = require("express");
const path = require("path");
const fs = require("fs");
const assistantRouter = require("./routes/assistant");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, "data", "database.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// Dashboard overview
app.get("/api/overview", (req, res) => {
  const db = readDB();

  res.json({
    stats: {
      librarySeats: db.library.seats.filter(
        seat => seat.status === "Available"
      ).length,
      totalSeats: db.library.seats.length,
      activeOrders: db.canteen.orders.filter(
        order => order.status !== "Completed"
      ).length,
      openIssues: db.issues.filter(
        issue => issue.status !== "Resolved"
      ).length
    },
    activity: db.activity,
    notices: db.notices
  });
});

// Library
app.get("/api/library", (req, res) => {
  res.json(readDB().library);
});

app.post("/api/library/book", (req, res) => {
  const { seatId, studentName } = req.body;

  if (!seatId || !studentName?.trim()) {
    return res.status(400).json({
      error: "Seat and name are required."
    });
  }

  const db = readDB();
  const seat = db.library.seats.find(s => s.id === seatId);

  if (!seat) {
    return res.status(404).json({ error: "Seat not found." });
  }

  if (seat.status !== "Available") {
    return res.status(409).json({
      error: "This seat is already booked."
    });
  }

  seat.status = "Booked";
  seat.bookedBy = studentName.trim();
  seat.bookingTime = new Date().toISOString();

  db.activity.unshift({
    title: `Seat ${seatId} booked`,
    detail: `${studentName.trim()} reserved a library seat`,
    time: "Just now",
    type: "library"
  });

  writeDB(db);

  res.json({
    message: `Seat ${seatId} booked successfully.`,
    seat
  });
});

// Cancel Library Booking
app.post("/api/library/cancel", (req, res) => {
  const { seatId } = req.body;

  if (!seatId) {
    return res.status(400).json({
      error: "Seat ID is required."
    });
  }

  const db = readDB();

  const seat = db.library.seats.find(
    s => s.id === seatId
  );

  if (!seat) {
    return res.status(404).json({
      error: "Seat not found."
    });
  }

  if (seat.status !== "Booked") {
    return res.status(409).json({
      error: "This seat is not booked."
    });
  }

  const previousStudent = seat.bookedBy;

  seat.status = "Available";
  seat.bookedBy = "";
  delete seat.bookingTime;

  db.activity.unshift({
    title: `Seat ${seatId} booking cancelled`,
    detail: `${previousStudent} cancelled the reservation`,
    time: "Just now",
    type: "library"
  });

  writeDB(db);

  res.json({
    message: `Seat ${seatId} booking cancelled successfully.`,
    seat
  });
});


// Canteen
app.get("/api/canteen", (req, res) => {
  res.json(readDB().canteen);
});

app.post("/api/canteen/orders", (req, res) => {
  const { items, customerName } = req.body;

  if (
    !Array.isArray(items) ||
    !items.length ||
    !customerName?.trim()
  ) {
    return res.status(400).json({
      error: "Add items and enter your name."
    });
  }

  const db = readDB();

  const normalized = items.map(item => {
    const menuItem = db.canteen.menu.find(
      menu => menu.id === item.id
    );

    if (!menuItem) {
      return null;
    }

    return {
      id: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      quantity: Math.max(1, Number(item.quantity) || 1)
    };
  });

  if (normalized.includes(null)) {
    return res.status(400).json({
      error: "A selected menu item is unavailable."
    });
  }

  const total = normalized.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const order = {
    id: `CF${String(Date.now()).slice(-6)}`,
    customerName: customerName.trim(),
    items: normalized,
    total,
    status: "Preparing",
    createdAt: new Date().toISOString()
  };

  db.canteen.orders.unshift(order);

  db.activity.unshift({
    title: `Order ${order.id} placed`,
    detail: `${customerName.trim()} · ₹${total}`,
    time: "Just now",
    type: "canteen"
  });

  writeDB(db);

  res.status(201).json({
    message: "Order placed successfully.",
    order
  });
});

// Campus issues
app.get("/api/issues", (req, res) => {
  res.json(readDB().issues);
});

app.post("/api/issues", (req, res) => {
  const { title, category, description, reporter } = req.body;

  if (
    ![title, category, description, reporter].every(
      value => typeof value === "string" && value.trim()
    )
  ) {
    return res.status(400).json({
      error: "Please complete all fields."
    });
  }

  const db = readDB();

  const issue = {
    id: `ISS-${String(Date.now()).slice(-5)}`,
    title: title.trim(),
    category,
    description: description.trim(),
    reporter: reporter.trim(),
    status: "Submitted",
    createdAt: new Date().toISOString()
  };

  db.issues.unshift(issue);

  db.activity.unshift({
    title: "New campus issue reported",
    detail: `${issue.title} · ${issue.category}`,
    time: "Just now",
    type: "issue"
  });

  writeDB(db);

  res.status(201).json({
    message: "Issue submitted successfully.",
    issue
  });
});

// Assistant API
app.use("/api/assistant", assistantRouter);

// Pages
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/:page", (req, res, next) => {
  const allowed = [
    "library",
    "canteen",
    "issues",
    "assistant"
  ];

  if (!allowed.includes(req.params.page)) {
    return next();
  }

  res.sendFile(
    path.join(__dirname, "public", `${req.params.page}.html`)
  );
});

app.listen(PORT, () => {
  console.log(`CampusFlow running at http://localhost:${PORT}`);
});