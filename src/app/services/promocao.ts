import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, interval, map } from 'rxjs';
import type { Pacote } from '../models/pacote';

export function dataLocal(data = new Date()): string {
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${data.getFullYear()}-${mes}-${dia}`;
}

export function dataValida(data: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;

    const instante = new Date(`${data}T00:00:00Z`);

    return Number.isFinite(instante.getTime()) &&
        instante.toISOString().slice(0, 10) === data;
}

export function obterPromocaoAtiva(
    pacote: Pick<Pacote, 'preco' | 'promocao'>,
    hoje = dataLocal(),
) {
    const promocao = pacote.promocao;

    return promocao &&
        Number.isFinite(promocao.preco) &&
        promocao.preco > 0 &&
        promocao.preco < pacote.preco &&
        dataValida(promocao.ate) &&
        promocao.ate >= hoje
        ? promocao
        : null;
}

export function precoVigente(pacote: Pacote, hoje: string): number {
    return obterPromocaoAtiva(pacote, hoje)?.preco ?? pacote.preco;
}

@Injectable({ providedIn: 'root' })
export class CalendarioPromocao {
    readonly hoje = toSignal(
        interval(30_000).pipe(map(() => dataLocal()), distinctUntilChanged()),
        { initialValue: dataLocal() },
    );
}