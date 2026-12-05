import { Agrupamento, Atribuir, Binario, FimPara, Leia, Literal, Logico, Variavel } from '@designliquido/delegua/construtos';
import {
    Bloco,
    CabecalhoPrograma,
    Declaracao,
    Escolha,
    Escreva,
    EscrevaMesmaLinha,
    Expressao,
    InicioAlgoritmo,
    Para,
    Se,
    Var,
} from '@designliquido/delegua/declaracoes';
import { SimboloInterface } from '@designliquido/delegua/interfaces';

import tiposDeSimbolosDelegua from '@designliquido/delegua/tipos-de-simbolos/delegua';

/**
 * Este tradutor reverso traduz de VisuAlg para Delégua.
 */
export class TradutorReversoVisuAlg {
    indentacao: number = 0;

    traduzirSimboloOperador(operador: SimboloInterface): string {
        switch (operador.tipo) {
            case tiposDeSimbolosDelegua.ADICAO:
                return '+';
            case tiposDeSimbolosDelegua.BIT_AND:
                return '&';
            case tiposDeSimbolosDelegua.BIT_OR:
                return '|';
            case tiposDeSimbolosDelegua.CIRCUMFLEXO:
                return '^';
            case tiposDeSimbolosDelegua.BIT_NOT:
                return '~';
            case tiposDeSimbolosDelegua.DIFERENTE:
                return '!=';
            case tiposDeSimbolosDelegua.DIVISAO:
                return '/';
            case tiposDeSimbolosDelegua.E:
                return 'e';
            case tiposDeSimbolosDelegua.EXPONENCIACAO:
                return '**';
            case tiposDeSimbolosDelegua.IGUAL:
                return '=';
            case tiposDeSimbolosDelegua.IGUAL_IGUAL:
                return '==';
            case tiposDeSimbolosDelegua.MAIOR:
                return '>';
            case tiposDeSimbolosDelegua.MAIOR_IGUAL:
                return '>=';
            case tiposDeSimbolosDelegua.MENOR:
                return '<';
            case tiposDeSimbolosDelegua.MENOR_IGUAL:
                return '<=';
            case tiposDeSimbolosDelegua.MODULO:
                return '%';
            case tiposDeSimbolosDelegua.MULTIPLICACAO:
                return '*';
            case tiposDeSimbolosDelegua.OU:
                return 'ou';
            case tiposDeSimbolosDelegua.SUBTRACAO:
                return '-';
        }
    }

    traduzirConstrutoAgrupamento(agrupamento: Agrupamento): string {
        return this.dicionarioConstrutos.get(agrupamento.constructor)(agrupamento.expressao || agrupamento);
    }

    traduzirConstrutoAtribuir(atribuir: Atribuir): string {
        const alvo = atribuir.alvo as Variavel;
        let resultado = alvo.simbolo.lexema;
        resultado += ' = ' + this.dicionarioConstrutos.get(atribuir.valor.constructor)(atribuir.valor);
        return resultado;
    }

    traduzirConstrutoBinario(binario: Binario): string {
        let resultado = '';
        if (binario.esquerda instanceof Agrupamento)
            resultado += '(' + this.dicionarioConstrutos.get(binario.esquerda.constructor)(binario.esquerda) + ')';
        else resultado += this.dicionarioConstrutos.get(binario.esquerda.constructor)(binario.esquerda);

        let operador = this.traduzirSimboloOperador(binario.operador);
        resultado += ` ${operador} `;

        if (binario.direita instanceof Agrupamento)
            resultado += '(' + this.dicionarioConstrutos.get(binario.direita.constructor)(binario.direita) + ')';
        else resultado += this.dicionarioConstrutos.get(binario.direita.constructor)(binario.direita);

        return resultado;
    }

    traduzirConstrutoFimPara(fimPara: FimPara): string {
        if (fimPara.incremento === null || fimPara.incremento === undefined) {
            return '';
        }

        const expressao = fimPara.incremento as Expressao;
        const atribuir = expressao.expressao as Atribuir;
        const alvo = atribuir.alvo as Variavel;
        const variavel = alvo.simbolo.lexema;
        return `${variavel}++`;
    }

    traduzirConstrutoLiteral(literal: Literal): string {
        if (typeof literal.valor === 'string') return `'${literal.valor}'`;
        return String(literal.valor);
    }

