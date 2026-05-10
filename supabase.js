const { createClient } = require('@supabase/supabase-js')

const supabase = createClient(
  'https://kgariicytosvigiuwcum.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtnYXJpaWN5dG9zdmlnaXV3Y3VtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg0MTc1NDEsImV4cCI6MjA5Mzk5MzU0MX0.sSK_iHQHh8I_D14lc6nmUe09D3u03M4SoX-gna1eS0s'
)

module.exports = supabase
