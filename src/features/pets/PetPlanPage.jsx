import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { IconPet } from '../../components/Icons'
import { patchIntakeAnswers } from '../../lib/session'
import { ActionNav } from '../dashboard/ActionNav'
import {
  buildPetsPlan,
  emptyPet,
  isPetFormReady,
  isPetPlanActive,
  petDisplayName,
} from './petPlan'
import '../dashboard/dashboard.css'
import './pets.css'

function speciesLabel(pet) {
  if (pet.species === 'cao') return 'Cachorro'
  if (pet.species === 'gato') return 'Gato'
  if (pet.species === 'outro') return String(pet.speciesOther || '').trim() || 'Outro animal'
  return 'Ficha pendente'
}

export function PetPlanPage() {
  const user = useSession()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const answers = user.intake?.answers || {}
  const checks = user.plan?.petChecks || {}
  const plan = buildPetsPlan(answers, checks)

  useEffect(() => {
    document.title = 'Meus pets · Rumo'
  }, [])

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

  async function addPet() {
    setBusy(true)
    const pet = emptyPet({ name: '', archived: false })
    const all = Array.isArray(answers.pets) ? answers.pets : []
    await patchIntakeAnswers({ pets: [...all, pet] })
    setBusy(false)
    navigate(`/pet/${pet.id}`)
  }

  return (
    <div className="page dash acao-dash">
      <ActionNav current="Meus pets" />
      <h1>Meus pets</h1>

      <section className="pet-list" aria-label="Meus pets">
        {plan.pets.map((block) => {
          const pet = block.pet
          const ready = isPetFormReady(pet)
          const done = block.tasks.filter((task) => task.done).length
          return (
            <Link key={pet.id} className="pet-list-card" to={`/pet/${pet.id}`}>
              <span className="pet-list-kicker">Carteira</span>
              <span className="pet-id-mark" aria-hidden="true">
                <IconPet />
              </span>
              <strong>{petDisplayName(pet)}</strong>
              {ready ? (
                <dl>
                  <div>
                    <dt>Espécie</dt>
                    <dd>{speciesLabel(pet)}</dd>
                  </div>
                  <div>
                    <dt>Idade</dt>
                    <dd>{pet.birthOrAge}</dd>
                  </div>
                  <div>
                    <dt>Peso</dt>
                    <dd>{pet.weightKg} kg</dd>
                  </div>
                </dl>
              ) : (
                <small>Preencher a ficha</small>
              )}
              <em>{ready ? `${done}/${block.tasks.length}` : 'Ficha'}</em>
            </Link>
          )
        })}

        <button type="button" className="pet-list-card is-add" disabled={busy} onClick={addPet}>
          <span className="pet-id-mark" aria-hidden="true">
            +
          </span>
          <strong>Adicionar mais um pet</strong>
        </button>
      </section>
    </div>
  )
}
