// FILE: frontend/src/TrustPages.jsx
import React from "react";
import SEO from "./components/SEO";

const pageStyle = { padding: "60px 20px", maxWidth: "800px", margin: "0 auto", fontFamily: "sans-serif", lineHeight: "1.6" };
const headingStyle = { fontSize: "32px", marginBottom: "20px", fontFamily: "Playfair Display" };

export const About = () => (
  <>
    <SEO title="About Us" url="/about" />
    <div style={pageStyle}>
      <h1 style={headingStyle}>About Regal Choice</h1>
      <p>Welcome to Regal Choice, a premium clothing brand crafted for the modern individual. We specialize in oversized t-shirts, trousers, and tailored goods designed to provide the perfect blend of comfort and style.</p>
    </div>
  </>
);

export const Contact = () => (
  <>
    <SEO title="Contact Us" url="/contact" />
    <div style={pageStyle}>
      <h1 style={headingStyle}>Contact Us</h1>
      <p>Email: customercaresupportregalchoice@gmail.com</p>
      <p>Phone: +91 936108601</p>
    </div>
  </>
);

export const Privacy = () => (
  <>
    <SEO title="Privacy Policy" url="/privacy-policy" />
    <div style={pageStyle}>
      <h1 style={headingStyle}>Privacy Policy</h1>
      <p>We respect your privacy and only collect information necessary to process your orders.</p>
    </div>
  </>
);

export const Terms = () => (
  <>
    <SEO title="Terms & Conditions" url="/terms" />
    <div style={pageStyle}>
      <h1 style={headingStyle}>Terms & Conditions</h1>
      <p>By using this website, you agree to our terms. All prices are in INR.</p>
    </div>
  </>
);

export const Shipping = () => (
  <>
    <SEO title="Shipping Policy" url="/shipping-policy" />
    <div style={pageStyle}>
      <h1 style={headingStyle}>Shipping Policy</h1>
      <p>Free shipping on orders above ₹999. Delivery in 3-5 business days.</p>
    </div>
  </>
);

export const Returns = () => (
  <>
    <SEO title="Return & Refund Policy" url="/return-policy" />
    <div style={pageStyle}>
      <h1 style={headingStyle}>Return & Refund Policy</h1>
      <p>We offer a 7-day return policy for unused items in original packaging.</p>
    </div>
  </>
);