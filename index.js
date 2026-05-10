const express = require('express')
const app = express()
app.use(express.json())
app.use('/api/investors', require('./routes/investorRoutes.js'))
app.use('/api/funds', require('./routes/fundRoutes'))
app.use('/api/sips', require('./routes/sipRoutes'))
app.listen(8000,()=>{
    console.log("server is running")
})