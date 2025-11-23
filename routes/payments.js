const express = require('express');
const router = express.Router();


router.get('/config', (req, res) => {
  res.json({
    jazzcash: { merchantId: process.env.JAZZCASH_MERCHANT_ID || null },
    easypaisa: { storeId: process.env.EASYPAISA_STORE_ID || null },
    nayapay: { merchantId: process.env.NAYAPAY_MERCHANT_ID || null }
  });
});

module.exports = router;
