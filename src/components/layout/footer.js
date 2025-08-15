import Link from "next/link";

export function Footer({
  companyName = "Fixie Web",
  address = "301st, RUPP, Phnom Penh, Cambodia",
  phone = "(480) 555-0103",
  email = "fixie@rupp.edu.com",
  website = "www.fixie.rupp.edu.com",
}) {
  const quickLinks = [
    { href: "/about", label: "About Us" },
    { href: "/about#why-us", label: "Why with Us" },
    { href: "/services", label: "Our Services" },
  ];

  return (
    <footer className="bg-gray-900 py-8 sm:py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-6 sm:mb-8">
          {/* Column 1 - Company Info */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="text-lg sm:text-xl font-bold text-white mb-4">
              {companyName}
            </div>
            <div className="space-y-2 sm:space-y-3 text-gray-400 text-sm sm:text-base">
              <p className="flex items-start gap-2">
                <svg
                  className="w-4 h-4 mt-1 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span>{address}</span>
              </p>
              <p className="flex items-center gap-2">
                <svg
                  className="w-4 h-4 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                <span>{phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <svg
                  className="w-4 h-4 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <span className="break-all">{email}</span>
              </p>
              <p className="flex items-center gap-2">
                <svg
                  className="w-4 h-4 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9m0 9c-5 0-9-4-9-9s4-9 9-9"
                  />
                </svg>
                <span className="break-all">{website}</span>
              </p>
            </div>
          </div>

          {/* Column 2 - Opening Hours */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm sm:text-base">
              Opening Hours
            </h3>
            <p className="text-gray-400 text-sm sm:text-base">
              Depends on which Service you are using.
            </p>
          </div>

          {/* Column 3 - Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm sm:text-base">
              Quick Links
            </h3>
            <div className="space-y-2">
              {quickLinks.map((link, index) => (
                <Link
                  key={`${link.href}-${index}`}
                  href={link.href}
                  className="block text-gray-400 hover:text-white transition-colors text-sm sm:text-base"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Column 4 - Newsletter */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm sm:text-base">
              Subscribe to Our Newsletter
            </h3>
            <p className="text-gray-400 mb-4 text-xs sm:text-sm">
              Sign up for our newsletter to receive exclusive promotions, news,
              and tips straight to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                placeholder="Email Address"
                className="flex-1 bg-gray-800 border border-gray-600 text-white placeholder:text-gray-400 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors text-sm whitespace-nowrap">
                Submit
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-4 sm:pt-6 text-center">
          <p className="text-gray-400 text-xs sm:text-sm">
            Copyright © 2024 {companyName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
