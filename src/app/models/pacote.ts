export const CONTINENTES = [
  'América do Sul',
  'América do Norte',
  'América Central',
  'Europa',
  'Ásia',
  'África',
] as const;

export type Continente = (typeof CONTINENTES)[number];

export interface Pacote {
    id: string;
    titulo: string;
    destino: string;
    continente?: Continente;
    descricao: string;
    imagem: string;
    preco: number;
    duracao: number;
    hospedagem: string;
    transporte: string;
}

export type DadosPacote = Omit<Pacote, 'id'>;
