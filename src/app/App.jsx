import { Navigate, Outlet, Route, Routes, useSearchParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { AdminForgotPage } from '../features/admin/AdminForgotPage'
import { AdminGate } from '../features/admin/AdminGate'
import { AdminLoginPage } from '../features/admin/AdminLoginPage'
import { AccountsPage } from '../features/admin/AccountsPage'
import { BillingPage } from '../features/admin/BillingPage'
import { FormsPage } from '../features/admin/FormsPage'
import { OverviewPage } from '../features/admin/OverviewPage'
import { PeoplePage } from '../features/admin/PeoplePage'
import { PersonPage } from '../features/admin/PersonPage'
import { ForgotPage } from '../features/auth/ForgotPage'
import { LoginPage } from '../features/auth/LoginPage'
import { SignupPage } from '../features/auth/SignupPage'
import { CountriesPage } from '../features/countries/CountriesPage'
import { ActionPlanPage } from '../features/dashboard/ActionPlanPage'
import { PetPlanPage } from '../features/pets/PetPlanPage'
import { PetDetailPage } from '../features/pets/PetDetailPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { ReservaPage } from '../features/dashboard/ReservaPage'
import { LandingPage } from '../features/landing/LandingPage'
import { SiteFrame } from '../features/landing/Site'
import { ChecklistPage } from '../features/plan/ChecklistPage'
import { DocumentsPage } from '../features/plan/DocumentsPage'
import { HelpPage } from '../features/help/HelpPage'
import { CityGuidePage } from '../features/help/CityGuidePage'
import { ExtraIncomePage } from '../features/help/ExtraIncomePage'
import { FlightsGuidePage } from '../features/help/FlightsGuidePage'
import { HelpTopicPage } from '../features/help/HelpTopicPage'
import { PhotoCreditsPage } from '../features/help/PhotoCreditsPage'
import { WorkPage } from '../features/work/WorkPage'
import { useSessionState } from './useSession.jsx'

function Loading() {
  return <p className="page">Abrindo seu plano…</p>
}

function Guest({ children }) {
  const { user, ready } = useSessionState()
  if (!ready) return <Loading />
  if (user) return <Navigate to="/plano" replace />
  return children
}

function Private() {
  const { user, ready } = useSessionState()
  if (!ready) return <Loading />
  if (!user) return <Navigate to="/entrar" replace />
  return (
    <AppShell user={user}>
      <Outlet />
    </AppShell>
  )
}

function Open() {
  const { user, ready } = useSessionState()
  if (!ready) return <Loading />
  if (user) {
    return (
      <AppShell user={user}>
        <Outlet />
      </AppShell>
    )
  }
  return (
    <SiteFrame>
      <Outlet />
    </SiteFrame>
  )
}

function Planned() {
  const { user } = useSessionState()
  const hasPlan = Boolean(user?.plan?.countryCode)
  const hasIntake = user?.intake?.status === 'done' && Boolean(user?.intake?.countryCode)
  if (!hasPlan && !hasIntake) return <Navigate to="/paises" replace />
  return <Outlet />
}

function ActionPlanRedirect() {
  const [params] = useSearchParams()
  const query = params.toString()
  return <Navigate to={query ? `/acao?${query}` : '/acao'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/entrar"
        element={
          <Guest>
            <LoginPage />
          </Guest>
        }
      />
      <Route
        path="/cadastro"
        element={
          <Guest>
            <SignupPage />
          </Guest>
        }
      />
      <Route
        path="/recuperar-senha"
        element={
          <Guest>
            <ForgotPage />
          </Guest>
        }
      />
      <Route element={<Open />}>
        <Route path="/paises/:code/sobre" element={<CountriesPage />} />
      </Route>
      <Route element={<Private />}>
        <Route path="/paises" element={<CountriesPage />} />
        <Route path="/paises/:code" element={<CountriesPage />} />
        <Route path="/creditos-fotos" element={<PhotoCreditsPage />} />
        <Route element={<Planned />}>
          <Route path="/plano" element={<DashboardPage />} />
          <Route path="/reserva" element={<ReservaPage />} />
          <Route path="/acao" element={<ActionPlanPage />} />
          <Route path="/pet" element={<PetPlanPage />} />
          <Route path="/pet/:petId" element={<PetDetailPage />} />
          <Route path="/plano/tarefas" element={<ActionPlanRedirect />} />
          <Route path="/ajuda" element={<HelpPage />} />
          <Route path="/ajuda/cidade" element={<CityGuidePage />} />
          <Route path="/ajuda/renda" element={<ExtraIncomePage />} />
          <Route path="/ajuda/passagens" element={<FlightsGuidePage />} />
          <Route path="/ajuda/:topic" element={<HelpTopicPage />} />
          <Route path="/trabalho" element={<WorkPage />} />
          <Route path="/checklist" element={<ChecklistPage />} />
          <Route path="/documentos" element={<DocumentsPage />} />
        </Route>
      </Route>
      <Route path="/admin/entrar" element={<AdminLoginPage />} />
      <Route path="/admin/recuperar-senha" element={<AdminForgotPage />} />
      <Route path="/admin" element={<AdminGate />}>
        <Route index element={<OverviewPage />} />
        <Route path="pessoas" element={<PeoplePage />} />
        <Route path="pessoas/:id" element={<PersonPage />} />
        <Route path="formularios" element={<FormsPage />} />
        <Route path="assinaturas" element={<BillingPage />} />
        <Route path="contas" element={<AccountsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
