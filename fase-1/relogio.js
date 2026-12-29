// O navegador pode interromper requestAnimationFrame ao minimizar a janela.
// Um único agendamento atende a animação e as etapas de carga nos dois modos.
const Relogio = (() => {
  'use strict';
  let quadro, temporizador;
  let fila = new Set();

  function executar(agora) {
    const atual = fila;
    fila = new Set();
    quadro = temporizador = undefined;
    for (const tarefa of atual) tarefa(agora);
  }

  function programar() {
    if (quadro !== undefined) cancelAnimationFrame(quadro);
    if (temporizador !== undefined) clearTimeout(temporizador);
    quadro = temporizador = undefined;
    if (!fila.size) return;
    if (document.hidden) temporizador = setTimeout(() => executar(performance.now()), 40);
    else quadro = requestAnimationFrame(executar);
  }

  function pedir(tarefa) {
    const ocioso = !fila.size;
    fila.add(tarefa);
    if (ocioso) programar();
  }

  function cancelar(tarefa) {
    if (fila.delete(tarefa) && !fila.size) programar();
  }

  document.addEventListener('visibilitychange', programar);
  return { pedir, cancelar };
})();
