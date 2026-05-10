//fundRoutes
const express = require('express')
const router = express.Router()
const { createFund, getAllFunds, updateFundNav } = require('../controllers/fundControllers.js')

router.post('/', createFund)
router.get('/', getAllFunds)
router.put('/:fundId/nav', updateFundNav)

module.exports = router
