// Projetos do carrossel. Troque o que está entre [colchetes].
//
// Campos:
//  - number:      número do card (aparece grande, em contorno, quando não há imagem)
//  - title / description: texto do card (descrição em uma linha)
//  - image:       caminho de uma imagem em /public (ex.: '/projetos/kanbee.png'). Vazio = placeholder.
//  - thumbnail:   'kanban' usa a miniatura desenhada do Kanbee. Qualquer outro valor = placeholder.
//  - background:  fundo da miniatura quando não há imagem
//  - href:        link do projeto (deixe '' para o card não ser link)
export const projects = [
  {
    id: 'kanbee',
    number: '01',
    title: 'Kanbee',
    description: 'Gestor de tarefas estilo Trello, com front-end e back-end.',
    image: '',
    thumbnail: 'kanban',
    background: 'linear-gradient(135deg, #27154f, #3a2a7a)',
    href: '',
  },
  {
    id: 'projeto-02',
    number: '02',
    title: '[Nome do projeto]',
    description: '[Uma linha: o desafio e o seu papel.]',
    image: '',
    thumbnail: '',
    background: 'linear-gradient(135deg, #1c1236, #4a2a6b)',
    href: '',
  },
  {
    id: 'projeto-03',
    number: '03',
    title: '[Nome do projeto]',
    description: '[Uma linha: o desafio e o seu papel.]',
    image: '',
    thumbnail: '',
    background: 'linear-gradient(135deg, #1b1b4a, #2f3f9a)',
    href: '',
  },
  {
    id: 'projeto-04',
    number: '04',
    title: '[Nome do projeto]',
    description: '[Uma linha: o desafio e o seu papel.]',
    image: '',
    thumbnail: '',
    background: 'linear-gradient(135deg, #2a1236, #6b2a5e)',
    href: '',
  },
];

// Último card do carrossel
export const allProjects = {
  label: 'ver todos os projetos',
  href: '#projetos', // troque pelo seu Behance, GitHub ou página de projetos
};
