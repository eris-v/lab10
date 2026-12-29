const mongoose = require("mongoose");
const Course = require("../models/courseModel");

function checkDbReady(res) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({ error: "Database connection is not ready. Check MONGO_URI." });
    return false;
  }
  return true;
}

function normalizeBody(body = {}) {
  const payload = {};
  if (body.title !== undefined) payload.title = body.title;
  if (body.description !== undefined) payload.description = body.description;
  if (body.instructorName !== undefined) payload.instructorName = body.instructorName;
  else if (body.instructor !== undefined) payload.instructorName = body.instructor;
  if (body.price !== undefined) payload.price = body.price;
  if (body.category !== undefined) payload.category = body.category;
  if (body.enrolledStudents !== undefined) payload.enrolledStudents = body.enrolledStudents;
  return payload;
}

async function listCourses(req, res) {
  if (!checkDbReady(res)) return;
  try {
    const query = {};
    if (req.query.category) {
      query.category = req.query.category;
    }
    if (req.query.search) {
      const regex = new RegExp(req.query.search.trim(), "i");
      query.$or = [{ title: regex }, { description: regex }, { instructorName: regex }];
    }

    const items = await Course.find(query).sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (err) {
    res.status(500).json({ error: "Unable to load courses", details: err.message });
  }
}

async function getCourseById(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "Invalid course ID" });
  }
  if (!checkDbReady(res)) return;

  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.status(200).json(course);
  } catch (err) {
    res.status(500).json({ error: "Unable to load course", details: err.message });
  }
}

async function createCourse(req, res) {
  if (!checkDbReady(res)) return;
  try {
    const created = await Course.create(normalizeBody(req.body));
    res.status(201).json(created);
  } catch (err) {
    if (err.name === "ValidationError") {
      const message = Object.values(err.errors)
        .map((e) => e.message)
        .join(", ");
      return res.status(400).json({ error: message });
    }
    res.status(500).json({ error: "Unable to create course", details: err.message });
  }
}

async function updateCourse(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "Invalid course ID" });
  }
  if (!checkDbReady(res)) return;

  try {
    const updates = normalizeBody(req.body);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No fields provided to update" });
    }

    const updated = await Course.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.status(200).json({ message: "Course updated", course: updated });
  } catch (err) {
    if (err.name === "ValidationError") {
      const message = Object.values(err.errors)
        .map((e) => e.message)
        .join(", ");
      return res.status(400).json({ error: message });
    }
    res.status(500).json({ error: "Unable to update course", details: err.message });
  }
}

async function enrollInCourse(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "Invalid course ID" });
  }
  if (!checkDbReady(res)) return;

  try {
    const updated = await Course.findByIdAndUpdate(
      req.params.id,
      { $inc: { enrolledStudents: 1 } },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.status(200).json({ message: "Enrolled successfully", course: updated });
  } catch (err) {
    res.status(500).json({ error: "Unable to enroll student", details: err.message });
  }
}

async function deleteCourse(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "Invalid course ID" });
  }
  if (!checkDbReady(res)) return;

  try {
    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.status(200).json({ message: "Course removed", course: deleted });
  } catch (err) {
    res.status(500).json({ error: "Unable to delete course", details: err.message });
  }
}

module.exports = {
  listCourses,
  getCourseById,
  createCourse,
  updateCourse,
  enrollInCourse,
  deleteCourse,
};
