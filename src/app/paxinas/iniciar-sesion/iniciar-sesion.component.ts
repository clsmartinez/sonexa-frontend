import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../servizos/auth.service';

@Component({
  selector: 'app-iniciar-sesion',
  standalone:true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './iniciar-sesion.component.html',
  styleUrl: './iniciar-sesion.component.css'
})
export class IniciarSesionComponent implements OnInit {
  email = '';
  password = '';
  mensaxeErro = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.authService.estaLogueado()) {
      this.router.navigate(['/perfil']);
    }
  }

  iniciarSesion(): void {
    const datos = {
      email: this.email,
      password: this.password
    };

    this.authService.login(datos).subscribe({
      next: resposta => {
        this.authService.gardarSesion(resposta);
        this.router.navigate(['/perfil']);
      },
      error: erro => {
        console.error('Erro login:', erro);

        if (erro.status === 401) {
          this.mensaxeErro = 'Correo ou contrasinal incorrectos.';
        } else {
          this.mensaxeErro = 'Erro ao iniciar sesión.';
        }
      }
    });
  }
}