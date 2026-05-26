import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../servizos/auth.service';

@Component({
  selector: 'app-rexistro',
  standalone:true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './rexistro.component.html',
  styleUrl: './rexistro.component.css'
})
export class RexistroComponent implements OnInit {
  name = '';
  nome_usuario = '';
  email = '';
  password = '';
  repetirPassword = '';

  mensaxeErro = '';
  mensaxeExito = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.authService.estaLogueado()) {
      this.router.navigate(['/perfil']);
    }
  }

  rexistrarse(): void {
    this.mensaxeErro = '';
    this.mensaxeExito = '';

    if (this.password !== this.repetirPassword) {
      this.mensaxeErro = 'As contrasinais non coinciden.';
      return;
    }

    if (this.password.length < 6) {
      this.mensaxeErro = 'A contrasinal debe ter como mínimo 6 caracteres.';
      return;
    }

    const datos = {
      name: this.name.trim(),
      nome_usuario: this.nome_usuario.trim(),
      email: this.email.trim(),
      password: this.password
    };

    this.authService.rexistro(datos).subscribe({
      next: resposta => {
        this.authService.gardarSesion(resposta);
        this.mensaxeExito = 'Conta creada correctamente.';

        setTimeout(() => {
          this.router.navigate(['/perfil']);
        }, 700);
      },
      error: erro => {
        console.error('Erro rexistro:', erro);

        if (erro.status === 422) {
          this.mensaxeErro = 'Revisa os datos. Pode que ese correo xa estea rexistrado.';
        } else {
          this.mensaxeErro = 'Non se puido crear a conta.';
        }
      }
    });
  }
}