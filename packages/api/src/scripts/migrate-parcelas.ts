import 'dotenv/config';
import mongoose from 'mongoose';
import { EmprestimoModel } from '../models/emprestimo.model';
import { ParcelaModel } from '../models/parcela.model';
import { generateInstallments } from '../services/loan.calculator';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI não está definida nas variáveis de ambiente');
  process.exit(1);
}

async function migrateParcelas() {
  try {
    await mongoose.connect(MONGODB_URI as string);
    console.log('Conectado ao MongoDB');

    const emprestimos = await EmprestimoModel.find({});
    console.log(`Encontrados ${emprestimos.length} empréstimos para processar`);

    for (const emprestimo of emprestimos) {
      const parcelas = await ParcelaModel.find({ emprestimoId: emprestimo._id }).sort({
        numero: 1,
      });

      if (parcelas.length === 0) {
        console.log(`Empréstimo ${emprestimo._id} não possui parcelas`);
        continue;
      }

      // Check if migration is needed
      const firstParcela = parcelas[0];
      console.log(
        `  Primeira parcela: valorPrincipal=${firstParcela.valorPrincipal}, valorJuros=${firstParcela.valorJuros}`
      );

      if (
        firstParcela.valorPrincipal !== undefined &&
        firstParcela.valorJuros !== undefined &&
        firstParcela.valorPrincipal !== null &&
        firstParcela.valorJuros !== null &&
        firstParcela.valorPrincipal > 0
      ) {
        console.log(`Empréstimo ${emprestimo._id} já foi migrado corretamente`);
        continue;
      }

      console.log(`Processando empréstimo ${emprestimo._id}...`);

      const installments = generateInstallments({
        totalAmount: emprestimo.valorTotal,
        monthlyInterestRate: emprestimo.taxaJuros,
        numberOfInstallments: emprestimo.numeroParcelas,
        startDate: emprestimo.dataInicio,
      });

      for (const parcela of parcelas) {
        const installment = installments[parcela.numero - 1];

        if (!installment) {
          console.error(
            `Parcela ${parcela.numero} não encontrada nos cálculos do empréstimo ${emprestimo._id}`
          );
          continue;
        }

        await ParcelaModel.findByIdAndUpdate(parcela._id, {
          valorPrincipal: installment.principal,
          valorJuros: installment.interest,
        });

        console.log(`  Parcela ${parcela.numero} atualizada`);
      }

      console.log(`Empréstimo ${emprestimo._id} migrado com sucesso`);
    }

    console.log('Migração concluída com sucesso!');
  } catch (error) {
    console.error('Erro durante a migração:', error);
    throw error;
  } finally {
    await mongoose.disconnect();
    console.log('Desconectado do MongoDB');
  }
}

migrateParcelas()
  .then(() => {
    console.log('Script finalizado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Script falhou:', error);
    process.exit(1);
  });
