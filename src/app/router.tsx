import { Navigate, Route, Routes } from 'react-router-dom'
import { GameShell } from './GameShell'
import { MatchFlowShell, MatchFlowUnknownRedirect } from './match/MatchFlowShell'
import { PreMatchFlowPage } from './match/pages/PreMatchFlowPage'
import { LiveMatchFlowPage } from './match/pages/LiveMatchFlowPage'
import { PostMatchFlowPage } from './match/pages/PostMatchFlowPage'
import { DashboardPage } from './pages/DashboardPage'
import { InboxPage } from './pages/InboxPage'
import { SquadPage } from './pages/SquadPage'
import { TacticsPage } from './pages/TacticsPage'
import { TrainingPage } from './pages/TrainingPage'
import { YouthPage } from './pages/YouthPage'
import { TransfersPage } from './pages/TransfersPage'
import { ScoutingPage } from './pages/ScoutingPage'
import { StaffPage } from './pages/StaffPage'
import { FinancesPage } from './pages/FinancesPage'
import { StadiumPage } from './pages/StadiumPage'
import { BoardPage } from './pages/BoardPage'
import { CalendarPage } from './pages/CalendarPage'
import { LeaguePage } from './pages/LeaguePage'
import { MatchDayPage } from './pages/MatchDayPage'
import { PlayerProfilePage } from './pages/PlayerProfilePage'
import { MedicalPage } from './pages/MedicalPage'
import {
  CareerCoursesPage,
  CareerLicensesPage,
  CareerProfilePage,
  CareerProposalsPage,
} from './pages/career/CareerPages'

export function AppRouter() {
  return (
    <Routes>
      {/* Fluxo imersivo — sem sidebar */}
      <Route element={<MatchFlowShell />}>
        <Route path="match" element={<Navigate to="/match/pre" replace />} />
        <Route path="match/pre" element={<PreMatchFlowPage />} />
        <Route path="match/live" element={<LiveMatchFlowPage />} />
        <Route path="match/post" element={<PostMatchFlowPage />} />
        <Route path="match/*" element={<MatchFlowUnknownRedirect />} />
      </Route>

      <Route element={<GameShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="inbox" element={<InboxPage />} />
        <Route path="match-day" element={<MatchDayPage />} />
        <Route path="squad" element={<SquadPage />} />
        <Route path="player/:playerId" element={<PlayerProfilePage />} />
        <Route path="tactics" element={<TacticsPage />} />
        <Route path="training" element={<TrainingPage />} />
        <Route path="youth" element={<YouthPage />} />
        <Route path="medical" element={<MedicalPage />} />
        <Route path="transfers" element={<TransfersPage />} />
        <Route path="scouting" element={<ScoutingPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="club/finances" element={<Navigate to="/finances" replace />} />
        <Route path="financial" element={<Navigate to="/finances" replace />} />
        <Route path="financials" element={<Navigate to="/finances" replace />} />
        <Route path="finances" element={<FinancesPage />} />
        <Route path="stadium" element={<StadiumPage />} />
        <Route path="board" element={<BoardPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="league" element={<LeaguePage />} />
        <Route path="career" element={<CareerProfilePage />} />
        <Route path="career/courses" element={<CareerCoursesPage />} />
        <Route path="career/licenses" element={<CareerLicensesPage />} />
        <Route path="career/proposals" element={<CareerProposalsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
