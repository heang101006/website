import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/signin", // redirect here if not authenticated
  },
  callbacks: {
    authorized: ({ token }) => !!token, // only allow if token exists
  },
});

// Protect specific routes only
export const config = {
  matcher: ["/booked/:path*", "/merchant-dashboard/:path*", "/setting/:path*"], 
};
