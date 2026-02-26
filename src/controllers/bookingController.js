const pool = require("../config/db");

async function getStatusIdByName(statusName) {
  const [rows] = await pool.query("SELECT id FROM booking_status WHERE status_name = ?", [statusName]);
  return rows.length ? rows[0].id : null;
}

exports.getAllBookings = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.id, b.user_id, b.service_id, s.name AS service_name,
              bs.status_name, b.booking_datetime, b.notes, b.created_at, b.updated_at
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN booking_status bs ON b.status_id = bs.id
       ORDER BY b.id DESC`
    );

    res.status(200).json({ status: "success", message: "Bookings retrieved", data: rows });
  } catch (err) {
    next(err);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ status: "error", message: "Invalid booking id", data: null });

    const [rows] = await pool.query(
      `SELECT b.id, b.user_id, b.service_id, s.name AS service_name,
              bs.status_name, b.booking_datetime, b.notes, b.created_at, b.updated_at
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN booking_status bs ON b.status_id = bs.id
       WHERE b.id = ?`,
      [id]
    );

    if (rows.length === 0) return res.status(404).json({ status: "error", message: "Booking not found", data: null });

    res.status(200).json({ status: "success", message: "Booking retrieved", data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.createBooking = async (req, res, next) => {
  try {
    const userId = 1; // required assumption

    const { service_id, booking_datetime, notes } = req.body;

    const serviceId = Number(service_id);
    if (!serviceId) return res.status(400).json({ status: "error", message: "Valid service_id required", data: null });
    if (!booking_datetime) return res.status(400).json({ status: "error", message: "booking_datetime required", data: null });

    const [svc] = await pool.query("SELECT id FROM services WHERE id = ?", [serviceId]);
    if (svc.length === 0) return res.status(404).json({ status: "error", message: "Service not found", data: null });

    const scheduledId = await getStatusIdByName("Scheduled");
    if (!scheduledId) return res.status(500).json({ status: "error", message: "Status table not seeded", data: null });

    const [result] = await pool.query(
      `INSERT INTO bookings (user_id, service_id, status_id, booking_datetime, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, serviceId, scheduledId, booking_datetime, notes ?? null]
    );

    res.status(201).json({
      status: "success",
      message: "Booking created",
      data: {
        id: result.insertId,
        user_id: userId,
        service_id: serviceId,
        status_name: "Scheduled",
        booking_datetime,
        notes: notes ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.updateBookingStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ status: "error", message: "Invalid booking id", data: null });

    const { status_name } = req.body;
    if (!status_name) return res.status(400).json({ status: "error", message: "status_name required", data: null });

    const statusId = await getStatusIdByName(status_name);
    if (!statusId) return res.status(400).json({ status: "error", message: "Invalid status_name", data: null });

    const [result] = await pool.query("UPDATE bookings SET status_id = ? WHERE id = ?", [statusId, id]);
    if (result.affectedRows === 0) return res.status(404).json({ status: "error", message: "Booking not found", data: null });

    res.status(200).json({ status: "success", message: "Booking status updated", data: { id, status_name } });
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ status: "error", message: "Invalid booking id", data: null });

    const cancelledId = await getStatusIdByName("Cancelled");
    if (!cancelledId) return res.status(500).json({ status: "error", message: "Status table not seeded", data: null });

    const [result] = await pool.query("UPDATE bookings SET status_id = ? WHERE id = ?", [cancelledId, id]);
    if (result.affectedRows === 0) return res.status(404).json({ status: "error", message: "Booking not found", data: null });

    res.status(200).json({ status: "success", message: "Booking cancelled", data: { id } });
  } catch (err) {
    next(err);
  }
};