export const impact = {
  pl: [
    { value: '<2 dni', label: 'Skrócenie cycle time' },
    { value: '>85%', label: 'Przewidywalność realizacji sprintów' },
    { value: '7 → 3', label: 'Tygodnie pełnego cyklu informacji zwrotnej z eksperymentów w organizacji mobilnej' },
    { value: '13 → 25', label: 'Rozwój zespołu, uporządkowanie rytmu dostarczania i standardów pracy dla około 25 inżynierów' }
  ],
  en: [
    { value: '<2 days', label: 'Reduced cycle time' },
    { value: '>85%', label: 'Sprint predictability' },
    { value: '7 → 3', label: 'Weeks for the full experimentation feedback cycle across the mobile organization' },
    { value: '13 → 25', label: 'Grew the team, structured delivery cadence and established clear operational standards for around 25 engineers' }
  ]
} as const

export const works = [
  { pl:'Wystąpienie', en:'Talk', title:'Efficient Teams', url:'https://vimeo.com/844165894' },
  { pl:'Artykuł', en:'Article', title:'The Change · Flutter', url:'https://oziemski.medium.com/the-change-or-how-to-write-flutter-apps-to-not-go-mad-b918f0f9c634' },
  { pl:'Artykuł', en:'Article', title:'Unit testing with Coroutines', url:'https://oziemski.medium.com/how-to-unit-test-code-with-coroutines-50c1640f6bef' }
] as const
