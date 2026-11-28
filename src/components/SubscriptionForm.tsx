import type { BillingCycle } from "@/generated/prisma/client";
import { CURRENCIES, CYCLE_LABELS, CYCLES } from "@/lib/utils";

export type SubscriptionFormValues = {
  id?: string;
  name: string;
  provider: string;
  price: string;
  currency: string;
  cycle: BillingCycle;
  nextRenewalDate: string; // yyyy-mm-dd
  category: string;
  notes: string;
  reminderDays: number;
};

const EMPTY_VALUES: SubscriptionFormValues = {
  name: "",
  provider: "",
  price: "",
  currency: "HKD",
  cycle: "MONTHLY",
  nextRenewalDate: "",
  category: "",
  notes: "",
  reminderDays: 3,
};

export default function SubscriptionForm({
  action,
  initial,
  submitLabel,
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: SubscriptionFormValues;
  submitLabel: string;
}) {
  const values = initial ?? EMPTY_VALUES;
  return (
    <form action={action} className="sub-form">
      {values.id ? <input type="hidden" name="id" value={values.id} /> : null}

      <label>
        订阅名称 *
        <input name="name" required defaultValue={values.name} placeholder="例如：Netflix" />
      </label>

      <label>
        服务商
        <input name="provider" defaultValue={values.provider} placeholder="例如：Netflix, Inc." />
      </label>

      <div className="form-row">
        <label>
          价格 *
          <input
            name="price"
            type="number"
            step="0.01"
            min="0"
            required
            defaultValue={values.price}
            placeholder="0.00"
          />
        </label>
        <label>
          币种
          <select name="currency" defaultValue={values.currency}>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label>
          计费周期
          <select name="cycle" defaultValue={values.cycle}>
            {CYCLES.map((c) => (
              <option key={c} value={c}>
                {CYCLE_LABELS[c]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="form-row">
        <label>
          下次续费日期 *
          <input
            name="nextRenewalDate"
            type="date"
            required
            defaultValue={values.nextRenewalDate}
          />
        </label>
        <label>
          提前提醒（天）
          <input
            name="reminderDays"
            type="number"
            min="0"
            step="1"
            defaultValue={values.reminderDays}
          />
        </label>
      </div>

      <label>
        分类
        <input name="category" defaultValue={values.category} placeholder="例如：影音 / 云服务 / 软件" />
      </label>

      <label>
        备注
        <textarea name="notes" rows={3} defaultValue={values.notes} />
      </label>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
