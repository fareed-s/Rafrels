// Validation middleware for request data

const validateSignup = (req, res, next) => {
    const { fullName, email, password, phone } = req.body;

    if (!fullName || !email || !password || !phone) {
        return res.status(400).json({ 
            message: 'All fields are required: fullName, email, password, phone' 
        });
    }

    if (password.length < 6) {
        return res.status(400).json({ 
            message: 'Password must be at least 6 characters long' 
        });
    }

    if (!validateEmail(email)) {
        return res.status(400).json({ 
            message: 'Please provide a valid email address' 
        });
    }

    next();
};

const validateLogin = (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ 
            message: 'Email and password are required' 
        });
    }

    next();
};

const validateWithdrawal = (req, res, next) => {
    const { amount, method, accountNumber } = req.body;

    if (!amount || !method || !accountNumber) {
        return res.status(400).json({ 
            message: 'Amount, method, and account number are required' 
        });
    }

    if (amount < 1000) {
        return res.status(400).json({ 
            message: 'Minimum withdrawal amount is Rs. 1000' 
        });
    }

    next();
};

const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

module.exports = {
    validateSignup,
    validateLogin,
    validateWithdrawal
};