    traduzirConstrutoVariavel(variavel: Variavel): string {
        return variavel.simbolo.lexema;
    }

    logicaComumBlocoEscopo(declaracoes: Declaracao[]): string {
        let resultado = '{\n';
        this.indentacao += 4;

        if (typeof declaracoes[Symbol.iterator] === 'function') {
            for (const declaracaoOuConstruto of declaracoes) {
                resultado += ' '.repeat(this.indentacao);
                const construtor = declaracaoOuConstruto.constructor;
                if (this.dicionarioConstrutos.has(construtor)) {
                    resultado += this.dicionarioConstrutos.get(construtor)(declaracaoOuConstruto);
                } else {
                    resultado += this.dicionarioDeclaracoes.get(construtor)(declaracaoOuConstruto);
                }

                resultado += '\n';
            }
        }

        this.indentacao -= 4;
        resultado += ' '.repeat(this.indentacao) + '}\n';
        return resultado;
    }

    traduzirDeclaracaoBloco(declaracaoBloco: Bloco): string {
        return this.logicaComumBlocoEscopo(declaracaoBloco.declaracoes);
    }

    logicaComumCaminhosEscolha(caminho: any): string {
        let resultado = '';
        this.indentacao += 4;
        resultado += ' '.repeat(this.indentacao);
        if (caminho?.condicoes?.length) {
            for (let condicao of caminho.condicoes) {
                resultado += 'caso ' + this.dicionarioConstrutos.get(condicao.constructor)(condicao) + ':\n';
                resultado += ' '.repeat(this.indentacao);
            }
        }
        if (caminho?.declaracoes?.length) {
            for (let declaracao of caminho.declaracoes) {
                resultado += ' '.repeat(this.indentacao + 4);
                resultado += this.dicionarioDeclaracoes.get(declaracao.constructor)(declaracao) + '\n';
            }
            resultado += ' '.repeat(this.indentacao + 4);
        }

        this.indentacao -= 4;
        return resultado;
    }

    traduzirDeclaracaoEscolha(declaracaoEscolha: any): string {
        let resultado = 'escolha (';
        resultado +=
            this.dicionarioConstrutos.get(declaracaoEscolha.identificadorOuLiteral.constructor)(
                declaracaoEscolha.identificadorOuLiteral
            ) + ') {\n';

        for (let caminho of declaracaoEscolha.caminhos) {
            resultado += this.logicaComumCaminhosEscolha(caminho);
        }

        if (declaracaoEscolha.caminhoPadrao) {
            resultado += ' '.repeat(4);
            resultado += 'padrao:\n';
            resultado += this.logicaComumCaminhosEscolha(declaracaoEscolha.caminhoPadrao);
        }

        resultado += '}\n';
        return resultado;
    }

    traduzirDeclaracaoEscreva(declaracaoEscreva: any): string {
        let resultado = 'escreva(';
        for (const argumento of declaracaoEscreva.argumentos) {
            const valor = this.dicionarioConstrutos.get(argumento.expressao.constructor)(argumento.expressao);
            resultado += valor + ', ';
        }

        resultado = resultado.slice(0, -2);
        resultado += ')';
        return resultado;
    }

    traduzirDeclaracaoExpressao(declaracaoExpressao: Expressao): string {
        return this.dicionarioConstrutos.get(declaracaoExpressao.expressao.constructor)(declaracaoExpressao.expressao);
    }

    traduzirDeclaracaoFimPara(declaracaoFimPara: FimPara): string {
        return this.dicionarioDeclaracoes.get(declaracaoFimPara.incremento.constructor)(declaracaoFimPara.incremento);
    }

    traduzirDeclaracaoLeia(declaracaoLeia: any) {
        let resultado = '';
        for (const parametro of declaracaoLeia.argumentos) {
            resultado += `var ${this.dicionarioConstrutos.get(parametro.constructor)(parametro)} = leia()\n`;
        }

        return resultado;
    }

    traduzirDeclaracaoPara(declaracaoPara: Para): string {
        let resultado = 'para (';
        resultado +=
            this.dicionarioConstrutos.get(declaracaoPara.inicializador.constructor)(declaracaoPara.inicializador) +
            ' ';

        resultado += !resultado.includes(';') ? ';' : '';

        resultado +=
            this.dicionarioConstrutos.get(declaracaoPara.condicao.constructor)(declaracaoPara.condicao) + '; ';
        resultado +=
            this.dicionarioDeclaracoes.get(declaracaoPara.incrementar.constructor)(declaracaoPara.incrementar) + ') ';

        resultado += this.dicionarioDeclaracoes.get(declaracaoPara.corpo.constructor)(declaracaoPara.corpo);
        return resultado;
    }

