const supabase = require('../supabase')

async function findFund(fundId) {
  const { data, error } = await supabase
    .from('mutual_funds')
    .select('*')
    .eq('fund_id', fundId)
    .single()
  if (error) return null
  return data
}

async function addFund(fund) {
  const { data, error } = await supabase
    .from('mutual_funds')
    .insert(fund)
    .select()
    .single()
  if (error) return null
  return data
}

async function getAllFunds() {
  const { data, error } = await supabase
    .from('mutual_funds')
    .select('*')
  if (error) return []
  return data
}

async function updateNav(fundId, newNav) {
  const { data, error } = await supabase
    .from('mutual_funds')
    .update({ nav: newNav, updated_at: new Date() })
    .eq('fund_id', fundId)
    .select()
    .single()
  if (error) return null
  return data
}

module.exports = { findFund, addFund, getAllFunds, updateNav }