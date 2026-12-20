DROP POLICY "Anyone reads policies" ON public.policies;
CREATE POLICY "Anyone reads policies" ON public.policies
  FOR SELECT TO anon, authenticated
  USING (position > 0);

DROP POLICY "Anyone reads policy versions" ON public.policy_versions;
CREATE POLICY "Anyone reads policy versions" ON public.policy_versions
  FOR SELECT TO anon, authenticated
  USING (slug IN (SELECT p.slug FROM public.policies p WHERE p.position > 0));

DROP POLICY "Anyone reads merchant details" ON public.merchant_settings;
CREATE POLICY "Anyone reads merchant details" ON public.merchant_settings
  FOR SELECT TO anon, authenticated
  USING (id);