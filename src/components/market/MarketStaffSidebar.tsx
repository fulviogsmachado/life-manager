import { useMemo } from 'react'
import { Activity, UsersRound } from 'lucide-react'
import {
  deriveStaffStrategicAlerts,
  formatStaffMonthlySalary,
  getDepartmentBarClass,
  getStaffDepartmentDetails,
  getStaffMonthlyBudgetLimit,
  getStaffMonthlyPayroll,
} from '../../logic/marketStaffDisplay'
import { getStaffWeeklyPayroll } from '../../logic/staffDisplay'
import { formatMoney } from '../../logic/progression'
import { useGameStore } from '../../stores/gameStore'
import type { StaffStrategicAlertTone } from '../../types/market.types'
import { MarketPanel } from './MarketWidgets'

const ALERT_BORDER_CLASSES: Record<StaffStrategicAlertTone, string> = {
  brand: 'border-[var(--color-brand)]',
  bad: 'border-[var(--color-bad)]',
  warn: 'border-[var(--color-warn)]',
}

const ALERT_EMPHASIS_CLASSES: Record<StaffStrategicAlertTone, string> = {
  brand: 'text-[var(--color-brand)]',
  bad: 'text-[var(--color-bad)]',
  warn: 'text-[var(--color-warn)]',
}

export function MarketStaffSidebar() {
  const staff = useGameStore((state) => state.staff)
  const currentClub = useGameStore((state) => state.currentClub)

  const clubSize = currentClub?.size ?? 'medium'

  const departmentDetails = useMemo(
    () => getStaffDepartmentDetails(staff, clubSize),
    [staff, clubSize],
  )

  const alerts = useMemo(() => deriveStaffStrategicAlerts(staff, clubSize), [staff, clubSize])

  const monthlyPayroll = useMemo(() => getStaffMonthlyPayroll(staff), [staff])
  const monthlyLimit = getStaffMonthlyBudgetLimit(clubSize)
  const averageWeeklySalary =
    staff.length > 0 ? getStaffWeeklyPayroll(staff) / staff.length : 0

  return (
    <aside className="space-y-4">
      <MarketPanel
        title="Comissão técnica"
        action={<UsersRound className="size-4 text-[var(--color-brand)]" aria-hidden />}
      >
        <div className="space-y-4 p-3">
          {departmentDetails.map((detail) => (
            <div key={detail.department}>
              <div className="mb-1 flex items-end justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)]">
                  {detail.label}
                </span>
                <span className="text-xs font-bold text-[var(--color-brand)]">
                  {detail.used} / {detail.limit} vagas
                </span>
              </div>
              <div className="progress-track h-2">
                <div
                  className={`h-full rounded-full ${getDepartmentBarClass(detail.department)}`}
                  style={{ width: `${detail.percent}%` }}
                />
              </div>
              <p className="mt-1 text-[8px] font-medium uppercase tracking-wide text-[var(--color-muted)]">
                {detail.roleBreakdown}
              </p>
            </div>
          ))}
        </div>
      </MarketPanel>

      <MarketPanel title="Análise estratégica">
        <div className="space-y-3 p-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`rounded border-l-2 bg-[var(--color-panel)] p-2 ${ALERT_BORDER_CLASSES[alert.tone]}`}
            >
              <p className="text-[10px] leading-relaxed text-[var(--color-muted)]">
                {alert.before}
                <span className={`font-bold ${ALERT_EMPHASIS_CLASSES[alert.tone]}`}>
                  {alert.emphasis}
                </span>
                {alert.after}
              </p>
            </div>
          ))}

          <div className="rounded border border-[var(--color-edge)]/40 bg-[var(--color-panel-high)]/40 px-3 py-3 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
              Orçamento mensal staff
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-[var(--color-ink)]">
              {formatMoney(monthlyPayroll)} / {formatMoney(monthlyLimit)}
            </p>
          </div>
        </div>

        <div className="relative mx-3 mb-3 h-24 overflow-hidden rounded-lg border border-[var(--color-edge)]/40 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.12),transparent_55%),linear-gradient(135deg,#131b2e,#0b1326)]">
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-panel-2)] via-transparent to-transparent" />
          <div className="absolute bottom-2 left-2 flex items-center gap-1.5">
            <Activity className="size-3.5 text-[var(--color-brand)]" aria-hidden />
            <span className="text-[8px] font-bold uppercase tracking-widest text-[var(--color-brand)]">
              Med-Center Interface
            </span>
          </div>
          <div className="absolute right-2 top-2 rounded border border-[var(--color-edge)]/60 bg-[var(--color-panel)]/80 px-2 py-1 text-[9px] text-[var(--color-muted)]">
            Folha média {formatStaffMonthlySalary(averageWeeklySalary)}
          </div>
        </div>
      </MarketPanel>
    </aside>
  )
}
