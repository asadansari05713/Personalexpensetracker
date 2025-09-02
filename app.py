from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify
from werkzeug.utils import secure_filename
from datetime import datetime
import os
import json
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
import requests
from decimal import Decimal, ROUND_HALF_UP

app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = 'your-secret-key-change-this-in-production'
app.config['DATABASE'] = 'expense_tracker.db'
app.config['DEVELOPMENT_MODE'] = True  # Set to False in production
app.config['EXCHANGE_RATE_API_KEY'] = 'your-api-key-here'  # Get from https://exchangerate-api.com/
app.config['EXCHANGE_RATE_BASE_URL'] = 'https://v6.exchangerate-api.com/v6'

# Database initialization
def init_db():
    try:
        conn = sqlite3.connect(app.config['DATABASE'])
        cur = conn.cursor()
        
        # Create users table
        cur.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                budget_settings TEXT,
                preferred_currency TEXT DEFAULT 'USD',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create expenses table
        cur.execute('''
            CREATE TABLE IF NOT EXISTS expenses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                category TEXT NOT NULL,
                amount REAL NOT NULL,
                date TEXT NOT NULL,
                time TEXT NOT NULL,
                notes TEXT,
                currency TEXT DEFAULT 'USD',
                priority TEXT DEFAULT 'medium',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
        ''')
        
        # Ensure budget_settings column exists (for existing databases)
        try:
            cur.execute('ALTER TABLE users ADD COLUMN budget_settings TEXT')
            print("Added budget_settings column to users table")
        except sqlite3.OperationalError:
            # Column already exists
            pass
        
        # Ensure preferred_currency column exists (for existing databases)
        try:
            cur.execute('ALTER TABLE users ADD COLUMN preferred_currency TEXT DEFAULT "USD"')
            print("Added preferred_currency column to users table")
        except sqlite3.OperationalError:
            # Column already exists
            pass
        
        # Ensure avatar_url column exists (for existing databases)
        try:
            cur.execute('ALTER TABLE users ADD COLUMN avatar_url TEXT')
            print("Added avatar_url column to users table")
        except sqlite3.OperationalError:
            # Column already exists
            pass
        
        # Ensure time column exists (for existing databases)
        try:
            cur.execute('ALTER TABLE expenses ADD COLUMN time TEXT')
            print("Added time column to expenses table")
        except sqlite3.OperationalError:
            # Column already exists
            pass
        
        conn.commit()
        conn.close()
        print("Database tables created successfully!")
    except Exception as e:
        print(f"Database initialization error: {e}")

def get_db():
    conn = sqlite3.connect(app.config['DATABASE'])
    conn.row_factory = sqlite3.Row
    return conn

# Login required decorator
def login_required(f):
    def decorated_function(*args, **kwargs):
        if app.config.get('DEVELOPMENT_MODE', False):
            # In development mode, create a default user session if none exists
            if 'user_id' not in session:
                print("Development mode: Creating default user session")
                session['user_id'] = 1  # Default user ID
                session['user_name'] = 'Development User'
                session['user_email'] = 'dev@example.com'
            return f(*args, **kwargs)
        else:
            # Production mode: require proper authentication
            if 'user_id' not in session:
                return redirect(url_for('login'))
            return f(*args, **kwargs)
    decorated_function.__name__ = f.__name__
    return decorated_function

# Routes
@app.route('/')
def index():
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    return redirect(url_for('login'))

