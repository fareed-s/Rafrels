// // filename: config/database.js

// const mongoose = require('mongoose');
// require('dotenv').config(); // ensure .env variables are loaded here as well

// // Optional: avoid deprecation warnings in new versions
// mongoose.set('strictQuery', false);

// const connectDB = async () => {
//     try {
//         // Connect using MongoDB Atlas connection string from .env
//         const conn = await mongoose.connect(process.env.MONGODB_URI, {
//             useNewUrlParser: true,
//             useUnifiedTopology: true,
//         });

//         console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
//     } catch (error) {
//         console.error('❌ Database connection error:', error.message);
//         process.exit(1); // stop app if DB connection fails
//     }
// };

// module.exports = connectDB;



// ***********************************************************


const mongoose = require('mongoose');
require('dotenv').config();

mongoose.set('strictQuery', false);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;

