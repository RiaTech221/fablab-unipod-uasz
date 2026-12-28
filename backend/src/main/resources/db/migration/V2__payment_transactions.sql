CREATE TABLE IF NOT EXISTS payment_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    provider VARCHAR(30) NOT NULL,
    item_type VARCHAR(20) NOT NULL,
    item_id BIGINT NOT NULL,
    amount INT NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'XOF',
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    mode VARCHAR(16) NOT NULL DEFAULT 'SANDBOX',
    client_reference VARCHAR(80) NOT NULL UNIQUE,
    provider_session_id VARCHAR(160),
    launch_url VARCHAR(600),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    CONSTRAINT fk_payment_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_payment_tx_user ON payment_transactions(user_id);
CREATE INDEX idx_payment_tx_ref ON payment_transactions(client_reference);
