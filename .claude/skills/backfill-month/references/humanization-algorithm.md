# Algoritmo de Humanização

Gera tempos que parecem registros reais de ponto, evitando padrões robóticos.

## Padrão Atual do Usuário

| Parâmetro | Valor |
|-----------|-------|
| Janela de início | 07:30–08:30 (média 08:00) |
| Saída pro almoço | 13:02–13:22 (sempre até 13:30), mais cedo nos dias de entrada cedo |
| Volta do almoço | 14:33–14:58 (sempre a partir de 14:30) |
| Duração do almoço | 75–118min |
| Piso de saída | 17:30 (sem teto) |
| Extra mensal | 5h a 6h sobre `dias × 8h`, valor quebrado |

A janela 13:30–14:30 está **sempre** dentro da pausa de almoço.

## Distribuição Gaussiana para Horário de Início

Use Box-Muller para gerar valores normais com:
- **Média**: meio da janela de início (ex: 08:00)
- **Desvio padrão**: ~16min
- **Clamp**: limites da janela (07:30–08:30)

```
function gaussianRandom(mean, stdDev):
  u1 = random()
  u2 = random()
  z0 = sqrt(-2 * ln(u1)) * cos(2 * PI * u2)
  return mean + z0 * stdDev
```

## Distribuição Uniforme para Variações de Duração

- **Manhã**: ±15min na duração do período AM
- **Almoço**: ±10min na duração do almoço (dentro do range 45-90min)
- **Tarde**: ajustada pelo balanceamento

## Correlação Início-Saída

Se o trabalhador começa **tarde**, tende a sair **tarde** proporcionalmente:
- `delta = startTime - baseStartTime`
- `endTimeAdjust = delta * 0.7` (70% de correlação)
- A saída é deslocada na mesma direção

## Geração por Dia (2 entries)

Para cada dia útil normal:

1. **Gerar startTime AM**:
   - `startMinutes = gaussianRandom(baseStart, randomness/2)`
   - Clamp entre `baseStart - randomness` e `baseStart + randomness`
   - Nunca exatamente redondo: se minutos === 0, adicione 1-5min aleatório

2. **Gerar endTime AM** (hora do almoço):
   - `amDuration = targetAM + uniformRandom(-15, +15)`
   - `endTimeAM = startTimeAM + amDuration`

3. **Gerar startTime PM** (volta do almoço):
   - `lunchDuration = baseLunch + uniformRandom(-10, +10)`
   - Clamp lunch entre minLunch e maxLunch configurados
   - `startTimePM = endTimeAM + lunchDuration`

4. **Gerar endTime PM**:
   - Calculado pelo balanceamento (veja abaixo)

## Correlação Almoço × Início

Como `saida = inicio + almoco + jornada`, com a jornada presa ao target, quem entra cedo só consegue sair depois das 17:30 se a pausa for maior. Duas correlações, ambas necessárias:

```
almoco = clamp(98 + (480 - inicioMinutos) * 0.7 + uniformRandom(-8, +8), 75, 118)
fimManha = clamp(13:02 + (inicioMinutos - 07:30) * 0.33 + uniformRandom(-5, +5), 13:02, 13:22)
```

Ex: entrada 07:40 → sai pro almoço ~13:05 e volta ~14:58 (113min); entrada 08:25 → sai ~13:20 e volta ~14:40 (80min).

**A segunda correlação não é cosmética.** Só alongar o almoço não basta: a volta é limitada a 14:58, então um dia de entrada cedo com fim de manhã às 13:20 tem o almoço capado em 98min e a saída cai no piso. Adiantar o fim da manhã é o que libera a pausa longa.

**Sintoma de que faltou isso:** vários dias terminando no mesmo minuto logo acima do piso (ex: 7 de 21 dias às 17:32). Esse é o padrão mais denunciador do arquivo — confira sempre antes de entregar.

## Balanceamento do Total

Após gerar início, fim da manhã e almoço de todos os dias:

1. Para cada dia, calcule `jornadaMinima = AM + (pisoSaida - pmStart)`
2. Verifique que `Σ jornadaMinima ≤ totalTarget`. Se não couber, alongue os almoços ou aumente o total — **nunca** baixe o piso de saída sem perguntar ao usuário
3. Inicialize `jornada[i] = max(jornadaMinima[i], targetDiario + uniformRandom(-20, +20))`
4. Enquanto `Σ jornada != totalTarget`, ajuste ±1min em dias sorteados, aceitando só se o dia continuar `>= jornadaMinima` e dentro de `targetDiario ± tolerancia`
5. `pmEnd = pmStart + (jornada - AM)`, aplicando o anti-redondo e devolvendo os minutos deslocados na folga de outro dia

**Saídas grudadas no piso:** se muitos dias terminarem no mesmo minuto logo acima do piso, o padrão fica artificial. Como `saida = inicio + almoco + jornada`, a correção é alongar os almoços (mais folga acima do piso), não mexer no piso.

## Anti-Padrão: Sem Horários Redondos

Após calcular cada timestamp, verifique:
- Se os minutos forem `:00` **ou** `:30`: desloque 1-4 minutos aleatórios
- O deslocamento nunca pode jogar o horário fora da janela do usuário: se `m + n` passa do limite superior (ex: início 08:30 numa janela que termina 08:30), desloque para baixo
- Timestamps sempre com `:00.000Z` nos segundos (sem sub-minuto)
- **Exceção:** horários reais informados pelo usuário ficam exatos, mesmo redondos (ex: "saí pro almoço às 11h" → `11:00`)

## Dias com Horários Informados pelo Usuário

Quando o usuário relata horários reais de um dia específico (ex: "dia 29 almocei de 11h às 12h27"), fixe esses timestamps e trate o dia como restrição: o início continua sorteado na janela, e a tarde absorve o ajuste para a jornada fechar no target.

## Formato de ID

`{monthAbbrev}-{DD}-{am|pm}`

Abreviações: jan, feb, mar, apr, may, jun, jul, aug, sep, oct, nov, dec

Exemplos: `mar-02-am`, `mar-02-pm`, `apr-15-am`

## Conversão UTC

Todos os timestamps são armazenados em UTC:
- `utcTimestamp = localTimestamp - timezoneOffset`
- Ex: local 09:07 BRT (UTC-3) → UTC 12:07
