
import mongoose from "mongoose";

// Separate schema for project objects.
const ProjectSchema = new mongoose.Schema(
    {
        name: { type: String, default: "" },
        type: { type: String, default: "" },
        description: { type: String, default: "" }
    },
    { _id: true }
);

// Education schema with flexible academic result fields.
const EducationSchema = new mongoose.Schema(
    {
        institution: { type: String, default: "" },
        degree: { type: String, default: "" },
        field: { type: String, default: "" },
        graduation_date: { type: String, default: "" },

        // New academic result fields.
        resultType: {
            type: String,
            enum: [
                "",
                "percentage",
                "cgpa",
                "sgpa",
                "gpa",
                "grade",
                "marks",
                "none"
            ],
            default: ""
        },

        result: {
            type: String,
            default: ""
        },

        // Retained for compatibility with existing resumes.
        gpa: {
            type: String,
            default: ""
        }
    },
    { _id: true }
);

const ResumeSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        title: {
            type: String,
            default: "Untitled Resume"
        },

        public: {
            type: Boolean,
            default: false
        },

        template: {
            type: String,
            default: "classic"
        },

        accent_color: {
            type: String,
            default: "#3B82F6"
        },

        professional_summary: {
            type: String,
            default: ""
        },

        skills: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },

        personal_info: {
            image: { type: String, default: "" },
            full_name: { type: String, default: "" },
            profession: { type: String, default: "" },
            email: { type: String, default: "" },
            phone: { type: String, default: "" },
            location: { type: String, default: "" },
            linkedin: { type: String, default: "" },
            github: { type: String, default: "" },
            portfolio: { type: String, default: "" },
            website: { type: String, default: "" }
        },

        experience: [
            {
                company: { type: String, default: "" },
                position: { type: String, default: "" },
                start_date: { type: String, default: "" },
                end_date: { type: String, default: "" },
                description: { type: String, default: "" },
                is_current: { type: Boolean, default: false }
            }
        ],

        project: {
            type: [ProjectSchema],
            default: []
        },

        education: {
            type: [EducationSchema],
            default: []
        },

        // Supports both old string entries and structured objects.
        certifications: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },

        languages: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },

        customSections: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },

        sectionOrder: {
            type: [String],
            default: [
                "summary",
                "skills",
                "experience",
                "projects",
                "education",
                "certifications",
                "languages"
            ]
        }
    },
    {
        timestamps: true,
        minimize: false
    }
);

const Resume =
    mongoose.models.Resume ||
    mongoose.model("Resume", ResumeSchema);

export default Resume;
