# Algoritmo de Humanização

Gera tempos que parecem registros reais de ponto, evitando padrões robóticos.

## Distribuição Gaussiana para Horário de Início

Use Box-Muller para gerar valores normais com:
- **Média**: horário de início configurado (ex: 09:00)
- **Desvio padrão**: `randomness / 2` (ex: 15min para randomness de 30min)
- **Clamp**: ±randomness do horário base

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

## Balanceamento do Total

Após gerar AM e lunch para todos os dias:

1. Calcule o `totalGerado` = soma de todas as durações AM
2. Calcule o `totalRestante` = `totalTarget - totalGerado`
3. Distribua o `totalRestante` entre os períodos PM de dias normais
4. Para cada dia normal PM:
   - `pmBase = totalRestante / numNormalDays`
   - `pmDuration = pmBase + uniformRandom(-10, +10)`
5. Ajuste o último dia para que o total feche exatamente

## Anti-Padrão: Sem Horários Redondos

Após calcular cada timestamp, verifique:
- Se minutos === 0 e segundos === 0: adicione 1-9 minutos aleatórios
- Timestamps sempre com `:00.000Z` nos segundos (sem sub-minuto), mas minutos nunca :00 em todos os dias

## Formato de ID

`{monthAbbrev}-{DD}-{am|pm}`

Abreviações: jan, feb, mar, apr, may, jun, jul, aug, sep, oct, nov, dec

Exemplos: `mar-02-am`, `mar-02-pm`, `apr-15-am`

## Conversão UTC

Todos os timestamps são armazenados em UTC:
- `utcTimestamp = localTimestamp - timezoneOffset`
- Ex: local 09:07 BRT (UTC-3) → UTC 12:07
