# Expense Tracker Pro - Flask Backend

A secure, full-stack personal expense tracker built with Flask, MySQL, and modern JavaScript.

## 🚀 Features

- **Secure Authentication**: Email/password registration and login with password hashing
- **User-Specific Data**: Each user can only see their own expenses
- **CRUD Operations**: Create, Read, Update, Delete expenses
- **Real-time Dashboard**: Live expense tracking and budget monitoring
- **Data Export/Import**: CSV export and import functionality
- **Responsive Design**: Mobile-friendly interface
- **Session Management**: Secure session handling
- **Input Validation**: Server-side and client-side validation

## 🛠️ Technology Stack

- **Backend**: Python Flask
- **Database**: MySQL
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **UI Framework**: Bootstrap 5
- **Authentication**: Werkzeug Security
- **Charts**: Chart.js

## 📋 Prerequisites

- Python 3.8+
- MySQL Server
- pip (Python package manager)

## 🚀 Installation & Setup

### 1. Clone/Download the Project
```bash
# If you have the project files, navigate to the project directory
cd "Personal Expense Tracker"
```

### 2. Install Python Dependencies
```bash
pip install -r requirements.txt
```

### 3. Set Up MySQL Database

#### Option A: Using MySQL Command Line
```bash
# Connect to MySQL as root
mysql -u root -p

# Run the database setup script
source database_setup.sql
```

#### Option B: Using MySQL Workbench
1. Open MySQL Workbench
2. Connect to your MySQL server
3. Open and execute the `database_setup.sql` file

### 4. Configure Database Connection

Edit `app.py` and update the MySQL configuration:
```python
app.config['MYSQL_HOST'] = 'localhost'
app.config['MYSQL_USER'] = 'root'  # Your MySQL username
app.config['MYSQL_PASSWORD'] = ''   # Your MySQL password
app.config['MYSQL_DB'] = 'expense_tracker'
```

### 5. Run the Application
```bash
python app.py
```

The application will be available at: `http://localhost:5000`

## 📁 Project Structure

```
Personal Expense Tracker/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── database_setup.sql     # Database schema
├── templates/            # HTML templates
│   ├── base.html         # Base template
│   ├── login.html        # Login page
│   ├── signup.html       # Registration page
│   └── dashboard.html    # Main dashboard
├── static/               # Static files
│   ├── css/
│   │   └── style.css     # Custom styles
│   └── js/
│       ├── main.js       # Main JavaScript logic
│       └── charts.js     # Chart functionality
└── README_FLASK.md       # This file
```

## 🔐 Security Features

- **Password Hashing**: Uses Werkzeug's `generate_password_hash` and `check_password_hash`
- **Session Management**: Secure Flask sessions
- **SQL Injection Protection**: Parameterized queries
- **Input Validation**: Server-side validation for all inputs
- **User Isolation**: Users can only access their own data

## 🎯 API Endpoints

### Authentication
- `GET /` - Redirects to login or dashboard
- `GET/POST /login` - Login page and authentication
- `GET/POST /signup` - Registration page and user creation
- `GET /logout` - Logout and session cleanup

### Dashboard
- `GET /dashboard` - Main dashboard (requires authentication)

### Expenses API
- `GET /api/expenses` - Get all expenses for current user
- `POST /api/expenses` - Add new expense
- `PUT /api/expenses/<id>` - Update existing expense
- `DELETE /api/expenses/<id>` - Delete expense
- `GET /api/expenses/summary` - Get expense summary
- `GET /api/expenses/export` - Export expenses as JSON

## 🎨 Frontend Features

- **Modern UI**: Clean, responsive design with Bootstrap 5
- **Real-time Updates**: Live dashboard updates
- **Interactive Charts**: Category distribution and spending trends
- **Search & Filter**: Real-time expense filtering
- **Modal Dialogs**: Add/edit expenses and budget settings
- **Toast Notifications**: User feedback messages
- **Dark/Light Theme**: Theme toggle functionality

## 🔧 Configuration

### Environment Variables (Optional)
You can set these environment variables for production:

```bash
export FLASK_SECRET_KEY="your-secret-key-here"
export MYSQL_HOST="localhost"
export MYSQL_USER="your-username"
export MYSQL_PASSWORD="your-password"
export MYSQL_DB="expense_tracker"
```

### Production Deployment
For production deployment:

1. Change the secret key in `app.py`
2. Use a production WSGI server (Gunicorn, uWSGI)
3. Set up a reverse proxy (Nginx)
4. Use environment variables for sensitive data
5. Enable HTTPS

## 🐛 Troubleshooting

### Common Issues

1. **MySQL Connection Error**
   - Verify MySQL is running
   - Check database credentials in `app.py`
   - Ensure database exists

2. **Module Not Found Errors**
   - Run `pip install -r requirements.txt`
   - Check Python version (3.8+ required)

3. **Permission Errors**
   - Ensure you have write permissions to the project directory
   - Check MySQL user permissions

4. **Port Already in Use**
   - Change the port in `app.py` (line: `app.run(debug=True, host='0.0.0.0', port=5000)`)
   - Or kill the process using port 5000

### Debug Mode
The application runs in debug mode by default. For production, set:
```python
app.run(debug=False, host='0.0.0.0', port=5000)
```

## 📊 Database Schema

### Users Table
- `id`: Primary key
- `name`: User's full name
- `email`: Unique email address
- `password`: Hashed password
- `created_at`: Account creation timestamp

### Expenses Table
- `id`: Primary key
- `user_id`: Foreign key to users table
- `category`: Expense category
- `amount`: Expense amount
- `date`: Expense date
- `notes`: Optional notes
- `currency`: Currency symbol
- `priority`: Priority level (low/medium/high)
- `created_at`: Record creation timestamp

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support

If you encounter any issues:

1. Check the troubleshooting section
2. Review the console logs
3. Verify database connectivity
4. Check browser console for JavaScript errors

## 🚀 Next Steps

Potential enhancements:
- Email verification
- Password reset functionality
- Recurring expenses
- Budget goals and alerts
- Expense categories management
- Data backup/restore
- Mobile app version
- Cloud deployment

