import express from "express";

const app = express();
const PORT = 3000;

app.use(express.json());

let events = [
  {
    id: 1,
    name: "Web Dev Bootcamp",
    club: "Coding Club",
    category: "Technical",
    fee: 200,
    seatsLeft: 30,
  },
  {
    id: 2,
    name: "Photography Walk",
    club: "Photo Club",
    category: "Cultural",
    fee: 100,
    seatsLeft: 15,
  },
  {
    id: 3,
    name: "24-Hour Hackathon",
    club: "Coding Club",
    category: "Technical",
    fee: 300,
    seatsLeft: 12,
  },
];


app.get("/", (req, res) => {
  res.status(200).send("<h1>Welcome to the College Cultural & Tech Fest</h1>");
});

app.get("/rules", (req, res) => {
  res.status(200).send(`
    <h1>Event Rules</h1>
    <ul>
      <li>Carry your valid college ID card to all sessions.</li>
      <li>Arrive at least 15 minutes before the scheduled start time.</li>
      <li>Registration fees are non-refundable once seats are confirmed.</li>
    </ul>
  `);
});


app.get("/events", (req, res) => {
  res.status(200).json(events);
});

app.get("/events/:id", (req, res) => {
  const id = Number(req.params.id);
  const event = events.find((item) => item.id === id);

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }
  return res.status(200).json(event);
});


app.post("/events", (req, res) => {
  const { id, name, club, category, fee, seatsLeft } = req.body ?? {};

  if (
    id === undefined ||
    !name ||
    !club ||
    !category ||
    fee === undefined ||
    seatsLeft === undefined
  ) {
    return res.status(400).json({ message: "All event fields are required" });
  }

  if (typeof fee !== "number" || Number.isNaN(fee) || fee <= 0) {
    return res.status(400).json({ message: "Fee must be a positive number" });
  }

  if (events.some((item) => item.id === id)) {
    return res.status(409).json({ message: "Event with this id already exists" });
  }

  const newEvent = { id, name, club, category, fee, seatsLeft };
  events.push(newEvent);

  return res.status(201).json({
    message: "Event added successfully",
    event: newEvent,
  });
});

app.put("/events/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = events.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Event not found" });
  }

  const { name, club, category, fee, seatsLeft } = req.body ?? {};
  events[index] = {
    ...events[index],
    ...(name !== undefined && { name }),
    ...(club !== undefined && { club }),
    ...(category !== undefined && { category }),
    ...(fee !== undefined && { fee }),
    ...(seatsLeft !== undefined && { seatsLeft }),
    id, 
  };

  return res.status(200).json({
    message: "Event updated successfully",
    event: events[index],
  });
});

app.delete("/events/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = events.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Event not found" });
  }

  const [deletedEvent] = events.splice(index, 1);
  return res.status(200).json({
    message: "Event deleted successfully",
    event: deletedEvent,
  });
});

app.post("/events/:id/register", (req, res) => {
  const id = Number(req.params.id);
  const event = events.find((item) => item.id === id);

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  if (event.seatsLeft <= 0) {
    return res.status(400).json({ message: "No seats left for this event" });
  }

  event.seatsLeft -= 1;
  return res.status(200).json({
    message: "Student registered successfully",
    event,
  });
});


app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }
  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});