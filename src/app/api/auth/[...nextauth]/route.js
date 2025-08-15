import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const res = await fetch("http://localhost:1337/api/auth/local", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            identifier: credentials.username,
            password: credentials.password,
          }),
        });

        const data = await res.json();

        if (res.ok && data?.jwt) {
          return {
            id: data.user.id,
            name: data.user.username,
            email: data.user.email,
            role: data.user.role?.name || null, // add role here
            jwt: data.jwt,
          };
        } else {
          return null;
        }
      },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.jwt = user.jwt;
        token.role = user.role; // pass role to token
      }
      return token;
    },
    async session({ session, token }) {
      session.jwt = token.jwt;
      session.user.role = token.role;  // pass role to session.user
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };