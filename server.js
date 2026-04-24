const express = require('express');
const crypto = require('crypto');
const multer = require('multer'); // For file handling
const app = express();

// Configure Multer to store files in memory temporarily
const upload = multer({ storage: multer.memoryStorage() });

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

const n = 103951n; 
const s = 42n;      
const v = (s * s) % n;

app.get('/', (req, res) => {
    res.render('index', { step: 'login', message: null });
});

app.post('/verify', (req, res) => {
    const { r_val, e_val, y_val } = req.body;
    const x = (BigInt(r_val) ** 2n) % n;
    const y = BigInt(y_val);
    const e = BigInt(e_val);

    const leftSide = (y ** 2n) % n;
    const rightSide = (x * (v ** e)) % n;

    if (leftSide === rightSide) {
        res.render('index', { step: 'dashboard', message: "✅ Access Granted!" });
    } else {
        res.render('index', { step: 'login', message: "❌ Access Denied!" });
    }
});

// Updated Hash Route for real files
app.post('/hash', upload.single('fileInput'), (req, res) => {
    if (!req.file) {
        return res.render('index', { step: 'dashboard', message: "⚠️ No file uploaded!" });
    }

    const fileBuffer = req.file.buffer; // The actual binary data of the PDF/Image
    const md5 = crypto.createHash('md5').update(fileBuffer).digest('hex');
    const sha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    
    res.render('index', { 
        step: 'dashboard', 
        message: `File "${req.file.originalname}" Processed Successfully`, 
        hashes: { md5, sha256, filename: req.file.originalname } 
    });
});

app.listen(3000, () => console.log('Server running at http://localhost:3000'));