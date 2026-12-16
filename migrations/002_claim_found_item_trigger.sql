CREATE OR REPLACE FUNCTION enforce_claim_on_found_item()
RETURNS TRIGGER AS $$
DECLARE
  item_type VARCHAR(10);
BEGIN
  SELECT type INTO item_type FROM items WHERE id = NEW.item_id;
  IF item_type IS DISTINCT FROM 'found' THEN
    RAISE EXCEPTION 'Claims can only be submitted for found items'
      USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_claim_found_item_only ON claims;
CREATE TRIGGER trg_claim_found_item_only
BEFORE INSERT OR UPDATE ON claims
FOR EACH ROW
EXECUTE FUNCTION enforce_claim_on_found_item();
