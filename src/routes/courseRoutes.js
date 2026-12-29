const express = require("express");
const {
  listCourses,
  getCourseById,
  createCourse,
  updateCourse,
  enrollInCourse,
  deleteCourse,
} = require("../controllers/courseController");

const router = express.Router();

router.get("/", listCourses);
router.get("/:id", getCourseById);
router.post("/", createCourse);
router.put("/:id", updateCourse);
router.patch("/:id/enroll", enrollInCourse);
router.delete("/:id", deleteCourse);

module.exports = router;