@app.route('/test-setup')
def test_setup():
    """Create a test user for development"""
    try:
        conn = get_db()
        cur = conn.cursor()
        
        # Check if test user exists
        cur.execute('SELECT id FROM users WHERE email = ?', ('test@example.com',))
        user = cur.fetchone()
        
        if not user:
            # Create test user
            hashed_password = generate_password_hash('password123')
            cur.execute('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', 
                       ('Test User', 'test@example.com', hashed_password))
            conn.commit()
            print("Test user created: test@example.com / password123")
        else:
            print("Test user already exists")
        
        conn.close()
        return jsonify({'message': 'Test setup complete. Use test@example.com / password123 to login.'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/test-session')
def test_session():
    """Test if sessions are working"""
    print(f"Test session route called. Current session: {session}")
    
    # Set a test value in session
    session['test_value'] = 'Hello from session!'
    session['timestamp'] = datetime.now().isoformat()
    
    print(f"Session after setting test values: {session}")
    
    return jsonify({
        'message': 'Session test',
        'session': dict(session),
        'session_keys': list(session.keys())
    })

@app.route('/debug-session')
def debug_session():
    """Debug current session state"""
    return jsonify({
        'session': dict(session),
        'user_id_in_session': 'user_id' in session,
        'session_keys': list(session.keys())
    })

@app.route('/login', methods=['GET', 'POST'])
def login():
    print(f"Login route called. Method: {request.method}")
    print(f"Current session before login: {session}")
    
    if request.method == 'POST':
        email = request.form['email']
        password = request.form['password']
        print(f"Login attempt for email: {email}")
        
        if not email or not password:
            flash('Please fill in all fields', 'error')
            return render_template('login.html')
        try:
            conn = get_db()
            cur = conn.cursor()
            cur.execute('SELECT * FROM users WHERE email = ?', (email,))
            user = cur.fetchone()
            conn.close()
            
            print(f"User found: {user is not None}")
            if user:
                print(f"User ID: {user['id']}, Name: {user['name']}")
            
            if user and check_password_hash(user['password'], password):
                print("Password check successful, setting session")
                session['user_id'] = user['id']
                session['user_name'] = user['name']
                session['user_email'] = user['email']
                session['user_avatar'] = user['avatar_url'] if 'avatar_url' in user.keys() else None
                print(f"Session after setting: {session}")
                flash('Login successful!', 'success')
                return redirect(url_for('dashboard'))
            else:
                print("Password check failed")
                flash('Invalid email or password', 'error')
        except Exception as e:
            print(f"Login error: {e}")
            flash('Login error. Please try again.', 'error')
    return render_template('login.html')

@app.route('/signup', methods=['GET', 'POST'])
def signup():
    if request.method == 'POST':
        name = request.form['name']
        email = request.form['email']
        password = request.form['password']
        confirm_password = request.form['confirm_password']
        if not name or not email or not password or not confirm_password:
            flash('Please fill in all fields', 'error')
            return render_template('signup.html')
        if password != confirm_password:
            flash('Passwords do not match', 'error')
            return render_template('signup.html')
        if len(password) < 6:
            flash('Password must be at least 6 characters long', 'error')
            return render_template('signup.html')
        try:
            conn = get_db()
            cur = conn.cursor()
            cur.execute('SELECT id FROM users WHERE email = ?', (email,))
            if cur.fetchone():
                flash('Email already registered', 'error')
                conn.close()
                return render_template('signup.html')
            
            hashed_password = generate_password_hash(password)
            cur.execute('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', 
                       (name, email, hashed_password))
            conn.commit()
            conn.close()
            flash('Account created successfully! Please login.', 'success')
            return redirect(url_for('login'))
        except Exception as e:
            flash('Registration error. Please try again.', 'error')
            print(f"Registration error: {e}")
    return render_template('signup.html')

@app.route('/dashboard')
@login_required
def dashboard():
    # Get user's budget settings from database or use defaults
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('SELECT budget_settings FROM users WHERE id = ?', (session['user_id'],))
        result = cur.fetchone()
        conn.close()
        
        if result and result['budget_settings']:
            budget_settings = json.loads(result['budget_settings'])
        else:
            budget_settings = {
                'monthly': 1000,
                'daily': 50,
                'currency': '$',
                'warning': 80
            }
    except:
        budget_settings = {
            'monthly': 1000,
            'daily': 50,
            'currency': '$',
            'warning': 80
        }
    
    return render_template('dashboard.html', budget_settings=budget_settings)

@app.route('/transactions')
@login_required
def transactions():
    return render_template('transactions.html')

@app.route('/analytics')
@login_required
def analytics():
    return render_template('analytics.html')

@app.route('/goals')
@login_required
def goals():
    return render_template('goals.html')

@app.route('/api/expenses', methods=['GET'])
@login_required
def get_expenses():
    print(f"GET /api/expenses called. Session: {session}")
    print(f"User ID in session: {session.get('user_id')}")
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('''
            SELECT id, category, amount, date, time, notes, currency, priority 
            FROM expenses 
            WHERE user_id = ? 
            ORDER BY date DESC, time DESC
        ''', (session['user_id'],))
        expenses = []
        for row in cur.fetchall():
            expenses.append({
                'id': row['id'], 'category': row['category'], 'amount': float(row['amount']),
                'date': row['date'], 'time': row['time'] or '', 'notes': row['notes'] or '',
                'currency': row['currency'], 'priority': row['priority']
            })
        conn.close()
        print(f"Returning {len(expenses)} expenses")
        return jsonify(expenses)
    except Exception as e:
        print(f"Error in get_expenses: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/expenses', methods=['POST'])
@login_required
def add_expense():
    print(f"POST /api/expenses called. Session: {session}")
    print(f"User ID in session: {session.get('user_id')}")
    print(f"Request data: {request.get_json()}")
    try:
        data = request.get_json()
        if not data.get('category') or not data.get('amount') or not data.get('date'):
            print("Missing required fields")
            return jsonify({'error': 'Missing required fields'}), 400
        try:
            amount = float(data['amount'])
            if amount <= 0:
                print("Invalid amount")
                return jsonify({'error': 'Amount must be greater than 0'}), 400
        except ValueError:
            print("Amount conversion error")
            return jsonify({'error': 'Invalid amount'}), 400
        
        # Capture current time in 12-hour format with AM/PM
        current_time = datetime.now().strftime('%I:%M %p')
        
        conn = get_db()
        cur = conn.cursor()
        cur.execute('''
            INSERT INTO expenses (user_id, category, amount, date, time, notes, currency, priority) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            session['user_id'], data['category'], amount, data['date'], current_time,
            data.get('notes', ''), data.get('currency', '$'), 'medium'
        ))
        conn.commit()
        expense_id = cur.lastrowid
        conn.close()
        print(f"Expense added successfully with ID: {expense_id}")
        return jsonify({'id': expense_id, 'message': 'Expense added successfully'}), 201
    except Exception as e:
        print(f"Error in add_expense: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/expenses/<int:expense_id>', methods=['PUT'])
@login_required
def update_expense(expense_id):
    try:
        data = request.get_json()
        conn = get_db()
        cur = conn.cursor()
        cur.execute('SELECT user_id FROM expenses WHERE id = ?', (expense_id,))
        expense = cur.fetchone()
        if not expense or expense['user_id'] != session['user_id']:
            conn.close()
            return jsonify({'error': 'Expense not found'}), 404
        if not data.get('category') or not data.get('amount') or not data.get('date'):
            return jsonify({'error': 'Missing required fields'}), 400
        try:
            amount = float(data['amount'])
            if amount <= 0:
                return jsonify({'error': 'Amount must be greater than 0'}), 400
        except ValueError:
            return jsonify({'error': 'Invalid amount'}), 400
        cur.execute('''
            UPDATE expenses 
            SET category = ?, amount = ?, date = ?, notes = ?, currency = ?, priority = ? 
            WHERE id = ? AND user_id = ?
        ''', (
            data['category'], amount, data['date'], data.get('notes', ''),
            data.get('currency', '$'), 'medium',
            expense_id, session['user_id']
        ))
        conn.commit()
        conn.close()
        return jsonify({'message': 'Expense updated successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/expenses/<int:expense_id>', methods=['DELETE'])
@login_required
def delete_expense(expense_id):
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('SELECT user_id FROM expenses WHERE id = ?', (expense_id,))
        expense = cur.fetchone()
        if not expense or expense['user_id'] != session['user_id']:
            conn.close()
            return jsonify({'error': 'Expense not found'}), 404
        cur.execute('DELETE FROM expenses WHERE id = ? AND user_id = ?', 
                   (expense_id, session['user_id']))
        conn.commit()
        conn.close()
        return jsonify({'message': 'Expense deleted successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/expenses/summary')
@login_required
def get_expense_summary():
    try:
        conn = get_db()
        cur = conn.cursor()
        current_month = datetime.now().strftime('%Y-%m')
        cur.execute('''
            SELECT 
                SUM(amount) as total, COUNT(*) as count, category, AVG(amount) as avg_amount
            FROM expenses 
            WHERE user_id = ? AND substr(date, 1, 7) = ?
            GROUP BY category
            ORDER BY total DESC
        ''', (session['user_id'], current_month))
        summary = {'total': 0, 'count': 0, 'categories': {}, 'highest_category': None}
        for row in cur.fetchall():
            total, count, category, avg_amount = row
            summary['total'] += float(total)
            summary['count'] += count
            summary['categories'][category] = {'total': float(total), 'count': count, 'average': float(avg_amount)}
        if summary['categories']:
            summary['highest_category'] = max(summary['categories'].items(), key=lambda x: x[1]['total'])
        conn.close()
        return jsonify(summary)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/expenses/export')
@login_required
def export_expenses():
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('''
            SELECT date, time, category, amount, currency, priority, notes 
            FROM expenses 
            WHERE user_id = ? 
            ORDER BY date DESC, time DESC
        ''', (session['user_id'],))
        expenses = []
        for row in cur.fetchall():
            expenses.append({
                'date': row['date'], 'time': row['time'] or '', 'category': row['category'], 'amount': float(row['amount']),
                'currency': row['currency'], 'priority': row['priority'], 'notes': row['notes'] or ''
            })
        conn.close()
        return jsonify(expenses)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/budget-suggestions')
@login_required
def get_budget_suggestions():
    try:
        # Get last month's expenses
        from datetime import datetime, timedelta
        today = datetime.now()
        last_month = today.replace(day=1) - timedelta(days=1)
        last_month_start = last_month.replace(day=1)
        last_month_end = today.replace(day=1) - timedelta(days=1)
        
        conn = get_db()
        cur = conn.cursor()
        cur.execute('''
            SELECT category, SUM(amount) as total, COUNT(*) as count, AVG(amount) as avg_amount
            FROM expenses 
            WHERE user_id = ? AND date BETWEEN ? AND ?
            GROUP BY category
            ORDER BY total DESC
        ''', (session['user_id'], last_month_start.strftime('%Y-%m-%d'), last_month_end.strftime('%Y-%m-%d')))
        
        suggestions = []
        total_spent = 0
        
        for row in cur.fetchall():
            category, total, count, avg_amount = row
            total_spent += float(total)
            suggestions.append({
                'category': category,
                'last_month_total': float(total),
                'count': count,
                'average': float(avg_amount)
            })
        
        conn.close()
        
        # Calculate percentage-based suggestions
        if total_spent > 0:
            for suggestion in suggestions:
                percentage = (suggestion['last_month_total'] / total_spent) * 100
                suggestion['percentage'] = round(percentage, 1)
                suggestion['suggested_budget'] = round(percentage / 100 * 1000, 2)  # Based on 1000 default budget
        
        return jsonify({
            'suggestions': suggestions,
            'last_month_total': total_spent,
            'categories_count': len(suggestions)
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/budget-settings', methods=['GET', 'POST'])
@login_required
def budget_settings():
    if request.method == 'GET':
        try:
            print(f"Getting budget settings for user {session['user_id']}")
            conn = get_db()
            cur = conn.cursor()
            cur.execute('SELECT budget_settings, preferred_currency FROM users WHERE id = ?', (session['user_id'],))
            result = cur.fetchone()
            conn.close()
            
            print(f"Budget settings result: {result}")
            
            if result and result['budget_settings']:
                try:
                    settings = json.loads(result['budget_settings'])
                    print(f"Parsed settings: {settings}")
                    # Add preferred currency to settings
                    settings['preferred_currency'] = result['preferred_currency'] or 'USD'
                    return jsonify(settings)
                except json.JSONDecodeError as e:
                    print(f"JSON decode error: {e}")
                    # Return default settings if JSON is corrupted
                    return jsonify({
                        'monthly': 1000,
                        'daily': 50,
                        'currency': '$',
                        'warning': 80,
                        'preferred_currency': result['preferred_currency'] or 'USD'
                    })
            else:
                print("No budget settings found, returning defaults")
                return jsonify({
                    'monthly': 1000,
                    'daily': 50,
                    'currency': '$',
                    'warning': 80,
                    'preferred_currency': result['preferred_currency'] or 'USD'
                })
        except Exception as e:
            print(f"Error in budget settings GET: {e}")
            return jsonify({'error': str(e)}), 500
    
    elif request.method == 'POST':
        try:
            print(f"Updating budget settings for user {session['user_id']}")
            data = request.get_json()
            print(f"Received data: {data}")
            
            budget_settings = {
                'monthly': float(data.get('monthly', 1000)),
                'daily': float(data.get('daily', 50)),
                'currency': data.get('currency', '$'),
                'warning': float(data.get('warning', 80))
            }
            
            print(f"Processed settings: {budget_settings}")
            
            conn = get_db()
            cur = conn.cursor()
            cur.execute('UPDATE users SET budget_settings = ? WHERE id = ?', 
                       (json.dumps(budget_settings), session['user_id']))
            conn.commit()
            conn.close()
            
            print("Budget settings updated successfully")
            return jsonify({'message': 'Budget settings saved successfully'})
        except Exception as e:
            print(f"Error in budget settings POST: {e}")
            return jsonify({'error': str(e)}), 500

# New API routes for currency conversion and enhanced search
@app.route('/api/currency/rates')
@login_required
def get_currency_rates():
    """Get available currencies and exchange rates"""
    try:
        base_currency = request.args.get('base', 'USD')
        rates = get_exchange_rates(base_currency)
        
        # Get user's preferred currency
        user_currency = get_user_preferred_currency(session['user_id'])
        
        return jsonify({
            'base_currency': base_currency,
            'rates': rates,
            'user_preferred_currency': user_currency,
            'available_currencies': list(rates.keys())
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/currency/convert')
@login_required
def convert_currency_api():
    """Convert amount between currencies"""
    try:
        amount = float(request.args.get('amount', 0))
        from_currency = request.args.get('from', 'USD')
        to_currency = request.args.get('to', 'USD')
        
        converted_amount = convert_currency(amount, from_currency, to_currency)
        
        return jsonify({
            'original_amount': amount,
            'original_currency': from_currency,
            'converted_amount': converted_amount,
            'target_currency': to_currency,
            'exchange_rate': converted_amount / amount if amount > 0 else 0
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/currency/preference', methods=['GET', 'POST'])
@login_required
def currency_preference():
    """Get or update user's preferred currency"""
    if request.method == 'GET':
        try:
            currency = get_user_preferred_currency(session['user_id'])
            return jsonify({'preferred_currency': currency})
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    elif request.method == 'POST':
        try:
            data = request.get_json()
            currency = data.get('currency', 'USD')
            
            if update_user_currency_preference(session['user_id'], currency):
                return jsonify({'message': 'Currency preference updated successfully'})
            else:
                return jsonify({'error': 'Failed to update currency preference'}), 500
        except Exception as e:
            return jsonify({'error': str(e)}), 500

@app.route('/api/expenses/search')
@login_required
def search_expenses():
    """Enhanced search with advanced filters"""
    try:
        # Get search parameters
        search_term = request.args.get('q', '').strip()
        category_filter = request.args.get('category', '').strip()
        date_from = request.args.get('date_from', '').strip()
        date_to = request.args.get('date_to', '').strip()
        amount_min = request.args.get('amount_min', '').strip()
        amount_max = request.args.get('amount_max', '').strip()
        currency_filter = request.args.get('currency', '').strip()
        # Build the query
        query = '''
            SELECT id, category, amount, date, notes, currency, priority 
            FROM expenses 
            WHERE user_id = ?
        '''
        params = [session['user_id']]
        
        # Add search conditions
        conditions = []
        
        if search_term:
            conditions.append('''
                (category LIKE ? OR notes LIKE ? OR CAST(amount AS TEXT) LIKE ?)
            ''')
            search_pattern = f'%{search_term}%'
            params.extend([search_pattern, search_pattern, search_pattern])
        
        if category_filter:
            conditions.append('category = ?')
            params.append(category_filter)
        
        if date_from:
            conditions.append('date >= ?')
            params.append(date_from)
        
        if date_to:
            conditions.append('date <= ?')
            params.append(date_to)
        
        if amount_min:
            try:
                amount_min_val = float(amount_min)
                conditions.append('amount >= ?')
                params.append(amount_min_val)
            except ValueError:
                pass
        
        if amount_max:
            try:
                amount_max_val = float(amount_max)
                conditions.append('amount <= ?')
                params.append(amount_max_val)
            except ValueError:
                pass
        
        if currency_filter:
            conditions.append('currency = ?')
            params.append(currency_filter)
        
        # Add conditions to query
        if conditions:
            query += ' AND ' + ' AND '.join(conditions)
        
        query += ' ORDER BY date DESC, time DESC'
        
        # Execute query
        conn = get_db()
        cur = conn.cursor()
        cur.execute(query, params)
        
        expenses = []
        for row in cur.fetchall():
            expenses.append({
                'id': row['id'], 
                'category': row['category'], 
                'amount': float(row['amount']),
                'date': row['date'], 
                'notes': row['notes'] or '',
                'currency': row['currency'], 
                'priority': row['priority']
            })
        
        conn.close()
        
        # Convert to user's preferred currency if needed
        user_currency = get_user_preferred_currency(session['user_id'])
        if user_currency != 'USD':
            for expense in expenses:
                if expense['currency'] != user_currency:
                    expense['converted_amount'] = convert_currency(
                        expense['amount'], 
                        expense['currency'], 
                        user_currency
                    )
                    expense['converted_currency'] = user_currency
        
        return jsonify({
            'expenses': expenses,
            'total_count': len(expenses),
            'search_params': {
                'search_term': search_term,
                'category_filter': category_filter,
                'date_from': date_from,
                'date_to': date_to,
                'amount_min': amount_min,
                'amount_max': amount_max,
                'currency_filter': currency_filter
            }
        })
        
    except Exception as e:
        print(f"Search error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/expenses/categories')
@login_required
def get_expense_categories():
    """Get all unique categories for the user"""
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('''
            SELECT DISTINCT category 
            FROM expenses 
            WHERE user_id = ? 
            ORDER BY category
        ''', (session['user_id'],))
        
        categories = [row['category'] for row in cur.fetchall()]
        conn.close()
        
        return jsonify({'categories': categories})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/expenses/currencies')
@login_required
def get_expense_currencies():
    """Get all unique currencies used by the user"""
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('''
            SELECT DISTINCT currency 
            FROM expenses 
            WHERE user_id = ? 
            ORDER BY currency
        ''', (session['user_id'],))
        
        currencies = [row['currency'] for row in cur.fetchall()]
        conn.close()
        
        return jsonify({'currencies': currencies})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/logout')
def logout():
    session.clear()
    flash('Logged out successfully', 'success')
    return redirect(url_for('login'))



# Currency conversion functions
def get_exchange_rates(base_currency='USD'):
    """Get real-time exchange rates from the API"""
    try:
        if app.config['EXCHANGE_RATE_API_KEY'] == 'your-api-key-here':
            # Return mock rates for development/testing
            return {
                'USD': 1.0,
                'EUR': 0.85,
                'GBP': 0.73,
                'JPY': 110.0,
                'CAD': 1.25,
                'AUD': 1.35,
                'CHF': 0.92,
                'CNY': 6.45,
                'INR': 74.5,
                'BRL': 5.2,
                'MXN': 20.0,
                'SGD': 1.35,
                'HKD': 7.75,
                'NZD': 1.4,
                'SEK': 8.5,
                'NOK': 8.7,
                'DKK': 6.3,
                'PLN': 3.8,
                'CZK': 21.5,
                'HUF': 300.0
            }
        
        url = f"{app.config['EXCHANGE_RATE_BASE_URL']}/{app.config['EXCHANGE_RATE_API_KEY']}/latest/{base_currency}"
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        
        data = response.json()
        if data['result'] == 'success':
            return data['conversion_rates']
        else:
            raise Exception(f"API error: {data.get('error-type', 'Unknown error')}")
            
    except requests.RequestException as e:
        print(f"Exchange rate API request failed: {e}")
        # Return mock rates as fallback
        return get_exchange_rates_fallback()
    except Exception as e:
        print(f"Exchange rate error: {e}")
        return get_exchange_rates_fallback()

def get_exchange_rates_fallback():
    """Fallback exchange rates when API is unavailable"""
    return {
        'USD': 1.0,
        'EUR': 0.85,
        'GBP': 0.73,
        'JPY': 110.0,
        'CAD': 1.25,
        'AUD': 1.35,
        'CHF': 0.92,
        'CNY': 6.45,
        'INR': 74.5,
        'BRL': 5.2,
        'MXN': 20.0,
        'SGD': 1.35,
        'HKD': 7.75,
        'NZD': 1.4,
        'SEK': 8.5,
        'NOK': 8.7,
        'DKK': 6.3,
        'PLN': 3.8,
        'CZK': 21.5,
        'HUF': 300.0
    }

def convert_currency(amount, from_currency, to_currency):
    """Convert amount from one currency to another"""
    try:
        print(f"Converting {amount} from {from_currency} to {to_currency}")
        
        if from_currency == to_currency:
            return float(amount)
        
        # Get exchange rates (all rates are relative to USD)
        rates = get_exchange_rates('USD')
        print(f"Exchange rates: {rates}")
        
        if from_currency in rates and to_currency in rates:
            # Use the correct conversion formula: (originalAmount / rates[originalCurrency]) * rates[preferredCurrency]
            converted = (float(amount) / rates[from_currency]) * rates[to_currency]
            # Round to 2 decimal places
            result = round(converted, 2)
            print(f"Conversion: {amount} {from_currency} -> {result} {to_currency}")
            print(f"Formula: ({amount} / {rates[from_currency]}) * {rates[to_currency]} = {result}")
            return result
        else:
            print(f"Currency {from_currency} or {to_currency} not found in exchange rates")
            return float(amount)
    except Exception as e:
        print(f"Currency conversion error: {e}")
        return float(amount)

def get_user_preferred_currency(user_id):
    """Get user's preferred currency from database"""
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('SELECT preferred_currency FROM users WHERE id = ?', (user_id,))
        result = cur.fetchone()
        conn.close()
        
        if result and result['preferred_currency']:
            return result['preferred_currency']
        return 'USD'  # Default currency
    except Exception as e:
        print(f"Error getting user currency: {e}")
        return 'USD'

def update_user_currency_preference(user_id, currency):
    """Update user's preferred currency"""
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute('UPDATE users SET preferred_currency = ? WHERE id = ?', (currency, user_id))
        conn.commit()
        conn.close()
        return True
    except Exception as e:
        print(f"Error updating user currency: {e}")
        return False

if __name__ == '__main__':
    with app.app_context():
        init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
