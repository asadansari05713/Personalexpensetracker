# Personal Expense Tracker Pro 💰

A professional, fully offline-capable web application for tracking personal expenses with beautiful charts, reports, and a modern user interface.

![Expense Tracker Pro](https://img.shields.io/badge/Expense%20Tracker-Pro-blue?style=for-the-badge&logo=wallet)
![PWA Ready](https://img.shields.io/badge/PWA-Ready-green?style=for-the-badge&logo=pwa)
![Offline First](https://img.shields.io/badge/Offline-First-orange?style=for-the-badge&logo=cloud-off)

## ✨ Features

### 🎯 Core Functionality
- **Expense Management**: Add, edit, and delete expenses with detailed information
- **Category Organization**: Organize expenses into Food, Travel, Shopping, Bills, and Others
- **Priority Levels**: Set low, medium, or high priority for expenses
- **Multi-Currency Support**: Support for USD ($), Euro (€), and Indian Rupee (₹)
- **Date Tracking**: Automatic date tracking with customizable date picker

### 📊 Dashboard & Analytics
- **Summary Cards**: Total expenses, budget remaining, highest spending category, monthly average
- **Interactive Charts**: 
  - Doughnut chart for category distribution
  - Line chart for spending trends (7, 30, or 90 days)
- **Budget Monitoring**: Visual progress bar with warning thresholds
- **Real-time Updates**: Instant dashboard updates as you add expenses

### 🔒 Security & Privacy
- **Password Protection**: Secure login system with customizable password
- **Local Storage**: All data stored locally on your device
- **Offline First**: Works completely offline like a native mobile app
- **Data Privacy**: No data sent to external servers

### 📱 User Experience
- **Modern UI/UX**: Clean, professional design with smooth animations
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Dark/Light Mode**: Toggle between themes with automatic persistence
- **Smooth Animations**: CSS animations and transitions for better UX
- **Toast Notifications**: User-friendly feedback messages

### 🔧 Advanced Features
- **Search & Filter**: Find expenses by text, category, or date
- **Data Export**: Export to CSV format for backup and analysis
- **Data Import**: Import CSV files to restore or migrate data
- **PDF Reports**: Generate professional expense reports
- **Budget Settings**: Customizable monthly budget and warning thresholds
- **Quick Actions**: One-click expense entry for common categories

### 📱 Progressive Web App (PWA)
- **Installable**: Add to home screen on mobile and desktop
- **Offline Capable**: Works without internet connection
- **Service Worker**: Background sync and caching
- **Push Notifications**: Budget alerts and reminders
- **App-like Experience**: Native app feel in the browser

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No server or database setup required

### Installation

1. **Clone or Download**
   ```bash
   git clone https://github.com/yourusername/personal-expense-tracker.git
   cd personal-expense-tracker
   ```

2. **Open in Browser**
   - Simply open `index.html` in your web browser
   - Or serve using a local server for PWA features

3. **Local Server (Recommended for PWA)**
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   
   # Using PHP
   php -S localhost:8000
   ```

4. **Access the App**
   - Open `http://localhost:8000` in your browser
   - Default password: `admin123`

### First Time Setup
1. Enter the default password: `admin123`
2. Set your monthly budget in Budget Settings
3. Start adding your first expense
4. Customize categories and preferences as needed

## 📖 Usage Guide

### Adding Expenses
1. Click the **"Add Expense"** button
2. Fill in the expense details:
   - Date (defaults to today)
   - Amount and currency
   - Category with emoji icons
   - Priority level
   - Optional notes
3. Click **"Add Expense"** to save

### Managing Budget
1. Click **"Budget Settings"** in the navigation
2. Set your monthly budget amount
3. Choose your preferred currency
4. Set warning threshold percentage (default: 80%)
5. Save settings

### Viewing Analytics
- **Dashboard**: Overview of current month's spending
- **Category Chart**: Visual breakdown of expenses by category
- **Trend Chart**: Track spending patterns over time
- **Summary Cards**: Key metrics at a glance

### Data Management
- **Export CSV**: Download your expense data for backup
- **Import CSV**: Restore data from previous exports
- **Generate PDF**: Create professional expense reports
- **Search & Filter**: Find specific expenses quickly

## 🎨 Customization

### Themes
- **Light Mode**: Clean, professional appearance
- **Dark Mode**: Easy on the eyes for low-light environments
- **Automatic**: Theme preference is saved and restored

### Categories
- **Default Categories**: Food, Travel, Shopping, Bills, Others
- **Custom Icons**: Each category has a distinctive emoji icon
- **Quick Actions**: One-click expense entry for each category

### Currency Support
- **USD ($)**: United States Dollar
- **Euro (€)**: European Union
- **INR (₹)**: Indian Rupee

## 🔧 Technical Details

### Architecture
- **Frontend Only**: Pure HTML, CSS, and JavaScript
- **Local Storage**: Data persistence using browser localStorage
- **Service Worker**: Offline functionality and caching
- **Responsive Design**: Mobile-first approach with CSS Grid and Flexbox

### Technologies Used
- **HTML5**: Semantic markup and modern features
- **CSS3**: Custom properties, Grid, Flexbox, animations
- **JavaScript ES6+**: Classes, modules, async/await
- **Bootstrap 5**: Responsive components and utilities
- **Chart.js**: Interactive charts and visualizations
- **jsPDF**: PDF generation for reports

### Browser Support
- **Chrome**: 80+ (Full PWA support)
- **Firefox**: 75+ (Full PWA support)
- **Safari**: 13+ (Limited PWA support)
- **Edge**: 80+ (Full PWA support)

## 📱 PWA Features

### Installation
- **Mobile**: Add to home screen from browser menu
- **Desktop**: Install button in address bar
- **Automatic**: Prompts for installation on repeat visits

### Offline Capabilities
- **Full Offline**: Works without internet connection
- **Data Persistence**: All data stored locally
- **Background Sync**: Syncs when connection is restored
- **Offline Page**: Friendly offline experience

### App-like Features
- **Full Screen**: Immersive experience without browser UI
- **Splash Screen**: Professional app loading experience
- **App Icons**: High-quality icons for all devices
- **Shortcuts**: Quick access to common actions

## 🔒 Security Features

### Data Protection
- **Local Storage**: Data never leaves your device
- **Password Protection**: Secure access control
- **No External Calls**: Complete privacy and security
- **Offline Operation**: No internet required for core functions

### Privacy
- **No Tracking**: No analytics or user tracking
- **No Cloud Storage**: All data stays on your device
- **No Third Parties**: No external services or APIs
- **Complete Control**: You own and control your data

## 📊 Data Management

### Export Options
- **CSV Format**: Compatible with Excel, Google Sheets, and other tools
- **PDF Reports**: Professional expense summaries
- **Data Backup**: Regular exports for data safety

### Import Features
- **CSV Import**: Restore data from previous exports
- **Data Validation**: Automatic format checking
- **Merge Options**: Combine multiple data sources
- **Error Handling**: Graceful handling of import issues

## 🚀 Performance

### Optimization
- **Lazy Loading**: Charts and components load on demand
- **Efficient Storage**: Optimized localStorage usage
- **Smooth Animations**: 60fps animations with CSS transforms
- **Responsive Images**: Optimized for all device sizes

### Caching
- **Service Worker**: Intelligent resource caching
- **Offline First**: Works without internet connection
- **Fast Loading**: Instant app startup after first visit
- **Background Updates**: Updates in background when online

## 🤝 Contributing

We welcome contributions! Here's how you can help:

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Areas for Improvement
- Additional chart types
- More export formats
- Enhanced mobile experience
- Additional currency support
- Advanced analytics features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Bootstrap**: For responsive UI components
- **Chart.js**: For beautiful data visualizations
- **jsPDF**: For PDF report generation
- **Bootstrap Icons**: For consistent iconography
- **Inter Font**: For professional typography

## 📞 Support

### Getting Help
- **Documentation**: Check this README first
- **Issues**: Report bugs on GitHub Issues
- **Discussions**: Ask questions in GitHub Discussions
- **Wiki**: Check the project wiki for detailed guides

### Common Issues
- **PWA not installing**: Ensure you're using HTTPS or localhost
- **Data not saving**: Check browser localStorage support
- **Charts not loading**: Verify Chart.js is properly loaded
- **Offline not working**: Check service worker registration

## 🔮 Future Roadmap

### Planned Features
- **Cloud Sync**: Optional cloud backup and sync
- **Advanced Analytics**: Machine learning insights
- **Budget Templates**: Pre-configured budget categories
- **Receipt Scanning**: OCR for receipt processing
- **Multi-User**: Family and team expense sharing
- **API Integration**: Bank account and credit card sync

### Version History
- **v1.0.0**: Initial release with core features
- **v1.1.0**: Enhanced PWA capabilities
- **v1.2.0**: Advanced analytics and reporting
- **v2.0.0**: Cloud sync and collaboration features

---

**Made with ❤️ for better financial management**

*Personal Expense Tracker Pro - Your financial companion, always ready to help you stay on budget.*
