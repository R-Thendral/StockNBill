require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const MySQLStore = require('express-mysql-session')(session);
const db = require('./config/db');
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const supplierRoutes = require('./routes/suppliers');
const inventoryRoutes = require('./routes/inventory');
const billingRoutes = require('./routes/billing');
const salesRoutes = require('./routes/sales');
const reportRoutes = require('./routes/reports');
const userRoutes = require('./routes/users');
const { requireLogin } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 4000;

const sessionStore = new MySQLStore({}, db);

app.use(cors({ origin: ['http://localhost:4000'], credentials: true }));
app.use(cookieParser());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'stocknbill_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 8 * 60 * 60 * 1000 },
    store: sessionStore
  })
);

app.use(express.static(path.join(__dirname, '..', 'client')));
app.use('/api/auth', authRoutes);
app.use('/api/products', requireLogin, productRoutes);
app.use('/api/categories', requireLogin, categoryRoutes);
app.use('/api/suppliers', requireLogin, supplierRoutes);
app.use('/api/inventory', requireLogin, inventoryRoutes);
app.use('/api/billing', requireLogin, billingRoutes);
app.use('/api/sales', requireLogin, salesRoutes);
app.use('/api/reports', requireLogin, reportRoutes);
app.use('/api/users', requireLogin, userRoutes);

app.get('/health', (req, res) => res.send({ status: 'ok' }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error', details: err.message });
});

app.listen(PORT, () => {
  console.log(`StockNBill server started on port ${PORT}`);
});
