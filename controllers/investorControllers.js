const { findInvestor, addInvestor, getAllInvestors } = require('../models/investorModels.js')
const supabase = require('../supabase')

// POST /api/investors
const createInvestor = async (request, response) => {
  const { name, email, pan, mobile } = request.body
  if (!name || !email || !pan || !mobile) {
    return response.json({ error: "not adequate data" })
  }

  const investors = await getAllInvestors()
  const investorId = "INV" + String(investors.length + 1).padStart(3, "0")

  const newInvestor = { investor_id: investorId, name, email, pan, mobile }
  const result = await addInvestor(newInvestor)
  response.json({ message: "Investor created", investor: result })
}

// GET /api/investors/:investorId
const getInvestor = async (request, response) => {
  const investor = await findInvestor(request.params.investorId)
  if (!investor) {
    return response.json({ error: "Investor not found" })
  }
  response.json(investor)
}

// GET /api/investors/:investorId/holdings
const getInvestorHoldings = async (req, res) => {
  const investor = await findInvestor(req.params.investorId)
  if (!investor) {
    return res.json({ error: "Investor not found" })
  }

  const { data: portfolios } = await supabase
    .from('portfolios')
    .select('*')
    .eq('investor_id', req.params.investorId)

  const holdingsSummary = []

  for (const portfolio of portfolios) {
    const { data: holdings } = await supabase
      .from('holdings')
      .select('*')
      .eq('portfolio_id', portfolio.portfolio_id)

    for (const holding of holdings) {
      const { data: fund } = await supabase
        .from('mutual_funds')
        .select('*')
        .eq('fund_id', holding.fund_id)
        .single()

      if (fund) {
        holdingsSummary.push({
          portfolioId: portfolio.portfolio_id,
          portfolioName: portfolio.name,
          fundId: holding.fund_id,
          fundName: fund.name,
          amc: fund.amc,
          units: holding.units,
          avgNav: holding.avg_nav,
          currentNav: fund.nav,
          currentValue: holding.units * fund.nav,
          gainLoss: (fund.nav - holding.avg_nav) * holding.units,
        })
      }
    }
  }

  res.json({ investorId: investor.investor_id, name: investor.name, holdings: holdingsSummary })
}

// GET /api/investors/:investorId/networth
const getInvestorNetworth = async (req, res) => {
  const investor = await findInvestor(req.params.investorId)
  if (!investor) {
    return res.json({ error: "Investor not found" })
  }

  const { data: portfolios } = await supabase
    .from('portfolios')
    .select('*')
    .eq('investor_id', req.params.investorId)

  let totalNetworth = 0
  let totalInvested = 0

  for (const portfolio of portfolios) {
    const { data: holdings } = await supabase
      .from('holdings')
      .select('*')
      .eq('portfolio_id', portfolio.portfolio_id)

    for (const holding of holdings) {
      const { data: fund } = await supabase
        .from('mutual_funds')
        .select('*')
        .eq('fund_id', holding.fund_id)
        .single()

      if (fund) {
        totalNetworth += holding.units * fund.nav
        totalInvested += holding.units * holding.avg_nav
      }
    }
  }

  res.json({
    investorId: investor.investor_id,
    name: investor.name,
    totalInvested: totalInvested.toFixed(2),
    currentNetworth: totalNetworth.toFixed(2),
    totalGainLoss: (totalNetworth - totalInvested).toFixed(2),
    returnPercentage: (((totalNetworth - totalInvested) / totalInvested) * 100).toFixed(2) + "%",
  })
}

module.exports = { createInvestor, getInvestor, getInvestorHoldings, getInvestorNetworth }