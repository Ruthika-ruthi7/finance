-- Add public access policies for all tables

-- student_fess policies
CREATE POLICY "Public can view student fees" ON public.student_fess FOR SELECT USING (true);
CREATE POLICY "Public can insert student fees" ON public.student_fess FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can update student fees" ON public.student_fess FOR UPDATE USING (true);
CREATE POLICY "Public can delete student fees" ON public.student_fess FOR DELETE USING (true);

-- staff_payroll policies
CREATE POLICY "Public can view staff payroll" ON public.staff_payroll FOR SELECT USING (true);
CREATE POLICY "Public can insert staff payroll" ON public.staff_payroll FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can update staff payroll" ON public.staff_payroll FOR UPDATE USING (true);
CREATE POLICY "Public can delete staff payroll" ON public.staff_payroll FOR DELETE USING (true);

-- budget_allocation policies
CREATE POLICY "Public can view budget allocation" ON public.budget_allocation FOR SELECT USING (true);
CREATE POLICY "Public can insert budget allocation" ON public.budget_allocation FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can update budget allocation" ON public.budget_allocation FOR UPDATE USING (true);
CREATE POLICY "Public can delete budget allocation" ON public.budget_allocation FOR DELETE USING (true);

-- expenses policies
CREATE POLICY "Public can view expenses" ON public.expenses FOR SELECT USING (true);
CREATE POLICY "Public can insert expenses" ON public.expenses FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can update expenses" ON public.expenses FOR UPDATE USING (true);
CREATE POLICY "Public can delete expenses" ON public.expenses FOR DELETE USING (true);

-- operation_maintenance policies
CREATE POLICY "Public can view maintenance" ON public.operation_maintenance FOR SELECT USING (true);
CREATE POLICY "Public can insert maintenance" ON public.operation_maintenance FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can update maintenance" ON public.operation_maintenance FOR UPDATE USING (true);
CREATE POLICY "Public can delete maintenance" ON public.operation_maintenance FOR DELETE USING (true);

-- vendors policies
CREATE POLICY "Public can view vendors" ON public.vendors FOR SELECT USING (true);
CREATE POLICY "Public can insert vendors" ON public.vendors FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can update vendors" ON public.vendors FOR UPDATE USING (true);
CREATE POLICY "Public can delete vendors" ON public.vendors FOR DELETE USING (true);