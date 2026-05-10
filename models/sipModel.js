const supabase = require('../supabase')

async function findSip(sipId) {
  const { data, error } = await supabase
    .from('sips')
    .select('*')
    .eq('sip_id', sipId)
    .single()
  if (error) return null
  return data
}

async function addSip(sip) {
  const { data, error } = await supabase
    .from('sips')
    .insert(sip)
    .select()
    .single()
  if (error) return null
  return data
}

async function getAllSips() {
  const { data, error } = await supabase
    .from('sips')
    .select('*')
  if (error) return []
  return data
}

async function getSipTransactions(sipId) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('sip_id', sipId)
  if (error) return []
  return data
}

async function addTransaction(transaction) {
  const { data, error } = await supabase
    .from('transactions')
    .insert(transaction)
    .select()
    .single()
  if (error) return null
  return data
}

async function getAllTransactions() {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
  if (error) return []
  return data
}

module.exports = { findSip, addSip, getAllSips, getSipTransactions, addTransaction, getAllTransactions }