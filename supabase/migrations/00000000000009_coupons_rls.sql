-- Allow anyone to read coupons so they can apply them during checkout
DROP POLICY IF EXISTS "Public coupons" ON coupons;
CREATE POLICY "Public coupons" ON coupons FOR SELECT USING (true);
