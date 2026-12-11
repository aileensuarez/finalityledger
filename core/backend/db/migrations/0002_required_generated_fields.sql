ALTER TABLE chains ALTER COLUMN finality_model SET NOT NULL;
ALTER TABLE chains ALTER COLUMN block_seconds SET NOT NULL;
ALTER TABLE settlement_profiles ALTER COLUMN risk_tier SET NOT NULL;
ALTER TABLE settlement_profiles ALTER COLUMN duration_seconds SET NOT NULL;
