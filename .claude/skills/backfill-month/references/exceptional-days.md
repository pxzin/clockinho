# Dias Excepcionais

## Tipos de Dia

| Tipo | Entries | Duração | Descrição |
|------|---------|---------|-----------|
| `normal` | 2 (AM + PM) | ~8h (dailyTarget) | Dia útil padrão |
| `overtime` | 2 (AM + PM) | > dailyTarget | Dia com horas extras, PM mais longo |
| `half-day` | 1 (AM) | ~4h (dailyTarget/2) | Meio-período, apenas manhã |
| `holiday` | 0 | 0 | Feriado nacional/municipal |
| `absence` | 0 | 0 | Falta, atestado, etc. |
| `vacation` | 0 | 0 | Férias |
| `weekend` | 0 | 0 | Sábado/Domingo (automático) |

## Geração por Tipo

### Normal
- 2 entries: AM (entrada → almoço) + PM (volta → saída)
- Total ≈ dailyTarget ± dailyTolerance

### Overtime
- 2 entries: AM + PM
- PM tem duração estendida
- Total > dailyTarget (obrigatório)
- Extra típico: 1-4h além do target

### Half-day
- 1 entry: apenas AM
- Total ≈ dailyTarget / 2 ± dailyTolerance

### Holiday / Absence / Vacation / Weekend
- Nenhuma entry gerada
- Data adicionada à lista `excludedDates` do config

## Feriados Nacionais do Brasil

O agente deve sugerir automaticamente os feriados que caem no mês solicitado.

### Feriados Fixos

| Data | Feriado |
|------|---------|
| 01/01 | Confraternização Universal |
| 21/04 | Tiradentes |
| 01/05 | Dia do Trabalho |
| 07/09 | Independência do Brasil |
| 12/10 | Nossa Senhora Aparecida |
| 02/11 | Finados |
| 15/11 | Proclamação da República |
| 25/12 | Natal |

### Feriados Móveis (calcular por ano)

| Feriado | Regra |
|---------|-------|
| Carnaval (segunda) | 48 dias antes da Páscoa |
| Carnaval (terça) | 47 dias antes da Páscoa |
| Quarta de Cinzas (ponto facultativo) | 46 dias antes da Páscoa |
| Sexta-feira Santa | 2 dias antes da Páscoa |
| Páscoa | Domingo (Computus algoritmo) |
| Corpus Christi | 60 dias após a Páscoa |

### Cálculo da Páscoa (Algoritmo de Meeus)

Para calcular a Páscoa de um ano:
```
a = year % 19
b = floor(year / 100)
c = year % 100
d = floor(b / 4)
e = b % 4
f = floor((b + 8) / 25)
g = floor((b - f + 1) / 3)
h = (19*a + b - d - g + 15) % 30
i = floor(c / 4)
k = c % 4
l = (32 + 2*e + 2*i - h - k) % 7
m = floor((a + 11*h + 22*l) / 451)
month = floor((h + l - 7*m + 114) / 31)
day = ((h + l - 7*m + 114) % 31) + 1
```

### Exemplos por Ano

**2026:**
- Carnaval: 16-17/02
- Sexta-feira Santa: 03/04
- Páscoa: 05/04
- Corpus Christi: 04/06

**2025:**
- Carnaval: 03-04/03
- Sexta-feira Santa: 18/04
- Páscoa: 20/04
- Corpus Christi: 19/06

## Interação com o Usuário

1. Identifique todos os feriados do mês solicitado
2. Apresente a lista e pergunte se todos se aplicam
3. Pergunte sobre dias adicionais: faltas, férias, meio-período, overtime
4. Agrupe todos os dias excepcionais nas listas do config:
   - `excludedDates`: holidays + absences + vacation
   - `overtimeDates`: overtime days
   - `halfDayDates`: half-day days
