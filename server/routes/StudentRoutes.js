const express = require("express");
const router = express.Router();

const Student = require("../models/Student");

// Validate student input
const validateStudent = (req, res, next) => {
    const { name, email, course } = req.body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
        return res.status(400).json({ message: "Name is required and must be at least 2 characters" });
    }

    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({ message: "Please provide a valid email address" });
    }

    if (!course || typeof course !== "string" || course.trim().length < 2) {
        return res.status(400).json({ message: "Course is required and must be at least 2 characters" });
    }

    // Trim and normalize fields before passing to handler
    req.body.name = req.body.name.trim();
    req.body.email = req.body.email.trim().toLowerCase();
    req.body.course = req.body.course.trim();

    next();
};

// CREATE Student
router.post("/", validateStudent, async (req, res) => {
  try {
    const student = new Student(req.body);
    const savedStudent = await student.save();

    res.status(201).json(savedStudent);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET All Students (with optional ?search= query for name/email)
router.get("/", async (req, res) => {
  try {
    const search = req.query.search;
    let query = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [
        { name: regex },
        { email: regex }
      ];
    }

    const students = await Student.find(query);
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE Student
router.put("/:id", validateStudent, async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE Student
router.delete("/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;