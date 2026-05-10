const supabase = require('../supabase')

async function findInvestor(investorId) {
  const { data, error } = await supabase
    .from('investors')
    .select('*')
    .eq('investor_id', investorId)
    .single()
  if (error) return null
  return data
}

async function addInvestor(investor) {
  const { data, error } = await supabase
    .from('investors')
    .insert(investor)
    .select()
    .single()
  if (error) return null
  return data
}

async function getAllInvestors() {
  const { data, error } = await supabase
    .from('investors')
    .select('*')
  if (error) return []
  return data
}

module.exports = { findInvestor, addInvestor, getAllInvestors }