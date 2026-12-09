import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';
import type { Pacote } from '../../models/pacote';
import { PacoteService } from '../../services/pacote.service';
import { PrecoPacoteComponent } from '../../components/preco-pacote';
import { PromocoesHomeComponent } from '../../components/promocoes-home';
import { SeloPromocaoComponent } from '../../components/selo-promocao';

const IDS_DESTAQUE = ['1', '11', '2', '12', '13', '7'];

@Component({
  imports: [RouterLink, PrecoPacoteComponent, PromocoesHomeComponent, SeloPromocaoComponent],
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent {

  private readonly pacotes = inject(PacoteService);
  private readonly carrossel = viewChild<ElementRef<HTMLElement>>('carrossel');
  private readonly trilho = viewChild<ElementRef<HTMLElement>>('trilho');
  private readonly movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
  protected readonly catalogo = signal<Pacote[]>([]);

  protected readonly destaques = signal<Pacote[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erro = signal('');
  protected readonly pausado = signal(this.movimentoReduzido.matches);

  protected readonly formatoPreco = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  constructor() {
    this.pacotes.listar().pipe(takeUntilDestroyed()).subscribe({
      next: (pacotes) => {
        const porId = new Map(pacotes.map((pacote) => [pacote.id, pacote]));
        const selecionados = IDS_DESTAQUE
          .map((id) => porId.get(id))
          .filter((pacote): pacote is Pacote => pacote !== undefined);
        const restantes = pacotes.filter((pacote) => !IDS_DESTAQUE.includes(pacote.id));

        this.catalogo.set(pacotes);
        this.destaques.set([...selecionados, ...restantes].slice(0, 6));
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os pacotes em destaque.');
        this.carregando.set(false);
      },
    });

    interval(10_000).pipe(takeUntilDestroyed()).subscribe(() => {
      const trilho = this.trilho()?.nativeElement;
      if (!trilho || trilho.matches(':focus-within')) return;

      const { top, bottom } = trilho.getBoundingClientRect();

      if (top < window.innerHeight && bottom > 0) {
        this.mover(1);
      }
    });
  }

  protected mover(direcao: -1 | 1): void {
    const trilho = this.trilho()?.nativeElement;
    if (!trilho || trilho.children.length < 2) return;

    const limite = trilho.scrollWidth - trilho.clientWidth;
    if (limite <= 0) return;

    const primeiro = trilho.children[0].getBoundingClientRect();
    const segundo = trilho.children[1].getBoundingClientRect();
    const passo = segundo.left - primeiro.left;
    const atual = trilho.scrollLeft;
    const reiniciar = direcao === 1 && atual >= limite - 1;
    const irAoFinal = direcao === -1 && atual <= 1;

    let destino = (Math.round(atual / passo) + direcao) * passo;

    if (reiniciar) destino = 0;
    if (irAoFinal) destino = limite;

    trilho.scrollTo({
      left: Math.max(0, Math.min(limite, destino)),
      behavior: this.movimentoReduzido.matches || reiniciar || irAoFinal ? 'auto' : 'smooth',
    });
  }
}
