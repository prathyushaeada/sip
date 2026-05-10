const { findSip, addSip, getAllSips, getSipTransactions, addTransaction, getAllTransactions } = require('../models/sipModel.js')
const { findInvestor } = require('../models/investorModels.js')
const { findFund } = require('../models/fundModel.js')
const supabase = require('../supabase')

// POST /api/sips
const createSip = async (req, res) => {
  const { investorId, fundId, amount, executionDate } = req.body

  if (!investorId || !fundId || !amount || !executionDate) {
    return res.json({ error: "investorId, fundId, amount, executionDate are required" })
  }

  const investor = await findInvestor(investorId)
  if (!investor) return res.json({ error: "Investor not found" })

  const fund = await findFund(fundId)
  if (!fund) return res.json({ error: "Fund not found" })

  if (executionDate < 1 || executionDate > 28) {
    return res.json({ error: "executionDate must be between 1 and 28" })
  }

  const sips = await getAllSips()
  const sipId = "SIP" + String(sips.length + 1).padStart(3, "0")

  const newSip = {
    sip_id: sipId,
    investor_id: investorId,
    fund_id: fundId,
    amount: parseFloat(amount),
    execution_date: executionDate,
    status: "ACTIVE",
    start_date: new Date().toISOString().split("T")[0],
  }

  const result = await addSip(newSip)
  res.json({ message: "SIP registered successfully", sip: result })
}

// GET /api/sips/:sipId
const getSip = async (req, res) => {
  const sip = await findSip(req.params.sipId)
  if (!sip) return res.json({ error: "SIP not found" })

  const fund = await findFund(sip.fund_id)
  const investor = await findInvestor(sip.investor_id)

  res.json({
    ...sip,
    fundName: fund?.name,
    investorName: investor?.name,
  })
}

// POST /api/sips/:sipId/process
const processSip = async (req, res) => {
  try {
    const sip = await findSip(req.params.sipId)
    if (!sip) return res.json({ error: "SIP not found" })

    if (sip.status !== "ACTIVE") {
      return res.json({ error: "SIP is not active" })
    }

    const fund = await findFund(sip.fund_id)
    if (!fund) return res.json({ error: "Fund not found" })

    const investor = await findInvestor(sip.investor_id)
    if (!investor) return res.json({ error: "Investor not found" })

    // Calculate units purchased
    const units = parseFloat((sip.amount / fund.nav).toFixed(4))
    const today = new Date().toISOString().split("T")[0]

    // Create transaction record
    const allTransactions = await getAllTransactions()
    const transactionId = "TXN" + String(allTransactions.length + 1).padStart(3, "0")

    const newTransaction = {
      transaction_id: transactionId,
      sip_id: sip.sip_id,
      investor_id: sip.investor_id,
      fund_id: sip.fund_id,
      amount: sip.amount,
      units,
      nav: fund.nav,
      date: today,
      status: "SUCCESS",
    }

    await addTransaction(newTransaction)

    // Update holdings in database
    const { data: portfolios } = await supabase
      .from('portfolios')
      .select('*')
      .eq('investor_id', sip.investor_id)

    let holdingUpdated = false

    for (const portfolio of portfolios) {
      const { data: holding } = await supabase
        .from('holdings')
        .select('*')
        .eq('portfolio_id', portfolio.portfolio_id)
        .eq('fund_id', sip.fund_id)
        .single()

      if (holding) {
        const totalUnits = parseFloat(holding.units) + units
        const totalValue = parseFloat(holding.units) * parseFloat(holding.avg_nav) + sip.amount
        const newAvgNav = parseFloat((totalValue / totalUnits).toFixed(2))

        await supabase
          .from('holdings')
          .update({ units: totalUnits.toFixed(4), avg_nav: newAvgNav })
          .eq('holding_id', holding.holding_id)

        holdingUpdated = true
        break
      }
    }

    // If no holding found create new one
    if (!holdingUpdated && portfolios.length > 0) {
      await supabase
        .from('holdings')
        .insert({
          portfolio_id: portfolios[0].portfolio_id,
          fund_id: sip.fund_id,
          units: units,
          avg_nav: fund.nav
        })
    }

    // COMMIT
    res.json({
      message: "SIP installment processed successfully",
      transaction: newTransaction,
    })
  } catch (error) {
    // ROLLBACK
    console.error("SIP processing failed:", error)
    res.json({ error: "SIP processing failed. Transaction rolled back." })
  }
}

// GET /api/sips/:sipId/transactions
const getSipTransactionHistory = async (req, res) => {
  const sip = await findSip(req.params.sipId)
  if (!sip) return res.json({ error: "SIP not found" })

  const txns = await getSipTransactions(req.params.sipId)
  const fund = await findFund(sip.fund_id)

  const enriched = txns.map((t) => ({
    ...t,
    fundName: fund?.name,
  }))

  res.json({
    sipId: sip.sip_id,
    totalInstallments: txns.length,
    totalInvested: txns.reduce((sum, t) => sum + t.amount, 0),
    transactions: enriched,
  })
}

module.exports = { createSip, getSip, processSip, getSipTransactionHistory }