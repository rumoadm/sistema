import { useEffect, useId, useState } from 'react'

function texto(value) {
  return String(value || '').trim()
}

export function valoresDoPedido(perfil = {}, textos = {}) {
  const investimento = texto(perfil.investimento)
  return {
    negocio: texto(perfil.negocio),
    publico: texto(perfil.publico),
    cidade: texto(perfil.cidade),
    investimento: investimento || texto(textos.valorADefinir) || 'valor a definir',
  }
}

export function camposDoPedido(modelo, campos = []) {
  return campos.filter((campo) => campo.obrigatorio !== false && String(modelo || '').includes(`{${campo.id}}`))
}

export function preencherPedido(modelo, valores) {
  return String(modelo || '').replace(/\{(negocio|publico|cidade|investimento)\}/g, (_, chave) => valores[chave] || '')
}

export function PedidoIa({ pedidos = [], perfil = {}, campos = [], textos = {}, onSalvarPerfil }) {
  const tituloId = useId()
  const [aba, setAba] = useState(0)
  const [aberto, setAberto] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const [rascunho, setRascunho] = useState(perfil)
  const pedido = pedidos[aba] || pedidos[0]
  const valores = valoresDoPedido({ ...perfil, ...rascunho }, textos)
  const faltando = camposDoPedido(pedido?.texto, campos).filter((campo) => !texto(valores[campo.id]))
  const pedidoPronto = pedido ? preencherPedido(pedido.texto, valores) : ''

  useEffect(() => {
    setRascunho(perfil)
  }, [perfil])

  useEffect(() => {
    setAberto(false)
    setCopiado(false)
  }, [aba, pedido?.titulo])

  if (!pedido || !textos.titulo) return null

  async function salvarCampo(id, valor) {
    const proximo = { ...perfil, ...rascunho, [id]: valor }
    setRascunho(proximo)
    if (onSalvarPerfil) await onSalvarPerfil(proximo)
  }

  async function copiar() {
    if (faltando.length || !pedidoPronto) return
    try {
      await navigator.clipboard.writeText(pedidoPronto)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 2000)
    } catch {
      setCopiado(false)
    }
  }

  return (
    <section className="work-ia" aria-labelledby={tituloId}>
      <h3 id={tituloId}>{textos.titulo}</h3>
      {pedidos.length > 1 ? (
        <div className="work-ia-abas" role="tablist" aria-label={textos.titulo}>
          {pedidos.map((item, index) => (
            <button
              key={item.titulo}
              type="button"
              role="tab"
              aria-selected={index === aba}
              className={index === aba ? 'work-ia-aba on' : 'work-ia-aba'}
              onClick={() => setAba(index)}
            >
              {item.titulo}
            </button>
          ))}
        </div>
      ) : (
        <p className="work-ia-nome">{pedido.titulo}</p>
      )}

      {faltando.length ? (
        <div className="work-ia-faltas">
          <p>{textos.falta}</p>
          {faltando.map((campo) => (
            <label key={campo.id} className="work-campo">
              <span>{campo.rotulo}</span>
              <input
                value={rascunho[campo.id] || ''}
                placeholder={campo.exemplo}
                onChange={(event) => salvarCampo(campo.id, event.target.value)}
              />
            </label>
          ))}
        </div>
      ) : (
        <>
          <p className={aberto ? 'work-ia-texto aberto' : 'work-ia-texto'}>{pedidoPronto}</p>
          <button type="button" className="work-link" onClick={() => setAberto((valor) => !valor)}>
            {aberto ? textos.ocultar : textos.ver}
          </button>
          <button type="button" className="btn work-ia-copiar" onClick={copiar}>
            {copiado ? textos.copiado : textos.copiar}
          </button>
        </>
      )}

      <p className="work-ia-cole">{textos.cole}</p>
      <p className="work-ia-aviso">{textos.aviso}</p>
    </section>
  )
}
