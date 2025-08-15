import { NextResponse } from 'next/server';

// Email service configuration (you can use services like SendGrid, Nodemailer, etc.)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@yoursite.com';
const SMTP_CONFIG = {
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  }
};

// Simple email validation
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Phone validation
const validatePhone = (phone) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
};

// Sanitize input to prevent XSS
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, phone, message, timestamp, source } = body;

    // Validation
    const errors = [];

    if (!firstName || firstName.trim().length < 2) {
      errors.push('First name must be at least 2 characters long');
    }

    if (!lastName || lastName.trim().length < 2) {
      errors.push('Last name must be at least 2 characters long');
    }

    if (!email || !validateEmail(email)) {
      errors.push('Please provide a valid email address');
    }

    if (phone && !validatePhone(phone)) {
      errors.push('Please provide a valid phone number');
    }

    if (!message || message.trim().length < 10) {
      errors.push('Message must be at least 10 characters long');
    }

    if (errors.length > 0) {
      return NextResponse.json(
        { success: false, errors },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedData = {
      firstName: sanitizeInput(firstName),
      lastName: sanitizeInput(lastName),
      email: sanitizeInput(email),
      phone: sanitizeInput(phone),
      message: sanitizeInput(message),
      timestamp: timestamp || new Date().toISOString(),
      source: source || 'contact_form',
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    };

    // Log the contact form submission (you can also save to database)
    console.log('Contact form submission:', {
      ...sanitizedData,
      ip: sanitizedData.ip
    });

    // TODO: Send email notification
    // You can implement email sending here using services like:
    // - SendGrid
    // - Nodemailer with SMTP
    // - AWS SES
    // - Resend
    
    try {
      await sendContactEmail(sanitizedData);
    } catch (emailError) {
      console.error('Failed to send email:', emailError);
      // Don't fail the request if email sending fails
    }

    // TODO: Save to database
    // You can save the contact form data to your database here
    
    try {
      await saveContactToDatabase(sanitizedData);
    } catch (dbError) {
      console.error('Failed to save to database:', dbError);
      // Don't fail the request if database save fails
    }

    return NextResponse.json({
      success: true,
      message: 'Thank you for your message! We will get back to you soon.',
      id: generateContactId()
    });

  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Internal server error. Please try again later.' 
      },
      { status: 500 }
    );
  }
}

// Helper function to send email (implement based on your email service)
async function sendContactEmail(data) {
  // Example implementation with nodemailer (commented out)
  /*
  const nodemailer = require('nodemailer');
  
  const transporter = nodemailer.createTransporter(SMTP_CONFIG);
  
  const mailOptions = {
    from: process.env.SMTP_FROM || 'noreply@yoursite.com',
    to: ADMIN_EMAIL,
    subject: `New Contact Form Submission from ${data.firstName} ${data.lastName}`,
    html: `
      <h2>New Contact Form Submission</h2>
      <p><strong>Name:</strong> ${data.firstName} ${data.lastName}</p>
      <p><strong>Email:</strong> ${data.email}</p>
      <p><strong>Phone:</strong> ${data.phone || 'Not provided'}</p>
      <p><strong>Message:</strong></p>
      <p>${data.message.replace(/\n/g, '<br>')}</p>
      <hr>
      <p><small>Submitted: ${data.timestamp}</small></p>
      <p><small>Source: ${data.source}</small></p>
      <p><small>IP: ${data.ip}</small></p>
    `,
    replyTo: data.email
  };
  
  await transporter.sendMail(mailOptions);
  */
  
  // For now, just log that we would send an email
  console.log('Would send email to:', ADMIN_EMAIL, 'for contact from:', data.email);
}

// Helper function to save to database (implement based on your database)
async function saveContactToDatabase(data) {
  // Example implementation with your database
  // This could be MongoDB, PostgreSQL, Strapi, etc.
  
  /*
  const contact = await db.contacts.create({
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone,
    message: data.message,
    timestamp: data.timestamp,
    source: data.source,
    ip: data.ip,
    status: 'new'
  });
  
  return contact;
  */
  
  // For now, just log that we would save to database
  console.log('Would save to database:', data);
}

// Helper function to generate unique contact ID
function generateContactId() {
  return `contact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Rate limiting helper (optional)
export async function middleware(request) {
  // Implement rate limiting if needed
  // For example, limit to 5 submissions per IP per hour
  return NextResponse.next();
}
