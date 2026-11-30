# LIFT Admin Dashboard — Typography Style Guide

## Font Families

| Family     | Usage                  |
| ---------- | ---------------------- |
| **Geist**  | Primary — all UI text  |
| **SF Pro** | Numbers / tabular data |

---

## Type Scale

### Headers (`font-family: Geist`)

| Token       | Size | Weight         | Line Height | Tracking | Class                                                      |
| ----------- | ---- | -------------- | ----------- | -------- | ---------------------------------------------------------- |
| H0          | 40px | Medium (500)   | 120%        | -0.4px   | `text-[40px] font-medium leading-[1.2] tracking-[-0.4px]`  |
| H1          | 32px | Medium (500)   | 120%        | -0.32px  | `text-[32px] font-medium leading-[1.2] tracking-[-0.32px]` |
| H2          | 24px | Medium (500)   | 100%        | -0.24px  | `text-2xl font-medium leading-none tracking-[-0.24px]`     |
| H2 Semibold | 24px | Semibold (600) | 100%        | -0.24px  | `text-2xl font-semibold leading-none tracking-[-0.24px]`   |

### Body (`font-family: Geist`)

| Token         | Size | Weight         | Line Height | Class                                   |
| ------------- | ---- | -------------- | ----------- | --------------------------------------- |
| Body          | 16px | Regular (400)  | 150%        | `text-base font-normal leading-[1.5]`   |
| Body Medium   | 16px | Medium (500)   | 150%        | `text-base font-medium leading-[1.5]`   |
| Body Semibold | 16px | Semibold (600) | 150%        | `text-base font-semibold leading-[1.5]` |

### Numbers (`font-family: Geist`)

| Token   | Size | Weight        | Line Height | Class                                  |
| ------- | ---- | ------------- | ----------- | -------------------------------------- |
| Numbers | 48px | Regular (400) | 100%        | `text-[48px] font-normal leading-none` |

---

## Colors (Text)

| Role        | Hex       | Tailwind         |
| ----------- | --------- | ---------------- |
| Heading     | `#0f172a` | `text-slate-900` |
| Primary     | `#111827` | `text-gray-900`  |
| Secondary   | `#4b5563` | `text-gray-600`  |
| Muted       | `#6b7280` | `text-gray-500`  |
| Placeholder | `#9ca3af` | `text-gray-400`  |

## Colors (UI)

| Role           | Hex       | Tailwind          |
| -------------- | --------- | ----------------- |
| Border default | `#e5e7eb` | `border-gray-200` |
| Border subtle  | `#d1d5db` | `border-gray-300` |
| Surface        | `#f9fafb` | `bg-gray-50`      |
| Background     | `#ffffff` | `bg-white`        |
