const { findFund, addFund, getAllFunds, updateNav } = require('../models/fundModel.js')

// POST /api/funds
const createFund = async (request, response) => {
  const { name, amc, category, nav } = request.body

  if (!name || !amc || !category || !nav) {
    return response.json({ error: "name, amc, category, nav are required" })
  }

  const funds = await getAllFunds()
  const fundId = "FUND" + String(funds.length + 1).padStart(3, "0")

  const newFund = { fund_id: fundId, name, amc, category, nav }
  const result = await addFund(newFund)
  response.json({ message: "Fund created", fund: result })
}

// GET /api/funds
const getAllFundsController = async (request, response) => {
  const funds = await getAllFunds()
  response.json(funds)
}

// PUT /api/funds/:fundId/nav
const updateFundNav = async (request, response) => {
  const { nav } = request.body

  if (!nav || isNaN(nav)) {
    return response.json({ error: "Valid nav value is required" })
  }

  const updated = await updateNav(request.params.fundId, parseFloat(nav))
  if (!updated) {
    return response.json({ error: "Fund not found" })
  }

  response.json({ message: "NAV updated successfully", fund: updated })
}

module.exports = { createFund, getAllFunds: getAllFundsController, updateFundNav }