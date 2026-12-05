import { Classe } from "@designliquido/delegua/declaracoes";
import { TipoInferencia } from "@designliquido/delegua/inferenciador";
import { DeleguaFuncao, DeleguaModulo } from "@designliquido/delegua/interpretador/estruturas";

export function inferirTipoVariavel(
    variavel: string | number | Array<any> | boolean | null | undefined
): TipoInferencia {
    const tipo = typeof variavel;
    switch (tipo) {
        case 'string':
            return 'texto';
        case 'number':
            return 'número';
        case 'bigint':
            return 'longo';
        case 'boolean':
            return 'lógico';
        case 'undefined':
            return 'nulo';
        case 'object':
            if (Array.isArray(variavel)) return 'vetor';
            if (variavel === null) return 'nulo';
            if (variavel.constructor === DeleguaFuncao) return 'função';
            if (variavel.constructor === DeleguaModulo) return 'módulo';
            if (variavel.constructor === Classe) return 'objeto';
            return 'dicionário';
        case 'function':
            return 'função';
        case 'symbol':
            return 'símbolo';
    }
}
