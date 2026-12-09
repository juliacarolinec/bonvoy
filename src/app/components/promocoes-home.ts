import { Component, computed, ElementRef, inject, input, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { interval } from 'rxjs';
import type { Pacote } from '../models/pacote';
import { CalendarioPromocao, obterPromocaoAtiva } from '../services/promocao';
import { PrecoPacoteComponent } from './preco-pacote';
import { SeloPromocaoComponent } from './selo-promocao';

@Component({
  selector: 'app-promocoes-home',
  standalone: true,
  imports: [RouterLink, PrecoPacoteComponent, SeloPromocaoComponent],
  templateUrl: './promocoes-home.html',
  styleUrl: './promocoes-home.css',
})
export class PromocoesHomeComponent {
  readonly pacotes = input.required<readonly Pacote[]>();

  private readonly calendario = inject(CalendarioPromocao);
  private readonly trilho = viewChild<ElementRef<HTMLElement>>('trilho');
  private readonly movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');

  protected readonly ofertas = computed(() => {
    const hoje = this.calendario.hoje();
    return this.pacotes().filter((pacote) => obterPromocaoAtiva(pacote, hoje));
  });

  protected readonly podeRolar = computed(() => this.ofertas().length > 3);

  constructor() {
    interval(10_000).pipe(takeUntilDestroyed()).subscribe(() => {
      const trilho = this.trilho()?.nativeElement;
      if (!this.podeRolar() || !trilho || trilho.matches(':focus-within')) return;

      const { top, bottom } = trilho.getBoundingClientRect();

      if (top < window.innerHeight && bottom > 0) {
        this.mover(1);
      }
    });
  }

  protected mover(direcao: -1 | 1): void {
    const trilho = this.trilho()?.nativeElement;
    if (!this.podeRolar() || !trilho || trilho.children.length < 2) return;

    const limite = trilho.scrollWidth - trilho.clientWidth;
    if (limite <= 0) return;

    const primeiro = trilho.children[0].getBoundingClientRect();
    const segundo = trilho.children[1].getBoundingClientRect();
    const passo = segundo.left - primeiro.left;
    const atual = trilho.scrollLeft;

    if (direcao === 1 && atual >= limite - 1) {
      trilho.scrollTo({ left: 0 });
      return;
    }

    if (direcao === -1 && atual <= 1) {
      trilho.scrollTo({ left: limite });
      return;
    }

    const destino = (Math.round(atual / passo) + direcao) * passo;

    trilho.scrollTo({
      left: Math.max(0, Math.min(limite, destino)),
      behavior: this.movimentoReduzido.matches ? 'auto' : 'smooth',
    });
  }
}