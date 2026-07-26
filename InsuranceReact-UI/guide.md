To implement the requested changes while maintaining the logic of `react-hook-form`, we will add a validation helper, a formatting helper, and update the specific input fields.

### 1. Add these Helper Functions
Add these inside the `Intimation` component (before the return statement) to handle the logic and auto-formatting.

```tsx
  // Helper to validate logical date (e.g., prevents 31/02/2023)
  const validateDateString = (value: string) => {
    if (!value) return true; // Allow empty, use 'required' rule if needed
    const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    const match = value.match(regex);
    if (!match) return "Use DD/MM/YYYY";

    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const year = parseInt(match[3], 10);

    const date = new Date(year, month - 1, day);
    const isValid = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
    return isValid || "Invalid Date";
  };

  // Helper to auto-format text with slashes as user types
  const handleDateMask = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 8);
    if (v.length >= 5) {
      v = `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4, 8)}`;
    } else if (v.length >= 3) {
      v = `${v.slice(0, 2)}/${v.slice(2, 4)}`;
    }
    e.target.value = v;
  };
```

### 2. Update useForm Config
Update the `useForm` initialization to ensure validation triggers on `blur` (clicking away).

```tsx
  const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm<IntimationFormData>({
    defaultValues: sampleCattleData,
    mode: 'onBlur', // Requirement 4: Triggers validation when user clicks off
  });
```

### 3. Updated Input Fields (JSX)
Replace the existing date inputs with the following pattern. This converts them to text inputs and applies the validation/masking logic.

**For "Date of Intimation":**
```tsx
<div className="space-y-2">
  <Label htmlFor="dateIntimation" className="text-gray-900 dark:text-slate-200">Date of Intimation</Label>
  <Input
    id="dateIntimation"
    type="text"
    placeholder="DD/MM/YYYY"
    maxLength={10}
    {...register('dateIntimation', { 
      validate: validateDateString,
      onChange: handleDateMask 
    })}
    className={`border-2 bg-white dark:bg-slate-900 transition-colors ${errors.dateIntimation ? 'border-red-500' : 'border-orange-600 dark:border-orange-500'} text-gray-900 dark:text-slate-100`}
  />
  {errors.dateIntimation && <p className="text-red-500 text-xs mt-1">{errors.dateIntimation.message}</p>}
</div>
```

**For "Date of Loss":**
```tsx
<div className="space-y-2">
  <Label htmlFor="dateLoss" className="text-gray-900 dark:text-slate-200">Date of Loss</Label>
  <Input
    id="dateLoss"
    type="text"
    placeholder="DD/MM/YYYY"
    maxLength={10}
    {...register('dateLoss', { 
      validate: validateDateString,
      onChange: handleDateMask 
    })}
    className={`border-2 bg-white dark:bg-slate-900 transition-colors ${errors.dateLoss ? 'border-red-500' : 'border-orange-600 dark:border-orange-500'} text-gray-900 dark:text-slate-100`}
  />
  {errors.dateLoss && <p className="text-red-500 text-xs mt-1">{errors.dateLoss.message}</p>}
</div>
```

**For "Policy Start" & "Policy End":**
*(Apply the same pattern to both)*
```tsx
<Input
  id="policyStart"
  type="text"
  placeholder="DD/MM/YYYY"
  maxLength={10}
  {...register('policyStart', { 
    validate: validateDateString,
    onChange: handleDateMask 
  })}
  className={`border-2 bg-white dark:bg-slate-900 transition-colors ${errors.policyStart ? 'border-red-500' : 'border-orange-600 dark:border-orange-500'}`}
/>
{errors.policyStart && <p className="text-red-500 text-xs mt-1">{errors.policyStart.message}</p>}
```

**For "Estimate Date":**
```tsx
<Input
  id="estimateDate"
  type="text"
  placeholder="DD/MM/YYYY"
  maxLength={10}
  {...register('estimateDate', { 
    validate: validateDateString,
    onChange: handleDateMask 
  })}
  className={`border-2 text-center transition-colors bg-orange-100 dark:bg-orange-950/30 ${errors.estimateDate ? 'border-red-500' : 'border-orange-400 dark:border-orange-600'}`}
/>
{errors.estimateDate && <p className="text-red-500 text-xs mt-1">{errors.estimateDate.message}</p>}
```

### Summary of Changes:
1.  **Requirement 1 (DD/MM/YYYY):** Added `handleDateMask` to automatically insert slashes and `maxLength={10}` to prevent overflow.
2.  **Requirement 2 (Normal Input):** Changed `type="date"` to `type="text"`.
3.  **Requirement 3 (Validation):** Added `validateDateString` which performs a deep check (checks if the day exists within that specific month/year).
4.  **Requirement 4 (Event timing):** `mode: 'onBlur'` in `useForm` ensures validation runs when the user leaves the field, and the standard `onSubmit` handler will block the form if any field is invalid.