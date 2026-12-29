# Job Application Tracker

A web-based Job Application Tracker built with Java, Spring Boot, MySQL, and JavaScript. The application allows candidates to browse job listings, apply for jobs, manage their applications, and track their application progress. Administrators can manage job postings through an admin panel.

## Features

### Candidate
- Register and log in securely.
- Browse available job listings.
- Search jobs by title, company, and location.
- Apply for available jobs.
- Track and update application statuses.
- View application statistics.
- Manage profile and upload a resume.

### Admin
- Access a dedicated admin panel.
- Create new job listings.
- Edit existing job details.
- Activate or deactivate job listings.
- Delete job listings.

## Screenshots

### Login Page
![Login Page](screenshots/login.png)

### Job Listings
![Job Listings](screenshots/job-listings.png)

### Candidate Dashboard
![Candidate Dashboard](screenshots/candidate-dashboard.png)

### Application Tracking
![Application Tracking](screenshots/application-tracking.png)

### Admin Navigation
![Admin Navigation](screenshots/admin-navigation.png)

### Admin Job Creation
![Admin Job Creation](screenshots/admin-job-creation.png)

### Admin Job Management
![Admin Job Management](screenshots/admin-job-management.png)

## Technologies Used

- **Backend:** Java 21, Spring Boot 4.2.0
- **Frontend:** HTML, CSS, JavaScript
- **Database:** MySQL
- **ORM:** Spring Data JPA, Hibernate
- **Security:** Spring Security
- **Build Tool:** Maven

## Project Structure

```text
job-application-tracker/
├── src/
│   ├── main/
│   │   ├── java/com/example/job_application_tracker/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   ├── service/
│   │   │   └── JobApplicationTrackerApplication.java
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── css/
│   │       │   ├── js/
│   │       │   └── html/
│   │       └── application.properties
│   └── test/
├── screenshots/
├── .gitignore
├── mvnw
├── mvnw.cmd
└── pom.xml
```

## Database Configuration

1. Install MySQL and make sure the MySQL server is running.
2. Create the database:

```sql
CREATE DATABASE job_tracker;
```

3. Configure your MySQL password using the `DB_PASSWORD` environment variable.

For Windows PowerShell:

```powershell
$env:DB_PASSWORD="your_mysql_password"
```

Replace `your_mysql_password` with your actual MySQL password.

The application uses the following database configuration:

- Database: `job_tracker`
- Username: `root`
- Port: `3306`

## Installation and Setup

### Prerequisites

- Java 21
- MySQL
- Git

### Steps

1. Clone the repository:

```bash
git clone https://github.com/imrana-06/job-application-tracker.git
```

2. Navigate to the project directory:

```bash
cd job-application-tracker
```

3. Set the `DB_PASSWORD` environment variable as described in the Database Configuration section.

4. Run the application using Maven Wrapper:

```powershell
.\mvnw.cmd spring-boot:run
```

5. Open the application in your browser:

```text
http://localhost:8082/login.html
```

## Security Features

- Passwords are hashed using BCrypt.
- Session-based authentication with Spring Security.
- Role-based access control for Candidates and Admins.
- CSRF protection for secured requests.
- Candidates can access and manage only their own applications.
- Resume uploads are validated for file type, size, and content.

## Notes

- The application runs locally on port `8082`.
- Resume files are stored in the local `uploads/resumes/` directory.
- The `DB_PASSWORD` environment variable must be configured before starting the application.
- Registration creates Candidate accounts. Admin access requires an appropriately configured Admin account.

## Disclaimer

- This project is developed for learning and portfolio demonstration purposes.
- Company names and job listings are used as sample data only.
- The project is not affiliated with or endorsed by any of the companies mentioned.
