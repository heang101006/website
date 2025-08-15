// ==============================================
// TEAM MEMBERS
// ==============================================
export const DEFAULT_TEAM_MEMBERS = [
  {
    name: "Oun MengHeang",
    position: "Backend Developer",
    bio: "With experience in software development, Mengheang is the architect behind many of our most complex backend systems.",
    image: "/placeholder.svg?height=150&width=150",
    socialLinks: {
      facebook: "https://facebook.com",
      instagram: "https://instagram.com",
      linkedin: "https://linkedin.com",
      github: "https://github.com",
    },
  },
  {
    name: "Hour Sovandath",
    position: "UX/UI Developer",
    bio: "Sovandath ensures that every user experience is smooth and visually engaging. With a background in design and a passion for creativity, she brings ideas to life through thoughtful, user-centered visuals.",
    image: "/placeholder.svg?height=150&width=150",
    socialLinks: {
      facebook: "https://facebook.com",
      instagram: "https://instagram.com",
      linkedin: "https://linkedin.com",
      github: "https://github.com",
    },
  },
  {
    name: "Chaing Sinta",
    position: "Frontend Designer",
    bio: "Sinta ensures that every interface we deliver looks and feels just right. With a keen eye for detail, she oversees our frontend development to guarantee a smooth and engaging user experience.",
    image: "/placeholder.svg?height=150&width=150",
    socialLinks: {
      facebook: "https://facebook.com",
      instagram: "https://instagram.com",
      linkedin: "https://linkedin.com",
      github: "https://github.com",
    },
  },
  {
    name: "Chheoun Puthivuth",
    position: "Frontend Developer",
    bio: "With experience in software development, Puthivuth is the architect behind many of our most complex frontend systems.",
    image: "/placeholder.svg?height=150&width=150",
    socialLinks: {
      facebook: "https://facebook.com",
      instagram: "https://instagram.com",
      linkedin: "https://linkedin.com",
      github: "https://github.com",
    },
  },
];

export const DEFAULT_FEATURES = [
  {
    title: "Certified and experienced technicians",
    description:
      "Our certified and experienced technicians are committed to delivering top-notch service with precision and care. Trust FixinMoto for expert repairs, maintenance, and advice every time.",
  },
  {
    title: "Transparent pricing with no hidden charges",
    description:
      "At Fixie, we believe in honest, upfront pricing with no hidden fees. What you see is what you pay guaranteeing peace of mind with every service.",
  },
  {
    title: "Advanced tools and diagnostic equipment",
    description:
      "We use the latest tools and diagnostic equipment to ensure accurate assessments and efficient repairs, so your vehicle gets the best care possible.",
  },
  {
    title: "Fast, reliable service you can trust",
    description:
      "Experience fast, reliable service at FixinMoto, where we get you back on the road quickly without compromising on quality or safety.",
  },
];

export const DEFAULT_STATS = [
  { number: "100+", label: "Professionals" },
  { number: "120+", label: "Expert Technicians" },
  { number: "570+", label: "Service Delivered" },
  { number: "98%", label: "Satisfaction Rate" },
];

export const NAV_LINKS = [
  { href: "/home", label: "Home" },
  { href: "/contact", label: "Contact" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/setting", label: "Setting" },
];

export const QUICK_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "#why", label: "Why with Us" },
  { href: "#services", label: "Our Services" },
  { href: "#appointment", label: "Appointment" },
    { href: "#blog", label: "Blog" },
];

// ==============================================
// BLOG CONSTANTS
// ==============================================
export const BLOG_POSTS = [
  {
    id: 1,
    category: "Car Repairing",
    title: "5 Common Car Problems",
    date: "Dec 29",
    author: "Alex Johnson",
    description: "Learn how to diagnose and solve common car issues that every driver should know about.",
    videoSrc: "your-video.mp4",
    videoPoster: "/placeholder.svg?height=169&width=300",
    href: "/blog/car-problems",
  },
  {
    id: 2,
    category: "Gaming Handheld",
    title: "Time to Upgrade?",
    date: "Dec 29",
    author: "John Sey",
    description: "When your gaming handheld starts showing its age, here's how to know it's time for an upgrade.",
    videoSrc: "your-video.mp4",
    videoPoster: "/placeholder.svg?height=169&width=300",
    href: "/blog/gaming-upgrade",
  },
  {
    id: 3,
    category: "Household",
    title: "Winter Home Maintenance",
    date: "Dec 25",
    author: "Maria Garcia",
    description: "Essential tips to prepare your home for the winter season and avoid costly repairs.",
    videoSrc: "your-video.mp4",
    videoPoster: "/placeholder.svg?height=169&width=300",
    href: "/blog/winter-maintenance",
  }
];

