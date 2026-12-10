import { ImageResponse } from "next/og";

export const alt =
    "Salem Zaafrou — Full-Stack Web Developer & Cybersecurity Enthusiast";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    padding: "72px",
                    background:
                        "linear-gradient(135deg, #090D16 0%, #0F172A 60%, #1E293B 100%)",
                    color: "#F8FAFC",
                    fontFamily: "sans-serif",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        fontSize: 22,
                        color: "#60A5FA",
                        marginBottom: 24,
                        fontWeight: 600,
                    }}
                >
                    <span>● Available for Full-Stack & Security Roles</span>
                    <span style={{ color: "#475569" }}>•</span>
                    <span style={{ color: "#94A3B8" }}>Marrakech, Morocco</span>
                </div>

                <div
                    style={{
                        fontSize: 72,
                        fontWeight: 800,
                        letterSpacing: "-0.03em",
                        lineHeight: 1.1,
                        marginBottom: 20,
                    }}
                >
                    Salem Zaafrou
                </div>

                <div
                    style={{
                        fontSize: 34,
                        fontWeight: 600,
                        color: "#3B82F6",
                        marginBottom: 28,
                    }}
                >
                    Full-Stack Web Developer & Cybersecurity Enthusiast
                </div>

                <div
                    style={{
                        display: "flex",
                        gap: "16px",
                        fontSize: 22,
                        color: "#CBD5E1",
                    }}
                >
                    <span>Next.js</span>
                    <span>•</span>
                    <span>Laravel</span>
                    <span>•</span>
                    <span>React</span>
                    <span>•</span>
                    <span>TypeScript</span>
                    <span>•</span>
                    <span>AppSec</span>
                </div>
            </div>
        ),
        { ...size }
    );
}