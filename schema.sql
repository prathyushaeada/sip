-- SIP Tracker Database Schema

-- 1. Investors table
CREATE TABLE investors (
  investor_id VARCHAR(10) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  pan VARCHAR(15) UNIQUE NOT NULL,
  mobile VARCHAR(15) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Mutual Funds table
CREATE TABLE mutual_funds (
  fund_id VARCHAR(10) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  amc VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  nav DECIMAL(10,2) NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. Portfolios table
CREATE TABLE portfolios (
  portfolio_id VARCHAR(10) PRIMARY KEY,
  investor_id VARCHAR(10) REFERENCES investors(investor_id),
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 4. Holdings table
CREATE TABLE holdings (
  holding_id SERIAL PRIMARY KEY,
  portfolio_id VARCHAR(10) REFERENCES portfolios(portfolio_id),
  fund_id VARCHAR(10) REFERENCES mutual_funds(fund_id),
  units DECIMAL(10,4) NOT NULL,
  avg_nav DECIMAL(10,2) NOT NULL
);

-- 5. SIPs table
CREATE TABLE sips (
  sip_id VARCHAR(10) PRIMARY KEY,
  investor_id VARCHAR(10) REFERENCES investors(investor_id),
  fund_id VARCHAR(10) REFERENCES mutual_funds(fund_id),
  amount DECIMAL(10,2) NOT NULL,
  execution_date INT NOT NULL,
  status VARCHAR(10) DEFAULT 'ACTIVE',
  start_date DATE DEFAULT CURRENT_DATE
);

-- 6. Transactions table
CREATE TABLE transactions (
  transaction_id VARCHAR(10) PRIMARY KEY,
  sip_id VARCHAR(10) REFERENCES sips(sip_id),
  investor_id VARCHAR(10) REFERENCES investors(investor_id),
  fund_id VARCHAR(10) REFERENCES mutual_funds(fund_id),
  amount DECIMAL(10,2) NOT NULL,
  units DECIMAL(10,4) NOT NULL,
  nav DECIMAL(10,2) NOT NULL,
  date DATE DEFAULT CURRENT_DATE,
  status VARCHAR(10) DEFAULT 'SUCCESS'
);

-- Sample Data

INSERT INTO investors (investor_id, name, email, pan, mobile) VALUES
('INV001', 'Rahul Sharma', 'rahul@example.com', 'ABCDE1234F', '1234567890'),
('INV002', 'Prathyusha', 'prathyusha@example.com', 'PQRSX5678Z', '9876543210');

INSERT INTO mutual_funds (fund_id, name, amc, category, nav) VALUES
('FUND001', 'HDFC Top 100 Fund', 'HDFC AMC', 'Large Cap', 1600),
('FUND002', 'TCS Bluechip Fund', 'TCS AMC', 'Large Cap', 3600),
('FUND003', 'Infosys Growth Fund', 'Infosys AMC', 'Mid Cap', 1450),
('FUND004', 'Reliance Balanced Fund', 'Reliance AMC', 'Hybrid', 2600);

INSERT INTO portfolios (portfolio_id, investor_id, name) VALUES
('PF001', 'INV001', 'Equity Growth'),
('PF002', 'INV001', 'Balanced Fund'),
('PF003', 'INV002', 'Tech Focus');

INSERT INTO holdings (portfolio_id, fund_id, units, avg_nav) VALUES
('PF001', 'FUND001', 10, 1500),
('PF001', 'FUND002', 5, 3500),
('PF002', 'FUND003', 8, 1400),
('PF002', 'FUND004', 3, 2500),
('PF003', 'FUND001', 15, 400),
('PF003', 'FUND003', 10, 1400);

INSERT INTO sips (sip_id, investor_id, fund_id, amount, execution_date) VALUES
('SIP001', 'INV001', 'FUND001', 5000, 5),
('SIP002', 'INV002', 'FUND003', 3000, 10);

INSERT INTO transactions (transaction_id, sip_id, investor_id, fund_id, amount, units, nav, date) VALUES
('TXN001', 'SIP001', 'INV001', 'FUND001', 5000, 3.1250, 1600, '2024-01-05'),
('TXN002', 'SIP001', 'INV001', 'FUND001', 5000, 3.1250, 1600, '2024-02-05'),
('TXN003', 'SIP002', 'INV002', 'FUND003', 3000, 2.0690, 1450, '2024-02-10');

-- Transaction handling example
BEGIN;
  INSERT INTO transactions (transaction_id, sip_id, investor_id, fund_id, amount, units, nav, date)
  VALUES ('TXN004', 'SIP001', 'INV001', 'FUND001', 5000, 3.125, 1600, CURRENT_DATE);
  
  UPDATE holdings SET units = units + 3.125
  WHERE portfolio_id = 'PF001' AND fund_id = 'FUND001';
COMMIT;