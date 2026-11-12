import { create } from 'zustand';
import { PayslipView } from '../domain/types';
import { phYear } from '../domain/phTime';
import { getPayslipsByYear, getPayslipYears, deletePayslip } from '../db/queries/payslips';
import { getPayrollRunById, updatePayrollRun } from '../db/queries/payrollRuns';
import { getEmployeeById } from '../db/queries/employees';
import { getLineItemsByRun } from '../db/queries/lineItems';

export interface PayslipStore {
  payslips: PayslipView[];
  loading: boolean;
  availableYears: number[];
  selectedYear: number;
  loadAvailableYears: () => Promise<void>;
  loadPayslipsForYear: (year: number) => Promise<void>;
  setSelectedYear: (year: number) => void;
  deletePayslipAndRevertRun: (payslipId: string, payrollRunId: string) => Promise<void>;
}

export const usePayslipStore = create<PayslipStore>((set, get) => ({
  payslips: [],
  loading: false,
  availableYears: [],
  selectedYear: phYear(),

  loadAvailableYears: async () => {
    const currentYear = phYear();
    const years = await getPayslipYears();
    // Always include current year even if no payslips yet
    const merged = years.includes(currentYear) ? years : [currentYear, ...years];
    set({ availableYears: merged });
  },

  setSelectedYear: (year: number) => {
    set({ selectedYear: year });
    get().loadPayslipsForYear(year);
  },

  loadPayslipsForYear: async (year: number) => {
    set({ loading: true });
    try {
      const basePayslips = await getPayslipsByYear(year);
      const views: PayslipView[] = [];

      for (const p of basePayslips) {
        const [run, employee, lineItems] = await Promise.all([
          getPayrollRunById(p.payroll_run_id),
          getEmployeeById(p.employee_id),
          getLineItemsByRun(p.payroll_run_id),
        ]);

        if (run && employee) {
          views.push({
            ...p,
            run,
            employee,
            lineItems,
          });
        }
      }

      set({ payslips: views, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  deletePayslipAndRevertRun: async (payslipId: string, payrollRunId: string) => {
    await deletePayslip(payslipId);
    await updatePayrollRun(payrollRunId, { status: 'draft' });
  },
}));
