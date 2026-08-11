# ScoreFit Live End-to-End Negative Flow Documentation

This document outlines the design and test cases for the negative flows corresponding to the Playwright end-to-end (E2E) automation test suite. It covers error validation, edge cases, boundary inputs, and security constraints for the entire user onboarding and checkout journey.

---

## 📋 Scenarios Overview

The negative flow scenarios target the six key stages of the user onboarding journey. They ensure that the application handles invalid inputs gracefully, displays user-friendly error messages, blocks invalid actions, and prevents database inconsistencies.

---

## ⚡ Zone 1: Signup (`/signup`)

These scenarios test the constraints on the user registration form.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-SIGNUP-01** | Duplicate Email Signup | 1. Navigate to `/signup`. <br> 2. Fill in an already registered email. <br> 3. Click "Sign Up". | System displays error message: "Email is already registered." | **Critical** |
| **TC-NEG-SIGNUP-02** | Invalid Email Format | 1. Navigate to `/signup`. <br> 2. Enter `user#domain.com` (missing `@`). <br> 3. Fill in a valid password. <br> 4. Click "Sign Up". | Form validation error: "Please enter a valid email address." | **High** |
| **TC-NEG-SIGNUP-03** | Weak Password | 1. Navigate to `/signup`. <br> 2. Enter a password with fewer than 6 characters (e.g., `123`). <br> 3. Click "Sign Up". | Validation error: "Password must be at least 6 characters long." | **High** |
| **TC-NEG-SIGNUP-04** | Missing Terms Agreement | 1. Navigate to `/signup`. <br> 2. Enter a valid email and password. <br> 3. Leave the terms and conditions checkbox unchecked. <br> 4. Click "Sign Up". | Sign-up button remains disabled or an alert says "You must accept the terms to proceed." | **High** |

---

## ⚡ Zone 2: Pricing & Plan Selection (`/pricing`)

These scenarios test the flow restriction when trying to bypass the pricing plan selection.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-PRICING-01** | Direct URL Bypassing | 1. Clear session state or log in as a fresh user who has not chosen a plan. <br> 2. Attempt to navigate directly to `/create-business`. | System redirects user back to `/pricing` with a message to select a plan first. | **High** |

---

## ⚡ Zone 3: Setup Gym Business Profile (`/create-business`)

These scenarios verify validation checks when creating a new business tenant.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-BIZ-01** | Duplicate Business ID | 1. Navigate to `/create-business`. <br> 2. Enter a Business ID that is already in use by another tenant. <br> 3. Submit the form. | System displays validation error: "Business ID is already taken." | **High** |
| **TC-NEG-BIZ-02** | Missing Required Fields | 1. Navigate to `/create-business`. <br> 2. Leave "Business Name" and "Contact Person" blank. <br> 3. Attempt to submit. | Submission is blocked; empty fields are highlighted with "This field is required" messages. | **High** |
| **TC-NEG-BIZ-03** | Invalid Phone Format | 1. Navigate to `/create-business`. <br> 2. Enter non-numeric characters or an invalid length phone number. <br> 3. Submit the form. | Form validation error: "Please enter a valid phone number." | **Medium** |

---

## ⚡ Zone 4: Create Membership Plan (`/plans`)

These scenarios verify constraints when configuring new service/membership plans.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-PLAN-01** | Zero or Negative Price | 1. Navigate to `/plans` and click "Add Plan". <br> 2. Set the plan price to `-50` or `0`. <br> 3. Click "Save". | Validation error: "Plan price must be greater than 0." | **High** |
| **TC-NEG-PLAN-02** | Zero or Negative Duration | 1. Navigate to `/plans` and click "Add Plan". <br> 2. Set plan duration/validity to `-5` days. <br> 3. Click "Save". | Validation error: "Plan duration must be at least 1 day." | **High** |
| **TC-NEG-PLAN-03** | Duplicate Plan Name | 1. Create a plan named "Gold Membership". <br> 2. Attempt to create another plan with the exact same name "Gold Membership". | Validation error: "A plan with this name already exists." | **Medium** |

---

## ⚡ Zone 5: Create Member Profile (`/members`)

These scenarios align with boundary value tests and formats for member profiles.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-MEMBER-01** | Phone Boundary - 9 Digits | 1. Navigate to `/members` -> "Add Member". <br> 2. Enter a 9-digit phone number. <br> 3. Click "Create Member". | Validation error: "Phone must be exactly 10 digits." | **Critical** |
| **TC-NEG-MEMBER-02** | Phone Boundary - 11 Digits | 1. Navigate to `/members` -> "Add Member". <br> 2. Enter an 11-digit phone number. <br> 3. Click "Create Member". | Validation error: "Phone must be exactly 10 digits." | **Critical** |
| **TC-NEG-MEMBER-03** | Extreme Age Boundary (DOB) | 1. Navigate to `/members` -> "Add Member". <br> 2. Enter a DOB from 120+ years ago or a future date. | System validation alert: "Please enter a valid Date of Birth." | **Medium** |

---

## ⚡ Zone 6: POS Checkout & Invoice Generation

These scenarios check cart constraints and transaction integrity.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-POS-01** | Empty Cart Checkout | 1. Open the POS drawer. <br> 2. Attempt to complete sale with 0 items in cart. | Checkout action is disabled or displays alert: "Cart cannot be empty." | **High** |
| **TC-NEG-POS-02** | Invalid Discount Coupon | 1. Add a membership plan to POS cart. <br> 2. Apply a coupon code like `EXPIRED100` or `FAKECODE`. | Error message: "Invalid or expired coupon code." | **High** |
| **TC-NEG-POS-03** | Network Interruption (Idempotency) | 1. Initiate checkout request. <br> 2. Interrupt connection mid-flight. <br> 3. Re-submit the checkout payload. | Server blocks duplicate transaction ID, prevents double charging, and returns existing invoice. | **Critical** |
