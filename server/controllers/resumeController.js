
import imagekit from "../configs/imageKit.js";
import Resume from "../models/Resume.js";
import fs from "fs";

/* ----------------------------------
   Create a New Resume
   POST: /api/resumes/create
---------------------------------- */

export const createResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { title } = req.body;

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required"
            });
        }

        const newResume = await Resume.create({
            userId,
            title
        });

        return res.status(201).json({
            success: true,
            message: "Resume created successfully",
            resume: newResume
        });

    } catch (error) {
        console.error("Create resume error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create resume"
        });
    }
};


/* ----------------------------------
   Delete a Resume
   DELETE: /api/resumes/delete/:resumeId
---------------------------------- */

export const deleteResume = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId } = req.params;

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required"
            });
        }

        if (!resumeId) {
            return res.status(400).json({
                message: "Resume ID is required"
            });
        }

        const resume = await Resume.findOneAndDelete({
            userId,
            _id: resumeId
        });

        if (!resume) {
            return res.status(404).json({
                message: "Resume not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Resume deleted successfully"
        });

    } catch (error) {
        console.error("Delete resume error:", error);

        return res.status(500).json({
            message: "Unable to delete resume"
        });
    }
};


/* ----------------------------------
   Get Resume by ID
   GET: /api/resumes/get/:resumeId
---------------------------------- */

export const getResumeById = async (req, res) => {
    try {
        const userId = req.userId;
        const { resumeId } = req.params;

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required"
            });
        }

        if (!resumeId) {
            return res.status(400).json({
                message: "Resume ID is required"
            });
        }

        const resume = await Resume.findOne({
            userId,
            _id: resumeId
        });

        if (!resume) {
            return res.status(404).json({
                message: "Resume not found"
            });
        }

        const resumeData = resume.toObject();

        delete resumeData.__v;
        delete resumeData.createdAt;
        delete resumeData.updatedAt;

        return res.status(200).json({
            success: true,
            resume: resumeData
        });

    } catch (error) {
        console.error("Get resume error:", error);

        return res.status(500).json({
            message: "Unable to retrieve resume"
        });
    }
};


/* ----------------------------------
   Get Public Resume by ID
   GET: /api/resumes/public/:resumeId
---------------------------------- */

export const getPublicResumeById = async (req, res) => {
    try {
        const { resumeId } = req.params;

        if (!resumeId) {
            return res.status(400).json({
                message: "Resume ID is required"
            });
        }

        const resume = await Resume.findOne({
            public: true,
            _id: resumeId
        });

        if (!resume) {
            return res.status(404).json({
                message: "Resume not found"
            });
        }

        return res.status(200).json({
            success: true,
            resume
        });

    } catch (error) {
        console.error("Get public resume error:", error);

        return res.status(500).json({
            message: "Unable to retrieve public resume"
        });
    }
};


/* ----------------------------------
   Update Resume
   PUT: /api/resumes/update
---------------------------------- */

