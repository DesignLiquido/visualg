import { DeleguaModulo } from '@designliquido/delegua/interpretador/estruturas';

import { inferirTipoVariavel } from '../fontes/interpretador/inferenciador';

describe('inferirTipoVariavel', () => {
    it('reconhece módulos pela classe', () => {
        expect(inferirTipoVariavel(new DeleguaModulo('modulo') as any)).toBe('módulo');
    });

    it('continua reconhecendo módulos quando a classe é renomeada por empacotadores', () => {
        const original = Object.getOwnPropertyDescriptor(DeleguaModulo, 'name') as PropertyDescriptor;
        Object.defineProperty(DeleguaModulo, 'name', { value: 'DeleguaModulo2', configurable: true });
        try {
            expect(inferirTipoVariavel(new DeleguaModulo('modulo') as any)).toBe('módulo');
        } finally {
            Object.defineProperty(DeleguaModulo, 'name', original);
        }
    });

    it('não confunde objetos que apenas imitam o nome da classe', () => {
        const imitacao = { constructor: { name: 'DeleguaModulo' } };

        expect(inferirTipoVariavel(imitacao as any)).toBe('dicionário');
    });
});
