# Weight Loss Tracker - Mobile App

A beautiful, cross-platform mobile app for iOS and Android that helps you track your weight loss progress and stay motivated with friends!

## Features

### 🏠 Home Screen - Daily Weight Tracking
- **Quick Weight Entry**: Add your daily weight with a simple, intuitive interface
- **Live Statistics**: See your current weight, trend weight, total change, and distance to goal
- **Smart Milestones**: Visual indicators for your next milestone to keep you motivated
- **Recent Entries**: Quick view of your weight history

### 📊 Progress Screen - Visual Analytics
- **Interactive Charts**: Beautiful line graphs showing your actual weight vs. trend weight
  - Trend weight uses a 7-day moving average to smooth out daily fluctuations (inspired by Happy Scale)
- **Time Range Filters**: View progress over 7, 30, 90 days, or all time
- **Statistics Dashboard**: See your highest, lowest, and average weights
- **30-Day Predictions**: AI-powered predictions show where you'll be in 30 days based on current trends
- **Goal Progress Bar**: Visual representation of your journey from start weight to target weight
- **BMI Integration**: Real-time BMI calculations with health category indicators

### 👥 Friends Screen - Social Tracking (NEW!)
- **Add Friends**: Build a support network by adding friends
- **Track Their Progress**: Add and monitor weight entries for your friends
- **Comparative Stats**: See each friend's current weight, total change, and distance to goal
- **Recent Activity**: View recent entries for each friend to stay connected
- **Motivational Support**: Celebrate successes together!

### 👤 Profile Screen - Goal Management
- **Personal Information**: Set your name, height, start weight, and target weight
- **BMI Calculator**: Real-time BMI calculation with health category indicators
  - Underweight (< 18.5)
  - Normal (18.5 - 24.9)
  - Overweight (25 - 29.9)
  - Obese (≥ 30)
- **Milestone System**: Break your big goal into smaller, achievable milestones
- **Progress Statistics**: View total entries, latest entry date, and overall progress

## Technology Stack

- **Framework**: React Native with Expo
- **Navigation**: React Navigation (bottom tabs + stack)
- **Charts**: react-native-chart-kit for beautiful data visualizations
- **Storage**: AsyncStorage for persistent local data
- **UI**: Custom components with Expo Linear Gradient for beautiful gradients
- **Icons**: Ionicons from Expo vector icons

## Key Algorithms

### Moving Average Trend
The app calculates a 7-day moving average to show your true weight trend, filtering out daily fluctuations caused by:
- Water retention
- Sodium intake
- Time of day
- Hormonal changes

### Predictive Analytics
Based on your recent trend (last 7 entries), the app predicts:
- Where you'll be in 30 days
- Your weekly rate of change
- Estimated time to reach your goal

## Design Philosophy

Inspired by the award-winning Happy Scale app, this app features:
- **Colorful gradients**: Purple and indigo themes for a modern, appealing look
- **Card-based UI**: Clean, organized information in easily digestible cards
- **Motivational design**: Positive reinforcement with milestones and progress indicators
- **Smooth animations**: Fluid transitions between screens
- **Intuitive navigation**: Bottom tab bar for quick access to all features

## Getting Started

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   # For iOS
   npm run ios

   # For Android
   npm run android

   # For Web
   npm run web
   ```

### First Use

1. **Set Up Your Profile**: Go to the Profile tab and enter:
   - Your name
   - Height (for BMI calculations)
   - Starting weight
   - Target weight

2. **Add Milestones**: Set smaller goals between your start and target weight

3. **Log Your First Weight**: Go to the Home tab and enter your current weight

4. **Add Friends**: Go to the Friends tab to add friends and start tracking together!

## Data Storage

All data is stored locally on your device using AsyncStorage:
- Weight entries
- Friend information
- Profile settings
- Milestones

Your data never leaves your device - complete privacy!

## Social Features

Unlike Happy Scale, this app includes social tracking:
- Add unlimited friends
- Track each friend's weight loss journey
- View comparative statistics
- Build a supportive community

## Future Enhancements

Potential features for future releases:
- Cloud sync across devices
- Photo progress tracking
- Body measurements tracking
- Nutrition and exercise logging
- Reminders and notifications
- Export data (CSV, PDF reports)
- Dark mode
- Custom themes
- Integration with fitness trackers (Apple Health, Google Fit)
- Group challenges and competitions

## Screenshots

### Home Screen
- Gradient header with quick weight entry
- Statistics cards showing current metrics
- Next milestone indicator
- Recent entries list

### Progress Screen
- Time range selector (7d, 30d, 90d, All)
- Interactive line chart with dual data series
- Statistics grid (highest, lowest, average, change)
- 30-day prediction card
- Goal progress bar with BMI info

### Friends Screen
- Colorful header with "Add Friend" button
- Friend cards with avatars
- Individual statistics for each friend
- Quick add weight functionality
- Recent entries preview

### Profile Screen
- Profile avatar and name
- Input fields for personal data
- BMI calculator with color-coded categories
- Milestone management
- Progress statistics summary

## License

MIT License - Feel free to use and modify!

## Credits

Inspired by the Happy Scale app by Jordan Hipwell
Built with ❤️ using React Native and Expo

---

**Start your weight loss journey today! Track your progress, stay motivated, and achieve your goals!** 🎉
