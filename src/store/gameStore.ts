import type { RoundAnswer, Song, Team, YearTolerance } from '../models/gameTypes'

export const teamColors = [
  '#FF6B55', '#55C7FF', '#B985FF', '#FF77AD',
  '#F97316', '#EAB308', '#22C55E', '#3B82F6',
]

export const demoSongs: Song[] = [
  { id: 'demo-1', artist: 'Queen', title: 'Radio Ga Ga', releaseYear: 1984, fragmentStartMs: 40000 },
  { id: 'demo-2', artist: 'Madonna', title: 'Like a Prayer', releaseYear: 1989, fragmentStartMs: 35000 },
  { id: 'demo-3', artist: 'a-ha', title: 'Take On Me', releaseYear: 1985, fragmentStartMs: 42000 },
  { id: 'demo-4', artist: 'Michael Jackson', title: 'Billie Jean', releaseYear: 1983, fragmentStartMs: 51000 },
  { id: 'demo-5', artist: 'Whitney Houston', title: 'I Wanna Dance with Somebody', releaseYear: 1987, fragmentStartMs: 30000 },
  { id: 'demo-6', artist: 'Tears for Fears', title: 'Everybody Wants to Rule the World', releaseYear: 1985, fragmentStartMs: 46000 },
  { id: 'demo-7', artist: 'The Weeknd', title: 'Blinding Lights', releaseYear: 2019, fragmentStartMs: 58000 },
  { id: 'demo-8', artist: 'ABBA', title: 'Gimme! Gimme! Gimme!', releaseYear: 1979, fragmentStartMs: 39000 },
  { id: 'demo-9', artist: 'Fleetwood Mac', title: 'Dreams', releaseYear: 1977, fragmentStartMs: 25000 },
  { id: 'demo-10', artist: 'Outkast', title: 'Hey Ya!', releaseYear: 2003, fragmentStartMs: 32000 },
]

export const makeDemoSongs = (teams: Team[], songsPerTeam: number): Song[] =>
  teams.flatMap((team, teamIndex) =>
    Array.from({ length: songsPerTeam }, (_, roundIndex) => {
      const sample = demoSongs[(roundIndex + teamIndex * 3) % demoSongs.length]
      return { ...sample, id: `${sample.id}-${team.id}`, teamId: team.id }
    }),
  )

export const isYearCorrect = (
  enteredYear: number | undefined,
  actualYear: number,
  tolerance: YearTolerance,
) => enteredYear !== undefined && Math.abs(enteredYear - actualYear) <= tolerance

export const normalizeAnswer = (value: string) =>
  value.normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ')

function stripFeaturing(value: string) {
  return value.replace(/\s*(?:\(|\[)?\s*(?:feat(?:uring)?|ft)\.?\s+.*$/i, '').trim()
}

function answerForms(value: string, kind: 'artist' | 'title') {
  const normalized = normalizeAnswer(stripFeaturing(value))
  const withoutConjunctions = kind === 'artist'
    ? normalized.replace(/\band\b/g, ' ').replace(/\s+/g, ' ').trim()
    : normalized
  const withoutArticle = withoutConjunctions.replace(/^(?:the|a|an)\s+/, '')
  const phrases = new Set([normalized, withoutConjunctions, withoutArticle])
  return [...new Set([...phrases].flatMap((phrase) => [phrase, phrase.replace(/\s/g, '')]))]
    .filter(Boolean)
}

function editDistance(left: string, right: string) {
  const distances = Array.from({ length: left.length + 1 }, (_, row) =>
    Array.from({ length: right.length + 1 }, (_, column) => row === 0 ? column : column === 0 ? row : 0),
  )
  for (let row = 1; row <= left.length; row += 1) {
    for (let column = 1; column <= right.length; column += 1) {
      distances[row][column] = Math.min(
        distances[row - 1][column] + 1,
        distances[row][column - 1] + 1,
        distances[row - 1][column - 1] + Number(left[row - 1] !== right[column - 1]),
      )
      if (row > 1 && column > 1 && left[row - 1] === right[column - 2] && left[row - 2] === right[column - 1]) {
        distances[row][column] = Math.min(distances[row][column], distances[row - 2][column - 2] + 1)
      }
    }
  }
  return distances[left.length][right.length]
}

function phoneticKey(value: string) {
  const groups: Record<string, string> = {
    b: '1', f: '1', p: '1', v: '1',
    c: '2', g: '2', j: '2', k: '2', q: '2', s: '2', x: '2', z: '2',
    d: '3', t: '3',
    l: '4',
    m: '5', n: '5',
    r: '6',
  }
  return value.split(' ').map((word) => {
    let previous = ''
    return [...word].map((character) => {
      const code = groups[character] ?? ''
      if (!code) {
        if (/[aeiouy]/.test(character)) previous = ''
        return ''
      }
      if (code === previous) return ''
      previous = code
      return code
    }).join('')
  }).filter(Boolean).join(' ')
}

function similarAnswer(left: string, right: string, kind: 'artist' | 'title') {
  const leftForms = answerForms(left, kind)
  const rightForms = answerForms(right, kind)
  for (const leftForm of leftForms) {
    for (const rightForm of rightForms) {
      if (leftForm === rightForm) return true
      const shorterLength = Math.min(leftForm.length, rightForm.length)
      const allowedDistance = shorterLength < 4 ? 0 : shorterLength < 8 ? 1 : Math.min(3, Math.floor(shorterLength / 8))
      if (allowedDistance && editDistance(leftForm, rightForm) <= allowedDistance) return true
      const leftSound = phoneticKey(leftForm)
      if (leftSound.length >= 2 && leftSound === phoneticKey(rightForm)) return true
    }
  }
  return false
}

export function isAnswerCorrect(
  entered: string,
  actual: string,
  kind: 'artist' | 'title',
  artistNames?: string[],
) {
  const enteredCandidates = kind === 'artist'
    ? [stripFeaturing(entered), ...stripFeaturing(entered).split(/\s*,\s*/)]
    : [stripFeaturing(entered)]
  const actualCandidates = kind === 'artist'
    ? [stripFeaturing(actual), ...(artistNames ?? actual.split(/\s*,\s*/)).map(stripFeaturing)]
    : [stripFeaturing(actual)]
  return enteredCandidates.some((candidate) =>
    candidate && actualCandidates.some((actualCandidate) => actualCandidate && similarAnswer(candidate, actualCandidate, kind)),
  )
}

export const scoreAnswer = (answer: RoundAnswer) =>
  Number(answer.artistCorrect) + Number(answer.titleCorrect) + Number(answer.yearCorrect)
