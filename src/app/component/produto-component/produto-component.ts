import { Component, OnInit, inject } from '@angular/core';
import { ProdutoService } from '../../services/produto-service';
import { ProdutoModel } from '../../models/produtoModel';
import { FormsModule } from '@angular/forms';
import { LojaService } from '../../services/loja-service';
import { LojaModel } from '../../models/lojaModel';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-produto-component',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './produto-component.html',
  styleUrls: ['./produto-component.css']
})
export class ProdutoComponent implements OnInit {

  private service = inject(ProdutoService);
  private lojaService = inject(LojaService);

  produtos: ProdutoModel[] = [];
  lojas: LojaModel[] = []; 

  novoNome = '';
  novoPreco = '';
  novoDescricao = '';
  novaLojaId = ''; 

  erro = '';
  sucesso = '';
  editarItem: ProdutoModel | null = null;
  loading = false;

  ngOnInit() {
    this.carregar();
    this.carregarLojas();
  }

  carregar() {
    this.loading = true;
    this.service.listar().subscribe({
      next: item => {
        this.produtos = item;
        this.loading = false;
      },
      error: e => {
        this.erro = e.message;
        this.loading = false;
      }
    });
  }

  carregarLojas() {
    this.lojaService.listar().subscribe({
      next: item => {
        this.lojas = item;
      },
      error: e => this.erro = e.message
    });
  }
  
  adicionar() {
    this.erro = '';
    const precoNum = Number(this.novoPreco);

    if (!this.novoNome.trim()) {
      this.erro = 'Informe o nome';
      return;
    }
    if (!this.novoDescricao.trim()) {
      this.erro = 'Informe a descrição';
      return;
    }
    if (Number.isNaN(precoNum) || precoNum <= 0) {
      this.erro = 'Informe um preço válido';
      return;
    }
    if (!this.novaLojaId) {
      this.erro = 'Selecione uma loja';
      return;
    }

    const payload: ProdutoModel = {
      id: '',
      nome: this.novoNome,
      descricao: this.novoDescricao,
      preco: precoNum,
      lojaId: this.novaLojaId 
    };

    this.loading = true;
    this.service.adicionar(payload).subscribe({
      next: (p) => {
        this.sucesso = `Produto ${p.nome} salvo com sucesso`;
        this.loading = false;
        this.novoNome = '';
        this.novoDescricao = '';
        this.novoPreco = '';
        this.novaLojaId = '';
        this.carregar();
        setTimeout(() => this.sucesso = '', 3000);
      },
      error: (e) => {
        this.erro = e.message || 'Falha ao salvar o produto';
        this.loading = false;
      }
    });
  }

  remover(id: string) {
    this.service.remover(id).subscribe({
      next: (msg: string) => {
        this.sucesso = msg || "Produto removido com sucesso";
        this.carregar();
        setTimeout(() => this.sucesso = '', 3000);
      },
      error: e => {
        this.erro = e.message || "Deu ruim";
      }
    });
  }

  salvarEdicao() {
    if (!this.editarItem?.id) {
      return;
    }
    this.loading = true;
    this.service.editar(this.editarItem.id, this.editarItem).subscribe({
      next: result => {
        if (result) {
          this.carregar();
          this.sucesso = 'Produto atualizado com sucesso';
          setTimeout(() => this.sucesso = '', 3000);
        }
      },
      error: e => {
        this.erro = e.message || 'Falha ao editar';
      }
    });
  }

}
