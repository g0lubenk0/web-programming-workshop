export const PASS_GRADE = 60

export const RAISE_STEP = 5
export const MAX_GRADE = 100

export const ENROLLMENT_STATUSES = {
  active: { label: 'Активен', color: 'green-8' },
  leave: { label: 'Академический отпуск', color: 'deep-orange-8' },
  expelled: { label: 'Отчислен', color: 'red-8' },
}

export const ENROLLMENT_STATUS_OPTIONS = Object.entries(
  ENROLLMENT_STATUSES
).map(([value, { label }]) => ({ label, value }))

export const GROUP_OPTIONS = [
  { label: 'ИВТ-101', value: 'ИВТ-101' },
  { label: 'ИВТ-102', value: 'ИВТ-102' },
  { label: 'ПИ-201', value: 'ПИ-201' },
  { label: 'ПИ-202', value: 'ПИ-202' },
]
