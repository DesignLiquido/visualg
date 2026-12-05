import { AvaliadorSintatico } from '@designliquido/delegua/avaliador-sintatico';
import { Lexador } from '@designliquido/delegua/lexador';

import { TradutorReversoVisuAlg } from '../fontes/tradutores/tradutor-reverso-visualg';

describe('Tradutor reverso Delégua -> VisuAlg', () => {
    it('traduz declarações e construtos despachados pela classe', async () => {
        const retornoLexador = new Lexador().mapear(['var a = (1 + 2) * 3', 'var b = a'], -1);
        const retornoAvaliador = await new AvaliadorSintatico().analisar(retornoLexador, -1);

        const resultado = new TradutorReversoVisuAlg().traduzir(retornoAvaliador.declaracoes);

        expect(resultado).toContain('(1 + 2) * 3');
        expect(resultado).toContain('var b = a');
    });
});
