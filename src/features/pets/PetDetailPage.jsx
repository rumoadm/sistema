import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { ActionNav } from '../dashboard/ActionNav'
import { isPetPlanActive, petDisplayName, petsFromAnswers } from './petPlan'
import { PetPlanSection } from './PetPlanSection'
import '../dashboard/dashboard.css'

export function PetDetailPage() {
  const user = useSession()
  const { petId } = useParams()
  const answers = user.intake?.answers || {}
  const pet = petsFromAnswers(answers).find((item) => item.id === petId)

  useEffect(() => {
    document.title = pet ? `${petDisplayName(pet)} · Rumo` : 'Pet · Rumo'
  }, [pet])

  if (!isPetPlanActive(answers)) {
    return (
      <div className="page dash">
        <p className="eyebrow">Meus pets</p>
        <h1>Este plano não inclui pet</h1>
        <Link className="btn" to="/acao">
          Voltar à ação
        </Link>
      </div>
    )
  }

  if (!pet) return <Navigate to="/pet" replace />

  return (
    <div className="page dash acao-dash">
      <ActionNav
        trail={[
          { to: '/acao', label: 'Plano de ação' },
          { to: '/pet', label: 'Meus pets' },
        ]}
        current={petDisplayName(pet)}
        backTo="/pet"
      />
      <h1>Viagem com meu pet</h1>
      <PetPlanSection answers={answers} checks={user.plan?.petChecks || {}} petId={pet.id} />
    </div>
  )
}
