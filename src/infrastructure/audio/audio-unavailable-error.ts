/** Não há como tocar o áudio: sem mp3 e sem síntese de voz, ou as duas falharam. */
export class AudioUnavailableError extends Error {
  constructor(message = 'Áudio indisponível neste navegador.') {
    super(message);
    this.name = 'AudioUnavailableError';
  }
}
