# 🌸 HerHarmony – A World of Her Own

### A Comprehensive Women's Physical and Mental Wellness Platform

HerHarmony is a full-stack women's wellness platform designed to bring physical health tracking, mental wellbeing, menstrual cycle monitoring, health education and personalized wellness insights together in one unified digital experience.

The platform aims to simplify women's wellness management by reducing the need for disconnected applications and providing a centralized space for tracking, understanding and improving everyday wellbeing.

---

## ✨ Key Features

### 1. Physical Wellness
- Track daily steps and physical activity.
- Monitor water intake and hydration.
- Record sleep duration.
- Track exercise type and duration.
- View physical wellness history and averages.

### 2. Mental Wellness
- Daily mood tracking.
- Monitor stress and energy levels.
- Record emotions and personal reflections.
- View mood distributions and wellness trends.

### 3. Menstrual Cycle Wellness
- Record period start and end dates.
- Track menstrual flow and symptoms.
- Maintain cycle history.
- Edit and manage cycle records.

### 4. Advanced Wellness Insights
- Holistic Wellness Index.
- Cross-wellness correlation analysis.
- Sleep, mood, activity and energy comparisons.
- Cycle-related wellness pattern analysis.
- Personalized rule-based observations.
- Historical trend comparisons.

### 5. Health Education Hub
- Browse women's health educational articles.
- Search educational resources.
- Bookmark articles for future reading.

### 6. Care Center
- Create and manage wellness reminders.
- Configure recurring reminders.
- Receive in-app notifications.
- Mark notifications as read.

### 7. Account & Security
- User registration and login.
- JWT-based authentication.
- Password encryption using BCrypt.
- Protected API endpoints.
- Profile management.
- Password updates.

---

## 🛠️ Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Lucide React
- Recharts
- Vite

### Backend
- Java
- Spring Boot
- Spring Security
- Spring Web
- Spring Data MongoDB
- JWT Authentication
- Maven
- Bean Validation

### Database
- MongoDB Atlas

### Development Tools
- Visual Studio Code
- Postman / REST API testing
- Git and GitHub

---

## ⚙️ Getting Started

### Prerequisites

- Java Development Kit compatible with the Maven project configuration.
- Node.js and npm.
- MongoDB Atlas account.
- Git (optional when using the GitHub website).

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/HerHarmony.git
cd HerHarmony
```

### 2. Configure Environment Variables

Configure the following environment variables before starting the backend:

```text
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Never commit actual credentials or secret values to GitHub.

### 3. Start the Backend

Open a terminal:

```bash
cd herharmony
```

On Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at:

`http://localhost:8080`

### 4. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

---

## 🔐 Security

HerHarmony implements JWT-based authentication to protect user-specific wellness information.

Security features include:

- JWT token generation and validation.
- Stateless authentication.
- Password hashing using BCrypt.
- Protected REST API endpoints.
- User-specific data access.
- Environment-based secret configuration.

---

## 📊 Analytics Approach

HerHarmony uses Java-based statistical calculations and stored MongoDB records to generate wellness insights.

The platform analyses recorded data to identify patterns and relationships between different wellness indicators.

These insights are informational and are not intended to replace professional medical advice or diagnosis.

---

## 🎨 Design Philosophy

HerHarmony follows an editorial-inspired visual direction with:

- A refined plum and parchment colour palette.
- Elegant typography.
- Minimal sidebar navigation.
- Section-based wellness experiences.
- A calm and accessible interface.

The design aims to make digital wellness tracking feel more personal and welcoming.

---

## 👩‍💻 Project Status

Core frontend and backend modules have been implemented and tested, including authentication, physical and mental wellness tracking, menstrual cycle management, advanced analytics, education and reminders.

## 💜 HerHarmony

**A World of Her Own.**

Bringing women's wellness into one connected digital experience.
