const pool = require("../config/db");

exports.getAllServices = async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM services ORDER BY id DESC");
    res.status(200).json({ status: "success", message: "Services retrieved", data: rows });
  } catch (err) {
    next(err);
  }
};

exports.getServiceById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ status: "error", message: "Invalid service id", data: null });

    const [rows] = await pool.query("SELECT * FROM services WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ status: "error", message: "Service not found", data: null });

    res.status(200).json({ status: "success", message: "Service retrieved", data: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.createService = async (req, res, next) => {
  try {
    const { name, description, price, estimated_duration_mins, is_available } = req.body;

    if (!name || !description) {
      return res.status(400).json({ status: "error", message: "Name and description are required", data: null });
    }

    const p = Number(price);
    const d = Number(estimated_duration_mins);
    if (!p || p <= 0) return res.status(400).json({ status: "error", message: "Valid price required", data: null });
    if (!d || d <= 0) return res.status(400).json({ status: "error", message: "Valid duration required", data: null });

    const available = is_available === undefined ? 1 : (is_available ? 1 : 0);

    const [result] = await pool.query(
      `INSERT INTO services (name, description, price, estimated_duration_mins, is_available)
       VALUES (?, ?, ?, ?, ?)`,
      [name.trim(), description.trim(), p, d, available]
    );

    res.status(201).json({
      status: "success",
      message: "Service created",
      data: {
        id: result.insertId,
        name: name.trim(),
        description: description.trim(),
        price: p,
        estimated_duration_mins: d,
        is_available: available,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.updateService = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ status: "error", message: "Invalid service id", data: null });

    const [existing] = await pool.query("SELECT * FROM services WHERE id = ?", [id]);
    if (existing.length === 0) return res.status(404).json({ status: "error", message: "Service not found", data: null });

    const { name, description, price, estimated_duration_mins, is_available } = req.body;

    const updated = {
      name: name ?? existing[0].name,
      description: description ?? existing[0].description,
      price: price ?? existing[0].price,
      estimated_duration_mins: estimated_duration_mins ?? existing[0].estimated_duration_mins,
      is_available: is_available === undefined ? existing[0].is_available : (is_available ? 1 : 0),
    };

    await pool.query(
      `UPDATE services
       SET name=?, description=?, price=?, estimated_duration_mins=?, is_available=?
       WHERE id=?`,
      [updated.name, updated.description, updated.price, updated.estimated_duration_mins, updated.is_available, id]
    );

    res.status(200).json({ status: "success", message: "Service updated", data: { id, ...updated } });
  } catch (err) {
    next(err);
  }
};

exports.deleteService = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ status: "error", message: "Invalid service id", data: null });

    const [result] = await pool.query("DELETE FROM services WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ status: "error", message: "Service not found", data: null });

    res.status(200).json({ status: "success", message: "Service deleted", data: { id } });
  } catch (err) {
    next(err);
  }
};