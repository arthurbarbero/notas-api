import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { before, describe, it } from 'node:test'

describe('estilo da página', () => {
  let css = ''

  before(async () => {
    css = await readFile(new URL('./estilo.css', import.meta.url), 'utf8')
  })

  it('003/CA-31: cada par de texto e fundo da tabela do plano tem contraste de 4,5:1, e o título, de 3:1', () => {
    const cores = Object.fromEntries([...css.matchAll(/(--cor-[a-z-]+): (#[0-9A-Fa-f]{6});/g)].map(([, nome, valor]) => [nome, valor]))
    const fundos = ['--cor-fundo', '--cor-superficie', '--cor-barra']
    const textos = ['--cor-texto', '--cor-texto-suave', '--cor-destaque', '--cor-sucesso', '--cor-erro', '--cor-aviso']
    const pares = [
      ...textos.flatMap((texto) => fundos.map((fundo) => [texto, fundo, 4.5] as const)),
      ['--cor-sobre-destaque', '--cor-destaque', 4.5] as const,
      ['--cor-destaque-fundo', '--cor-barra', 3] as const,
    ]
    for (const [texto, fundo, minimo] of pares) {
      const [claro, escuro] = [texto, fundo]
        .map((nome) => {
          const hex = cores[nome]
          assert.ok(hex, `a variável ${nome} não está no estilo.css`)
          const [r, g, b] = [1, 3, 5]
            .map((inicio) => Number.parseInt(hex.slice(inicio, inicio + 2), 16) / 255)
            .map((canal) => (canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4))
          return 0.2126 * r + 0.7152 * g + 0.0722 * b
        })
        .sort((a, b) => b - a)
      const razao = (claro + 0.05) / (escuro + 0.05)
      assert.ok(razao >= minimo, `${texto} sobre ${fundo}: ${razao.toFixed(2)}:1, abaixo de ${minimo}:1`)
    }
  })

  it('003/CA-33: o bloco prefers-reduced-motion: reduce desliga transições e animações', () => {
    const bloco = /@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? ''
    assert.match(bloco, /\*,\s*\*::before,\s*\*::after \{/)
    assert.match(bloco, /transition: none !important;/)
    assert.match(bloco, /animation: none !important;/)
  })

  it('003/CA-34: o CSS só aponta para /fontes/, sem endereço de fora', () => {
    const enderecos = [...css.matchAll(/url\(\s*['"]?([^'")\s]+)/g)].map(([, endereco]) => endereco)
    assert.deepEqual(enderecos, ['/fontes/montserrat.woff2', '/fontes/montserrat.woff2', '/fontes/roboto-flex.woff2', '/fontes/roboto-flex.woff2'])
    assert.doesNotMatch(css, /@import|https?:|\/\/[\w-]+\./)
  })

  it('003/D-2: o brilho forte fica no botão principal, no foco e no filtro ativo, e o médio, no título', () => {
    assert.match(css, /--brilho-forte: 0 0 4px rgb\(137 207 240 \/ \.9\), 0 0 14px rgb\(137 207 240 \/ \.65\), 0 0 34px rgb\(137 207 240 \/ \.4\);/)
    assert.match(css, /--brilho-medio: 0 0 8px rgb\(137 207 240 \/ \.45\);/)
    assert.match(css, /\n\.botao--primario \{[^}]*box-shadow: var\(--brilho-forte\);/)
    assert.match(css, /\n:focus-visible \{[^}]*box-shadow: var\(--brilho-forte\);/)
    assert.match(css, /\n\.pilula\[aria-pressed='true'\] \{[^}]*box-shadow: var\(--brilho-forte\);/)
    assert.equal(css.match(/var\(--brilho-forte\)/g)?.length, 3)
    assert.match(css, /\n\.barra__titulo \{[^}]*text-shadow: var\(--brilho-medio\);/)
  })

  it('003/D-18: a decoração não se mexe, e as transições duram 150 ms', () => {
    assert.doesNotMatch(css, /@keyframes/)
    assert.deepEqual([...css.matchAll(/animation: ([^;]+);/g)].map(([, valor]) => valor), ['none !important'])
    const transicoes = [...css.matchAll(/transition: ([^;]+);/g)].map(([, valor]) => valor).filter((valor) => valor !== 'none !important')
    assert.ok(transicoes.length > 0)
    for (const parte of transicoes.flatMap((valor) => valor.split(','))) assert.match(parte, /\b150ms\b/)
  })
})
