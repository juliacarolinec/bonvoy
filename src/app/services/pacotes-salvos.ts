import { computed, inject, Injectable, linkedSignal } from '@angular/core';
import { SessaoEquipeService } from './sessao-equipe';
import { HttpClient } from '@angular/common/http';

interface PacoteSalvo {
  id: string;
  usuarioId: string;
  pacoteId: string;
}

@Injectable({ providedIn: 'root' })
export class PacotesSalvosService {
  private readonly http = inject(HttpClient);
  private readonly sessao = inject(SessaoEquipeService);
  private readonly url = 'http://localhost:3000/pacotesSalvos';

  private readonly usuarioId = computed(() => {
    const usuario = this.sessao.usuario();
    return usuario?.tipo === 'cliente' ? usuario.id : null;
  });

  private readonly estado = linkedSignal({
    source: this.usuarioId,
    computation: () => ({
      favoritos: [] as PacoteSalvo[],
      carregado: false,
      ocupado: false,
      erro: '',
    }),
  });

  readonly podeSalvar = computed(() => this.usuarioId() !== null);
  readonly ids = computed(() => this.estado().favoritos.map((item) => item.pacoteId));
  readonly carregado = computed(() => this.estado().carregado);
  readonly ocupado = computed(() => this.estado().ocupado);
  readonly erro = computed(() => this.estado().erro);

  carregar(): void {
    const usuarioId = this.usuarioId();
    const atual = this.estado();
    if (!usuarioId || atual.ocupado) return;

    const emAndamento = { ...atual, ocupado: true, erro: '' };
    this.estado.set(emAndamento);

    const filtro = JSON.stringify({ usuarioId: { eq: usuarioId } });

    this.http.get<PacoteSalvo[]>(this.url, { params: { _where: filtro } }).subscribe({
      next: (favoritos) => {
        if (this.estado() !== emAndamento) return;
        this.estado.set({ favoritos, carregado: true, ocupado: false, erro: '' });
      },
      error: () => {
        if (this.estado() !== emAndamento) return;
        this.estado.set({
          ...atual,
          erro: 'Não foi possível carregar os pacotes salvos.',
        });
      },
    });
  }

  alternar(pacoteId: string): void {
    const usuarioId = this.usuarioId();
    const atual = this.estado();
    if (!usuarioId || atual.ocupado || !atual.carregado) return;

    const existente = atual.favoritos.find((item) => item.pacoteId === pacoteId);
    const requisicao = existente
      ? this.http.delete<PacoteSalvo>(`${this.url}/${existente.id}`)
      : this.http.post<PacoteSalvo>(this.url, { usuarioId, pacoteId });

    const emAndamento = { ...atual, ocupado: true, erro: '' };
    this.estado.set(emAndamento);

    requisicao.subscribe({
      next: (registro) => {
        if (this.estado() !== emAndamento) return;

        const favoritos = existente
          ? atual.favoritos.filter((item) => item.id !== existente.id)
          : [...atual.favoritos, registro];

        this.estado.set({ ...emAndamento, favoritos, ocupado: false });
      },
      error: () => {
        if (this.estado() !== emAndamento) return;
        this.estado.set({
          ...atual,
          erro: 'Não foi possível atualizar os pacotes salvos.',
        });
      },
    });
  }
}