import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
// Imports from localStore removed
// import {
//     getUserByEmail,
//     addUser,
//     validatePassword,
// } from "@/lib/localStore";

export const authOptions = {
    session: {
        strategy: "jwt",
    },
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
                faceDescriptor: { label: "Face Descriptor", type: "text" },
                loginMethod: { label: "Login Method", type: "text" }
            },
            async authorize(credentials) {
                const { email, password, faceDescriptor, loginMethod } = credentials;

                await import("@/lib/db").then(mod => mod.default());
                const User = (await import("@/models/User")).default;

                const user = await User.findOne({ email });

                if (!user) {
                    throw new Error("No user found with this email");
                }

                if (loginMethod === 'face') {
                    if (!faceDescriptor) {
                        throw new Error("Face data is required");
                    }

                    if (!user.faceDescriptor || user.faceDescriptor.length === 0) {
                        throw new Error("Face ID not registered for this user");
                    }

                    // Parse the descriptor string from credentials
                    let inputDescriptor;
                    try {
                        inputDescriptor = JSON.parse(faceDescriptor);
                    } catch (e) {
                        throw new Error("Invalid face data format");
                    }

                    // Euclidean Distance Check
                    const distance = Math.sqrt(
                        user.faceDescriptor.reduce((sum, val, i) => sum + Math.pow(val - inputDescriptor[i], 2), 0)
                    );

                    // Threshold usually 0.6 for face-api.js
                    if (distance > 0.6) {
                        throw new Error("Face verification failed");
                    }
                } else {
                    const isMatch = await bcrypt.compare(password, user.password);

                    if (!isMatch) {
                        throw new Error("Invalid password");
                    }
                }

                return {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    role: user.role
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.role = user.role;
                token.id = user.id;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.role = token.role;
                session.user.id = token.id;
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
    },
    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export default handler;