    traduzirDeclaracaoSe(declaracaoSe: Se): string {
        let resultado = 'se (';

        const condicao = this.dicionarioConstrutos.get(declaracaoSe.condicao.constructor)(declaracaoSe.condicao);

        resultado += condicao;

        resultado += ')';
        resultado += this.dicionarioDeclaracoes.get(declaracaoSe.caminhoEntao.constructor)(declaracaoSe.caminhoEntao);

        if (declaracaoSe.caminhoSenao !== null) {
            resultado += ' '.repeat(this.indentacao);
            resultado += 'senao ';

            resultado += this.dicionarioDeclaracoes.get(declaracaoSe.caminhoSenao.constructor)(
                declaracaoSe.caminhoSenao
            );
        }

        return resultado;
    }

    traduzirDeclaracaoVar(declaracaoVar: Var): string {
        let resultado = 'var ';
        resultado += declaracaoVar.simbolo.lexema;
        if (!declaracaoVar?.inicializador) resultado += ';';
        else if (Array.isArray(declaracaoVar?.inicializador.valor)) resultado += ' = []';
        else {
            resultado += ' = ';
            if (this.dicionarioConstrutos.get(declaracaoVar.inicializador.constructor)) {
                resultado += this.dicionarioConstrutos.get(declaracaoVar.inicializador.constructor)(
                    declaracaoVar.inicializador
                );
            } else {
                resultado += this.dicionarioDeclaracoes.get(declaracaoVar.inicializador.constructor)(
                    declaracaoVar.inicializador
                );
            }
            resultado += ';';
        }
        return resultado;
    }

    traduzirDeclaracaoEscrevaMesmaLinha(declaracaoEscreva: Escreva): string {
        return this.traduzirDeclaracaoEscreva(declaracaoEscreva);
    }

    traduzirConstrutoLogico(logico: Logico): string {
        let direita = this.dicionarioConstrutos.get(logico.direita.constructor)(logico.direita);
        let operador = this.traduzirSimboloOperador(logico.operador);
        let esquerda = this.dicionarioConstrutos.get(logico.esquerda.constructor)(logico.esquerda);

        return `${direita} ${operador} ${esquerda}`;
    }

    dicionarioConstrutos = new Map<unknown, (...argumentos: any[]) => any>([
        [Agrupamento, this.traduzirConstrutoAgrupamento.bind(this)],
        [Atribuir, this.traduzirConstrutoAtribuir.bind(this)],
        [Binario, this.traduzirConstrutoBinario.bind(this)],
        [FimPara, this.traduzirConstrutoFimPara.bind(this)],
        [Literal, this.traduzirConstrutoLiteral.bind(this)],
        [Logico, this.traduzirConstrutoLogico.bind(this)],
        [Variavel, this.traduzirConstrutoVariavel.bind(this)],
    ]);

    dicionarioDeclaracoes = new Map<unknown, (...argumentos: any[]) => any>([
        [Bloco, this.traduzirDeclaracaoBloco.bind(this)],
        [CabecalhoPrograma, () => ''],
        [EscrevaMesmaLinha, this.traduzirDeclaracaoEscrevaMesmaLinha.bind(this)],
        [Escolha, this.traduzirDeclaracaoEscolha.bind(this)],
        [Escreva, this.traduzirDeclaracaoEscreva.bind(this)],
        [Expressao, this.traduzirDeclaracaoExpressao.bind(this)],
        [FimPara, this.traduzirDeclaracaoFimPara.bind(this)],
        [InicioAlgoritmo, () => ''],
        [Leia, this.traduzirDeclaracaoLeia.bind(this)],
        [Para, this.traduzirDeclaracaoPara.bind(this)],
        [Se, this.traduzirDeclaracaoSe.bind(this)],
        [Var, this.traduzirDeclaracaoVar.bind(this)],
    ]);

    traduzir(declaracoes: Declaracao[]): string {
        let resultado = '';

        for (const declaracao of declaracoes) {
            resultado += `${this.dicionarioDeclaracoes.get(declaracao.constructor)(declaracao)} \n`;
        }

        return resultado;
    }
}
