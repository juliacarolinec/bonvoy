import { Component, computed, inject, input } from '@angular/core';
import type { Pacote } from '../models/pacote';
import { CalendarioPromocao, obterPromocaoAtiva } from '../services/promocao';

@Component({
  selector: 'app-selo-promocao',
  standalone: true,
  template: `
    @if (emPromocao()) {
      <img src="/selo-promocao.png" alt="Em promoção" />
    }
  `,
  styles: [`
    :host {
      position: absolute;
      top: 0.6rem;
      left: 0.6rem;
      z-index: 1;
      width: clamp(3.25rem, 6vw, 4.5rem);
      aspect-ratio: 1;
      overflow: hidden;
      pointer-events: none;
    }

    img {
      position: absolute;
      top: -20.39%;
      left: -36.86%;
      width: 173.71%;
      max-width: none;
      height: auto;
    }
  `],
})
export class SeloPromocaoComponent {
  readonly pacote = input.required<Pacote>();

  private readonly calendario = inject(CalendarioPromocao);

  protected readonly emPromocao = computed(() =>
    obterPromocaoAtiva(this.pacote(), this.calendario.hoje()) !== null
  );
}