// Example merchant list, place in src/lib/merchants-data.js

export const ALL_MERCHANTS = [
  {
    id: "1",
    name: "CleanCo Services",
    logo: "/merchants/cleanco-logo.png",
    rating: 4.7,
    reviews: 120,
    location: "Phnom Penh",
    description: "Your trusted partner in cleaning solutions.",
    merchant: {
      name: "CleanCo Services",
      logo: "/images/proauto-logo.png",
      rating: 4.8,
      totalReviews: 328,
      description: "ProAuto Mechanics has been providing...",
      isLicensed: true,
      experienceYears: 15,
      isInsured: true,
      // Add  new keys:
      serviceType: "Emergency Repair",
      availability: "24/7",
      responseTime: "Within 1 hour",
      warranty: "6 months on parts & labor",
      serviceArea: "Phnom Penh and surrounding areas",
      mechanics: "ASE Certified professionals",
    },
  },
  {
    id: "2",
    name: "MoveIt Movers",
    logo: "/merchants/moveit-logo.png",
    rating: 4.5,
    reviews: 85,
    location: "Siem Reap",
    description: "Efficient and careful moving service.",
  },
  {
    id: "3",
    name: "AutoFix Garage",
    logo: "/merchants/autofix-logo.png",
    rating: 4.8,
    reviews: 215,
    location: "Phnom Penh",
    description: "Expert car repair and maintenance.",
  },
  // Add more merchants here
];
