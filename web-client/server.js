const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.static(__dirname));

// Serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log('🌐 Web Client running on http://localhost:' + PORT);
    console.log('📡 Connected to:');
    console.log('   - Billing Service: http://localhost:4001/graphql');
    console.log('   - Pharmacy Service: http://localhost:4002/graphql');
});
