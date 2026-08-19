import { Intern } from "../models/internModel.js";
import sequelize from "../config/db.js";

const getAllInterns = async (req, res) => {
  try {
    const interns = await Intern.findAll();
    res.status(200).json(interns);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getInternById = async (req, res) => {
  try {
    const intern = await Intern.findByPk(req.params.id);
    if (!intern) return res.status(404).json({ message: "Intern not found" });
    res.status(200).json(intern);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createIntern = async (req, res) => {
  const {
    category,
    stipend,
    start_date,
    end_date,
    status,
    internshipId,
    studentId,
  } = req.body;

  if (
    !category ||
    !start_date ||
    !end_date ||
    !status ||
    !internshipId ||
    !studentId
  ) {
    return res.status(400).json({
      message:
        "category, start_date, end_date, status, internshipId and studentId are required",
    });
  }

  try {
    const existingIntern = await Intern.findOne({
      where: {
        internshipId,
        studentId,
      },
    });

    if (existingIntern) {
      return res.status(409).json({
        message: "Student already applied for this internship",
      });
    }

    const newIntern = await Intern.create({
      category,
      stipend: stipend ?? null,
      start_date,
      end_date,
      status,
      internshipId,
      studentId,
    });
    res.status(201).json(newIntern);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateIntern = async (req, res) => {
  try {
    const [updatedCount] = await Intern.update(req.body, {
      where: { id: req.params.id },
    });

    if (updatedCount === 0) {
      return res.status(404).json({ message: "Intern not found" });
    }

    const intern = await Intern.findByPk(req.params.id);
    res.status(200).json(intern);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteIntern = async (req, res) => {
  try {
    const deletedCount = await Intern.destroy({ where: { id: req.params.id } });
    if (deletedCount === 0) {
      return res.status(404).json({ message: "Intern not found" });
    }
    res.status(200).json({ message: "Intern deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteInternByStudentAndInternship = async (req, res) => {
  const { studentId, internshipId } = req.params;

  try {
    const numStudentId = parseInt(studentId);
    const numInternshipId = parseInt(internshipId);

    console.log(
      `Deleting intern: studentId=${numStudentId}, internshipId=${numInternshipId}`,
    );

    // Use raw SQL DELETE for reliable deletion
    const result = await sequelize.query(
      `DELETE FROM interns WHERE studentId = :studentId AND internshipId = :internshipId`,
      {
        replacements: {
          studentId: numStudentId,
          internshipId: numInternshipId,
        },
        type: sequelize.QueryTypes.DELETE,
      },
    );

    console.log("Delete result:", result);

    res.status(200).json({
      message: "Intern application cancelled successfully",
    });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ message: error.message });
  }
};

export {
  getAllInterns,
  getInternById,
  createIntern,
  updateIntern,
  deleteIntern,
  deleteInternByStudentAndInternship,
};