export const updateResume = async (req, res) => {

    let uploadedFilePath = req.file?.path;

    try {
        const userId = req.userId;

        const {
            resumeId,
            resumeData,
            removeBackground
        } = req.body;

        const image = req.file;

        // Authentication validation
        if (!userId) {
            return res.status(401).json({
                message: "User authentication required"
            });
        }

        // Resume ID validation
        if (!resumeId) {
            return res.status(400).json({
                message: "Resume ID is required"
            });
        }

        // Parse resume data
        let resumeDataCopy;

        if (typeof resumeData === "string") {
            try {
                resumeDataCopy = JSON.parse(resumeData);
            } catch {
                return res.status(400).json({
                    message: "Invalid resumeData JSON"
                });
            }
        } else if (
            resumeData &&
            typeof resumeData === "object" &&
            !Array.isArray(resumeData)
        ) {
            resumeDataCopy = { ...resumeData };
        } else {
            return res.status(400).json({
                message: "Valid resumeData is required"
            });
        }

        // Check resume ownership
        const existingResume = await Resume.findOne({
            userId,
            _id: resumeId
        });

        if (!existingResume) {
            return res.status(404).json({
                message: "Resume not found"
            });
        }

        // Allowed fields
        const allowedFields = [
            "title",
            "public",
            "template",
            "accent_color",
            "professional_summary",
            "skills",
            "personal_info",
            "experience",
            "project",
            "education",
            "certifications",
            "languages",
            "customSections",
            "sectionOrder"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (
                Object.prototype.hasOwnProperty.call(
                    resumeDataCopy,
                    field
                )
            ) {
                updateData[field] = resumeDataCopy[field];
            }
        });


        // Validate skills
        if (
            updateData.skills !== undefined &&
            !Array.isArray(updateData.skills)
        ) {
            return res.status(400).json({
                message: "Skills must be an array"
            });
        }

        // Validate category-based skills
        if (Array.isArray(updateData.skills)) {

            const invalidSkill = updateData.skills.some((skill) => {

                // Support old string-based skills
                if (typeof skill === "string") {
                    return false;
                }

                // Support new category-based skills
                return (
                    !skill ||
                    typeof skill !== "object" ||
                    Array.isArray(skill) ||
                    typeof skill.category !== "string" ||
                    !Array.isArray(skill.items)
                );
            });

            if (invalidSkill) {
                return res.status(400).json({
                    message: "Each skill must be a string or contain a category and items array"
                });
            }
        }


        // Validate personal information
        if (
            updateData.personal_info !== undefined &&
            (
                !updateData.personal_info ||
                typeof updateData.personal_info !== "object" ||
                Array.isArray(updateData.personal_info)
            )
        ) {
            return res.status(400).json({
                message: "Invalid personal information"
            });
        }


        // Validate other array fields
        const arrayFields = [
            "experience",
            "project",
            "education",
            "certifications",
            "languages",
            "customSections",
            "sectionOrder"
        ];

        for (const field of arrayFields) {

            if (
                updateData[field] !== undefined &&
                !Array.isArray(updateData[field])
            ) {
                return res.status(400).json({
                    message: `${field} must be an array`
                });
            }
        }


        // Upload profile image
        if (image) {

            if (!updateData.personal_info) {
                updateData.personal_info =
                    existingResume.personal_info?.toObject?.() ||
                    existingResume.personal_info?.toJSON?.() ||
                    { ...existingResume.personal_info };
            }

            const imageBufferData = fs.createReadStream(image.path);

            try {

                const response = await imagekit.files.upload({
                    file: imageBufferData,
                    fileName: `resume-${resumeId}.png`,
                    folder: "user-resumes",

                    transformation: {
                        pre:
                            "w-300,h-300,fo-face,z-0.75" +
                            (
                                removeBackground === "yes"
                                    ? ",e-bgremove"
                                    : ""
                            )
                    }
                });

                updateData.personal_info = {
                    ...updateData.personal_info,
                    image: response.url
                };

            } finally {

                imageBufferData.destroy();

            }
        }


        // Update resume in MongoDB
        const updatedResume = await Resume.findOneAndUpdate(
            {
                userId,
                _id: resumeId
            },
            {
                $set: updateData
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedResume) {
            return res.status(404).json({
                message: "Resume not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Resume saved successfully",
            resume: updatedResume
        });

    } catch (error) {

        console.error("Update resume error:", error);

        if (
            error.name === "ValidationError" ||
            error.name === "CastError" ||
            error instanceof SyntaxError
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to update resume"
        });

    } finally {

        // Clean up temporary uploaded image
        if (uploadedFilePath) {
            try {
                await fs.promises.unlink(uploadedFilePath);
            } catch (cleanupError) {
                if (cleanupError.code !== "ENOENT") {
                    console.error(
                        "Temporary image cleanup error:",
                        cleanupError
                    );
                }
            }
        }
    }
};