export const BLOG_CATEGORIES = [
  "All Categories",
  "Car Repairing",
  "Gaming Handheld", 
  "Household",
  "Technology",
  "Health & Wellness"
];

export const POPULAR_TAGS = [
  "maintenance", "repair", "upgrade", "tips", "DIY", "professional", "seasonal", "technology"
];

// ==============================================
// HOME PAGE CONSTANTS
// ==============================================
export const HOME_SERVICES = [
  {
    id: 1,
    name: "Cleaning",
    description: "Home & office cleaning services",
    icon: "🧹",
    href: "/cleaning-services",
  },
  {
    id: 2,
    name: "Moving Service",
    description: "Local and long distance moving",
    icon: "🚚",
    href: "/moving-services",
  },
  {
    id: 3,
    name: "Car Service",
    description: "Maintenance and repairs",
    icon: "🚗",
    href: "/car-services",
  },
  {
    id: 4,
    name: "Handyman",
    description: "Home repairs and improvements",
    icon: "🔧",
    href: "/handyman-services",
  },
  {
    id: 5,
    name: "Beauty",
    description: "Personal care and beauty services",
    icon: "💄",
    href: "/beauty-services",
  },
  {
    id: 6,
    name: "Tech Support",
    description: "Computer and device repairs",
    icon: "💻",
    href: "/tech-services",
  }
];

export const HERO_CONTENT = {
  title: "Find Local Service Providers You Can Trust",
  subtitle: "Connect with verified professionals in your area for all your service needs",
  searchPlaceholder: "What service do you need?",
  locationPlaceholder: "Enter your location"
};

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Search Services",
    description: "Find the service you need in your area"
  },
  {
    step: "02", 
    title: "Compare Providers",
    description: "View profiles, ratings, and reviews"
  },
  {
    step: "03",
    title: "Book & Pay",
    description: "Schedule your service and pay securely"
  },
  {
    step: "04",
    title: "Get Service",
    description: "Enjoy professional service delivery"
  }
];

// ==============================================
// CONTACT CONSTANTS
// ==============================================
export const CONTACT_INFO = {
  address: "301st, RUPP, Phnom Penh, Cambodia",
  phone: "(480) 555-0103",
  email: "fixie@rupp.edu.com",
  website: "www.fixie.rupp.edu.com",
};

export const CONTACT_BUTTONS = [
  {
    icon: "location",
    label: "Location",
    action: "location",
    value: CONTACT_INFO.address,
  },
  {
    icon: "phone",
    label: "Phone", 
    action: "phone",
    value: CONTACT_INFO.phone,
  },
  {
    icon: "email",
    label: "Email",
    action: "email", 
    value: CONTACT_INFO.email,
  },
  {
    icon: "website",
    label: "Website",
    action: "website",
    value: CONTACT_INFO.website,
  },
];

export const CONTACT_FORM_FIELDS = [
  { name: "name", label: "Full Name", type: "text", required: true },
  { name: "email", label: "Email Address", type: "email", required: true },
  { name: "phone", label: "Phone Number", type: "tel", required: false },
  { name: "subject", label: "Subject", type: "text", required: true },
  { name: "message", label: "Message", type: "textarea", required: true },
];

// ==============================================
// SETTINGS CONSTANTS
// ==============================================
export const DEFAULT_PROFILE = {
  username: "johndoe123",
  displayName: "John Doe",
  email: "john.doe@example.com",
  phone: "+855 12 345 678",
  profilePicture: "/placeholder.svg?height=120&width=120",
};

export const DEFAULT_PREFERENCES = {
  emailNotifications: true,
  smsNotifications: false,
  pushNotifications: true,
  marketingEmails: false,
};

export const ACCOUNT_ACTIONS = [
  {
    id: "changePassword",
    label: "Change Password",
    icon: "key",
    description: "Update your account password",
    action: "modal"
  },
  {
    id: "downloadData",
    label: "Download My Data",
    icon: "download",
    description: "Get a copy of your personal data",
    action: "download"
  },
  {
    id: "deleteAccount",
    label: "Delete Account",
    icon: "trash",
    description: "Permanently delete your account",
    action: "confirm",
    variant: "danger"
  }
];
