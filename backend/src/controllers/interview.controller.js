const pdfParse = require("pdf-parse");
const {
  generateInterviewReport,
  generateResumePdf,
} = require("../services/ai.service");
const interviewReportModel = require("../models/interview.model.js");

function pickFirstDefined(source, keys) {
  return keys.reduce(
    (value, key) => (value !== undefined ? value : source?.[key]),
    undefined,
  );
}

function unwrapAiReport(aiReport) {
  if (!aiReport || typeof aiReport !== "object") {
    return {};
  }

  return (
    aiReport.interviewReport ||
    aiReport.report ||
    aiReport.interview_report ||
    aiReport
  );
}

function getReportTitle(aiReport, jobDescription) {
  const aiTitle = pickFirstDefined(aiReport, [
    "title",
    "jobTitle",
    "job_title",
    "role",
    "position",
  ]);

  if (typeof aiTitle === "string" && aiTitle.trim()) {
    return aiTitle.trim();
  }

  const titleFromJobDescription = jobDescription
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);

  if (titleFromJobDescription) {
    return titleFromJobDescription.slice(0, 120);
  }

  return "Untitled Position";
}

function normalizeQuestions(questions) {
  if (!Array.isArray(questions)) {
    return [];
  }

  return questions
    .filter((item) => item?.question && item?.intention && item?.answer)
    .map((item) => ({
      question: String(item.question),
      intention: String(item.intention),
      answer: String(item.answer),
    }));
}

function normalizeSkillGaps(skillGaps) {
  if (!Array.isArray(skillGaps)) {
    return [];
  }

  return skillGaps
    .filter((item) => item?.skill)
    .map((item) => ({
      skill: String(item.skill),
      severity: ["low", "medium", "high"].includes(item.severity)
        ? item.severity
        : "medium",
    }));
}

function normalizePreparationPlan(preparationPlan) {
  if (!Array.isArray(preparationPlan)) {
    return [];
  }

  return preparationPlan
    .filter((item) => item?.focus && Array.isArray(item?.tasks))
    .map((item, index) => ({
      day: Number(item.day) || index + 1,
      focus: String(item.focus),
      tasks: item.tasks.map((task) => String(task)).filter(Boolean),
    }));
}

function normalizeInterviewReport(aiReport, jobDescription) {
  const report = unwrapAiReport(aiReport);
  const matchScore = Number(
    pickFirstDefined(report, [
      "matchScore",
      "match_score",
      "score",
      "jobMatchScore",
      "job_match_score",
    ]),
  );

  return {
    title: getReportTitle(report, jobDescription),
    matchScore: Number.isFinite(matchScore)
      ? Math.max(0, Math.min(100, matchScore))
      : 0,
    technicalQuestions: normalizeQuestions(
      pickFirstDefined(report, [
        "technicalQuestions",
        "technical_questions",
        "technicalInterviewQuestions",
        "technical_interview_questions",
      ]),
    ),
    behavioralQuestions: normalizeQuestions(
      pickFirstDefined(report, [
        "behavioralQuestions",
        "behavioral_questions",
        "behaviouralQuestions",
        "behavioural_questions",
      ]),
    ),
    skillGaps: normalizeSkillGaps(
      pickFirstDefined(report, ["skillGaps", "skill_gaps", "gaps"]),
    ),
    preparationPlan: normalizePreparationPlan(
      pickFirstDefined(report, [
        "preparationPlan",
        "preparation_plan",
        "roadmap",
        "roadMap",
        "studyPlan",
        "study_plan",
      ]),
    ),
  };
}

function hasGeneratedReportContent(report) {
  return (
    report.matchScore > 0 ||
    report.technicalQuestions.length > 0 ||
    report.behavioralQuestions.length > 0 ||
    report.skillGaps.length > 0 ||
    report.preparationPlan.length > 0
  );
}

/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
async function generateInterViewReportController(req, res) {
  try {
    const resumeContent = req.file
      ? await new pdfParse.PDFParse(Uint8Array.from(req.file.buffer)).getText()
      : { text: "" };
    const { selfDescription = "", jobDescription = "" } = req.body;
    const resumeText = resumeContent.text ?? "";

    if (!jobDescription.trim()) {
      return res.status(400).json({
        message: "Job description is required.",
      });
    }

    if (!resumeText.trim() && !selfDescription.trim()) {
      return res.status(400).json({
        message: "Please provide either a resume or self description.",
      });
    }

    const interViewReportByAi = await generateInterviewReport({
      resume: resumeText,
      selfDescription,
      jobDescription,
    });
    const normalizedAiReport = normalizeInterviewReport(
      interViewReportByAi,
      jobDescription,
    );

    if (!hasGeneratedReportContent(normalizedAiReport)) {
      return res.status(502).json({
        message: "AI did not return a usable interview report. Please try again.",
      });
    }

    const interviewReport = await interviewReportModel.create({
      user: req.user.id,
      resume: resumeText,
      selfDescription,
      jobDescription,
      ...normalizedAiReport,
    });

    return res.status(201).json({
      message: "Interview report generated successfully.",
      interviewReport,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to generate interview report.",
      error: error.message,
    });
  }
}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {
  const { interviewId } = req.params;

  const interviewReport = await interviewReportModel.findOne({
    _id: interviewId,
    user: req.user.id,
  });

  if (!interviewReport) {
    return res.status(404).json({
      message: "Interview report not found.",
    });
  }

  res.status(200).json({
    message: "Interview report fetched successfully.",
    interviewReport,
  });
}

/**
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
  const interviewReports = await interviewReportModel
    .find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .select(
      "-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan",
    );

  res.status(200).json({
    message: "Interview reports fetched successfully.",
    interviewReports,
  });
}

/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
  try {
    const { interviewReportId } = req.params;

    const interviewReport = await interviewReportModel.findOne({
      _id: interviewReportId,
      user: req.user.id,
    });

    if (!interviewReport) {
      return res.status(404).json({
        message: "Interview report not found.",
      });
    }

    const { resume, jobDescription, selfDescription } = interviewReport;

    const pdfBuffer = await generateResumePdf({
      resume,
      jobDescription,
      selfDescription,
    });

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`,
    });

    return res.send(pdfBuffer);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to generate resume PDF.",
      error: error.message,
    });
  }
}

module.exports = {
  generateInterViewReportController,
  getInterviewReportByIdController,
  getAllInterviewReportsController,
  generateResumePdfController,
};
