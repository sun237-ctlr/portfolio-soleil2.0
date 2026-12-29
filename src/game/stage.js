// remonte dans le jeu, devant l'étape demandée
export function playStage(i, last = 11) {
  const game = document.querySelector('.game')
  const stage = game.querySelector('.stage')
  window.scrollTo({ top: game.offsetTop - 68 + ((game.offsetHeight - stage.offsetHeight) * i) / last, behavior: 'instant' })
}
