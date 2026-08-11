# ScoreFit Live SignIn End-to-End Negative Flow Documentation

This document outlines the design and test cases for the negative flows corresponding to the Playwright end-to-end (E2E) automation test suite for the **SignIn** user journey. It covers validation checks, error messages, and constraint limits for signing in, creating departments, managing staff, service plans, members, and checking out via POS.

---

## 📋 Scenarios Overview

The negative flow scenarios target the six key stages of the SignIn-initiated business flow. They verify that the application handles invalid inputs gracefully, displays user-friendly error messages, blocks invalid actions, and prevents database inconsistencies.

---

## ⚡ Zone 1: Sign In (`/signin`)

These scenarios test the authentication constraints when logging in.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-SIGNIN-01** | Incorrect Password | 1. Navigate to `/signin`. <br> 2. Enter a valid registered email. <br> 3. Enter an incorrect password. <br> 4. Click "Sign in". | System displays error message: "Invalid email or password." | **Critical** |
| **TC-NEG-SIGNIN-02** | Unregistered Email | 1. Navigate to `/signin`. <br> 2. Enter an unregistered email format (e.g., `nonexistent@fitzo.com`). <br> 3. Enter any password. <br> 4. Click "Sign in". | System displays error message: "User not found or invalid credentials." | **Critical** |
| **TC-NEG-SIGNIN-03** | Invalid Email Format | 1. Navigate to `/signin`. <br> 2. Enter `wrongemail.com` (missing `@`). <br> 3. Enter a password. <br> 4. Click "Sign in". | Form validation error: "Please enter a valid email address." | **High** |
| **TC-NEG-SIGNIN-04** | Empty Submission | 1. Navigate to `/signin`. <br> 2. Leave email and password inputs empty. <br> 3. Click "Sign in". | Sign-in button remains disabled or fields highlight with validation: "This field is required." | **High** |

---

## ⚡ Zone 2: Create Department (`/departments`)

These scenarios test the department creation dialog constraints.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-DEPT-01** | Empty Department Name | 1. Navigate to `/departments`. <br> 2. Click "Add Department". <br> 3. Leave the department name field empty. <br> 4. Click "Save"/"Create". | Submission is blocked; input field displays validation error: "Department name is required." | **High** |

---

## ⚡ Zone 3: Create Staff (`/staff`)

These scenarios verify validation checks when adding staff members.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-STAFF-01** | Missing Staff Name | 1. Navigate to `/staff`. <br> 2. Click "Add Staff". <br> 3. Leave the staff name field blank. <br> 4. Fill in phone and role. <br> 5. Click "Save". | Submission is blocked; staff name input highlights with validation: "Name is required." | **High** |
| **TC-NEG-STAFF-02** | Invalid Phone Length | 1. Navigate to `/staff`. <br> 2. Click "Add Staff". <br> 3. Enter a 9-digit or 11-digit phone number. <br> 4. Fill in other required fields. <br> 5. Click "Save". | System blocks creation with warning: "Phone must be exactly 10 digits." | **High** |
| **TC-NEG-STAFF-03** | Invalid Staff Email Format | 1. Navigate to `/staff`. <br> 2. Click "Add Staff". <br> 3. Enter `staff#domain.com` in the email field. <br> 4. Click "Save". | Form validation error: "Please enter a valid email address." | **Medium** |

---

## ⚡ Zone 4: Create Service Plan (`/session-plans`)

These scenarios verify constraints when configuring new service/session plans.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-SPLAN-01** | Zero or Negative Price | 1. Navigate to `/session-plans` -> "Add Service". <br> 2. Set the plan price to `-100` or `0`. <br> 3. Click "Save". | Validation error is shown: "Price must be greater than 0." | **High** |
| **TC-NEG-SPLAN-02** | Zero or Negative Validity | 1. Navigate to `/session-plans` -> "Add Service". <br> 2. Set "Validity (days)" to `0` or `-5`. <br> 3. Click "Save". | Validation error is shown: "Validity must be at least 1 day." | **High** |
| **TC-NEG-SPLAN-03** | Missing Service Name | 1. Navigate to `/session-plans` -> "Add Service". <br> 2. Leave "Service name" blank. <br> 3. Click "Save". | Submission is blocked; service name field shows error: "Service name is required." | **High** |

---

## ⚡ Zone 5: Create Member Profile (`/members`)

These scenarios verify constraints on member details during registration.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-MEMBER-01** | Phone Boundary (9 / 11 Digits) | 1. Navigate to `/members`. <br> 2. Click "Add Member". <br> 3. Enter 9-digit or 11-digit phone number. <br> 4. Click "Create Member". | Validation error is thrown: "Phone must be exactly 10 digits." | **Critical** |
| **TC-NEG-MEMBER-02** | Future Date of Birth | 1. Navigate to `/members` -> "Add Member". <br> 2. Set Date of Birth to a future date (e.g., tomorrow). <br> 3. Click "Create Member". | Validation error: "Date of birth cannot be in the future." | **Medium** |
| **TC-NEG-MEMBER-03** | Invalid Email Format | 1. Navigate to `/members` -> "Add Member". <br> 2. Enter an invalid email format in the email field. <br> 3. Click "Create Member". | Form validation error: "Please enter a valid email address." | **High** |

---

## ⚡ Zone 6: POS Checkout

These scenarios check transaction constraints.

| Test ID | Scenario | Execution Steps | Expected Result | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **TC-NEG-POS-01** | Empty POS Checkout | 1. Click "Open POS". <br> 2. Attempt to click "Complete Sale" with 0 items in the cart. | "Complete Sale" button is disabled or alerts: "Cart is empty." | **High** |
| **TC-NEG-POS-02** | Bypassing Member Selection | 1. Add a service plan to cart in POS. <br> 2. Leave the member/customer field unselected. <br> 3. Attempt to complete sale. | System prompts user to select or link a member profile first. | **High** |
