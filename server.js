import './src/config/env.js';
import app from './app.js';
import connectDB from './src/config/db.js';

// Connect Database
connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
