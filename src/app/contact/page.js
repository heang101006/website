"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ContactForm } from "@/components/contact/contact-form";
import { ContactInfo } from "@/components/contact/contact-info";
import { CONTACT_INFO } from "@/lib/constants";

// FAQ Component
const FAQSection = () => {
  const [openFAQ, setOpenFAQ] = useState(null);

  const faqs = [
    {
      question: "How quickly do you respond to inquiries?",
      answer: "We typically respond to all inquiries within 24 hours during business days. For urgent matters, please call us directly."
    },
    {
      question: "What areas do you serve?",
      answer: "We serve the greater metropolitan area and surrounding regions. Contact us to confirm service availability in your specific location."
    },
    {
      question: "Do you offer emergency services?",
      answer: "Yes, we provide emergency services 24/7 for urgent situations. Additional charges may apply for after-hours emergency calls."
    },
    {
      question: "How can I get a quote for services?",
      answer: "You can request a quote through our contact form, by calling us directly, or by visiting our services page to learn more about our offerings."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept cash, credit cards (Visa, MasterCard, American Express), bank transfers, and digital payment methods for your convenience."
    },
    {
      question: "Are your services insured and licensed?",
      answer: "Yes, we are fully licensed and insured. All our professionals are certified and follow industry best practices to ensure quality service."
    }
  ];

  return (
    <section className="py-16 px-4 sm:px-8 lg:px-16 bg-gray-800">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-300 text-lg">
            Find answers to common questions about our services
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-gray-700 rounded-lg overflow-hidden transition-all duration-200 hover:bg-gray-650"
            >
              <button
                onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                className="w-full px-6 py-4 text-left flex justify-between items-center focus:outline-none"
              >
                <span className="font-semibold text-white text-lg">
                  {faq.question}
                </span>
                <svg
                  className={`w-5 h-5 text-blue-400 transition-transform duration-200 ${
                    openFAQ === index ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              {openFAQ === index && (
                <div className="px-6 pb-4">
                  <p className="text-gray-300 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Map Component (placeholder)
const LocationMap = () => {
  return (
    <div className="bg-gray-700 p-6 rounded-xl">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center">
        <svg className="w-5 h-5 text-blue-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Our Location
      </h3>
      <div className="space-y-4">
        <div className="h-48 bg-gray-600 rounded-lg flex items-center justify-center relative overflow-hidden">
          <div className="text-center">
            <svg className="w-12 h-12 text-blue-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="text-gray-300 text-sm">Interactive Map</p>
            <p className="text-xs text-gray-400">Click to view in Google Maps</p>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-gray-300">
            <span className="font-semibold text-white">Address:</span><br />
            {CONTACT_INFO.address}
          </p>
          <button
            onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(CONTACT_INFO.address)}`, '_blank')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            <span>View in Google Maps</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default function ContactPage() {
  const handleFormSubmit = (formData) => {
    console.log("Contact form submitted:", formData);
    // Form submission is now handled by the ContactForm component
  };

  const handleContactAction = (action) => {
    console.log("Contact action:", action);
    // Handle contact button actions (location, phone, email)
    switch (action) {
      case 'phone':
        window.open(`tel:${CONTACT_INFO.phone}`, '_self');
        break;
      case 'email':
        window.open(`mailto:${CONTACT_INFO.email}`, '_self');
        break;
      case 'location':
        window.open(`https://maps.google.com/?q=${encodeURIComponent(CONTACT_INFO.address)}`, '_blank');
        break;
      default:
        break;
    }
  };

  const handleSocialAction = (platform) => {
    console.log("Social action:", platform);
    // Handle social media button actions
    const socialUrls = {
      facebook: 'https://facebook.com/yourcompany',
      twitter: 'https://twitter.com/yourcompany',
      linkedin: 'https://linkedin.com/company/yourcompany',
      instagram: 'https://instagram.com/yourcompany'
    };
    
    if (socialUrls[platform]) {
      window.open(socialUrls[platform], '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <Header activeLink="contact" />

      {/* Hero Section */}
      <section className="py-16 px-4 sm:px-8 lg:px-16 bg-gray-900">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            Get in Touch
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            We're here to help and answer any questions you might have. 
            We look forward to hearing from you!
          </p>
        </div>
      </section>

      {/* Main Contact Section */}
      <section className="py-16 px-4 sm:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div className="bg-gray-800 p-8 rounded-xl shadow-2xl">
              <ContactForm onSubmit={handleFormSubmit} />
            </div>

            {/* Contact Information */}
            <div className="space-y-8">
              <ContactInfo
                onContactAction={handleContactAction}
                onSocialAction={handleSocialAction}
              />
              <LocationMap />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <FAQSection />

      <Footer />
    </div>
  );
}
