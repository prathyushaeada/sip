//siproutes
const express = require('express')
const router = express.Router()
const { createSip, getSip, processSip, getSipTransactionHistory } = require('../controllers/sipControllers.js')

router.post('/', createSip)
router.get('/:sipId', getSip)
router.post('/:sipId/process', processSip)
router.get('/:sipId/transactions', getSipTransactionHistory)

module.exports = router