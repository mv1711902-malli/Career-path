
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { db, auth } = require("./firebase-admin");

const app = express();

app.use(express.json({ limit: "100kb" }));

app.use(cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));


// AUTHENTICATION MIDDLEWARE

async function verifyUser(req, res, next) {
    try {
        const header = req.headers.authorization || "";

        if (!header.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Login required"
            });
        }

        const token = header.split(" ")[1];

        req.user = await auth.verifyIdToken(token);

        next();

    } catch (error) {
        res.status(401).json({
            message: "Invalid authentication"
        });
    }
}


// HOME

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to CareerPath Backend",
        status: "Running"
    });
});


// HEALTH

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Backend working"
    });
});


// GET STUDENT

app.get("/api/student", verifyUser, async (req, res) => {
    try {
        const ref = db.collection("users").doc(req.user.uid);
        const snapshot = await ref.get();

        if (!snapshot.exists) {
            return res.status(404).json({
                message: "Student record not found"
            });
        }

        res.json({
            success: true,
            data: snapshot.data()
        });

    } catch (error) {
        res.status(500).json({
            message: "Database error"
        });
    }
});


// SAVE STUDENT

app.put("/api/student", verifyUser, async (req, res) => {
    try {
        const {
            profile,
            careerResult,
            skills,
            roadmap,
            savedCareers
        } = req.body;

        const updates = {};

        if (profile !== undefined) {
            if (
                !profile ||
                typeof profile !== "object" ||
                Array.isArray(profile)
            ) {
                return res.status(400).json({
                    message: "Invalid profile"
                });
            }

            const fields = [
                "name",
                "department",
                "education",
                "year",
                "interest"
            ];

            const clean = {};

            for (const field of fields) {
                if (profile[field] !== undefined) {
                    if (typeof profile[field] !== "string") {
                        return res.status(400).json({
                            message: "Invalid profile field"
                        });
                    }

                    clean[field] = profile[field].slice(0, 150);
                }
            }

            updates.profile = clean;
        }

        if (careerResult !== undefined) {
            if (
                careerResult !== null &&
                (
                    typeof careerResult !== "object" ||
                    Array.isArray(careerResult)
                )
            ) {
                return res.status(400).json({
                    message: "Invalid career result"
                });
            }

            updates.careerResult = careerResult;
        }

        if (skills !== undefined) {
            if (
                !Array.isArray(skills) ||
                skills.length > 50 ||
                !skills.every(x => typeof x === "string")
            ) {
                return res.status(400).json({
                    message: "Invalid skills"
                });
            }

            updates.skills = skills;
        }

        if (roadmap !== undefined) {
            if (
                !roadmap ||
                typeof roadmap !== "object" ||
                Array.isArray(roadmap) ||
                typeof roadmap.careerId !== "string" ||
                !Array.isArray(roadmap.completed) ||
                roadmap.completed.length > 5 ||
                !roadmap.completed.every(
                    x => Number.isInteger(x) && x >= 0 && x <= 4
                )
            ) {
                return res.status(400).json({
                    message: "Invalid roadmap"
                });
            }

            updates.roadmap = {
                careerId: roadmap.careerId,
                completed: [...new Set(roadmap.completed)]
            };
        }

        if (savedCareers !== undefined) {
            if (
                !Array.isArray(savedCareers) ||
                savedCareers.length > 50 ||
                !savedCareers.every(x => typeof x === "string")
            ) {
                return res.status(400).json({
                    message: "Invalid saved careers"
                });
            }

            updates.savedCareers = [...new Set(savedCareers)];
        }

        if (!Object.keys(updates).length) {
            return res.status(400).json({
                message: "No valid data"
            });
        }

        updates.email = req.user.email || null;
        updates.updatedAt = new Date();

        await db.collection("users")
            .doc(req.user.uid)
            .set(updates, { merge: true });

        res.json({
            success: true,
            message: "Student data saved successfully"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to save student data"
        });
    }
});


// DELETE STUDENT DATA

app.delete("/api/student", verifyUser, async (req, res) => {
    try {
        await db.collection("users")
            .doc(req.user.uid)
            .delete();

        res.json({
            success: true,
            message: "Student data deleted"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete student data"
        });
    }
});


// ERROR HANDLING

app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).json({
        message: "Internal server error"
    });
});


// START SERVER

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log("CareerPath Backend Started");
    console.log(`http://localhost:${PORT}`);
});
