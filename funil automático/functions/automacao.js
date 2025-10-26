/*
 * ===============================================
 * FUNIL FINAL (Custo ZERO ABSOLUTO)
 * ===============================================
 * Ação: Salva no Supabase e Redireciona para o Aplicativo de E-mail do Usuário.
 */

// Importa a biblioteca do Supabase
const { createClient } = require('@supabase/supabase-js');

/*
 * --- CHAVES SECRETAS ---
 * (Elas serão injetadas pelo Netlify)
 */
const SUPABASE_URL = process.env.SUPABASE_URL; 
const SUPABASE_KEY = process.env.SUPABASE_KEY; 

// SEU E-MAIL PESSOAL PARA O CLIENTE NEGOCIAR:
const EMAIL_NEGOCIACAO = 'felipepinheirosantos2013@gmail.com'; 

// Inicializa o cliente Supabase
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);


exports.handler = async (event, context) => {
    
    if (event.httpMethod !== 'GET') {
        return { statusCode: 405, body: 'Método não permitido.' };
    }
    const leadEmail = event.queryStringParameters.email;

    if (!leadEmail) {
        // Redireciona para o checkout se não houver e-mail
        return { statusCode: 302, headers: { Location: 'https://pay.kiwify.com.br/VNdIIk2' } };
    }

    try {
        // --- ETAPA A: SALVAR NA TABELA SEGURA (Supabase) ---
        const { error: dbError } = await supabase
            .from('leads')
            .insert({ 
                email: leadEmail, 
                data_captura: new Date().toISOString() 
            });

        if (dbError) {
            console.error('Erro no Supabase ao salvar lead:', dbError.message);
        }

        // --- ETAPA B: CONSTRUIR E-MAIL PRÉ-PREENCHIDO E REDIRECIONAR ---
        
        // Assunto e corpo do e-mail (codificados para URL)
        const subject = encodeURIComponent('Negociação de Cupom de Desconto - Método Kiwify');
        const body = encodeURIComponent(
            `Olá Felipe!\n\nEu me chamo ${leadEmail} e me interessei no método "Crie seu Produto do Zero na Kiwify Hoje!".\n\nQuero negociar o cupom de desconto!\n\nAguardamos sua resposta!`
        );

        // A URL final que o navegador do cliente abrirá
        const mailtoURL = `mailto:${EMAIL_NEGOCIACAO}?subject=${subject}&body=${body}`;

        // Retorna um redirecionamento (302) para o Voiceflow
        return { 
            statusCode: 302, 
            headers: { 
                Location: mailtoURL 
            } 
        };

    } catch (error) {
        console.error("Erro geral na função:", error.message);
        return { statusCode: 500, body: JSON.stringify({ message: "Erro interno: " + error.message }) };
    }
};